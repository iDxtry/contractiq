export interface ExtractionResult {
  title: string;
  partyA: string;
  partyB: string;
  startDate: string | null;
  endDate: string | null;
  renewalDate: string | null;
  signedDate: string | null;
  autoRenew: boolean | null;
  renewalNoticeDays: number | null;
  renewalTermMonths: number | null;
  totalValue: number | null;
  currency: string;
  paymentTerms: string | null;
  summary: string;
  clauses: Array<{
    type: string;
    title: string;
    content: string;
    section: string | null;
    importance: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  }>;
  obligations: Array<{
    title: string;
    description: string;
    dueDate: string | null;
    recurring: boolean;
    frequency: string | null;
    responsibleParty: "partyA" | "partyB";
  }>;
  riskFactors: Array<{
    factor: string;
    severity: number;
    description: string;
  }>;
}

const EXTRACTION_PROMPT = `You are a legal contract analysis AI. Extract structured information from the following contract text.

Return a JSON object with this exact structure:
{
  "title": "Contract title or descriptive name",
  "partyA": "First party (the company/person who likely uploaded this)",
  "partyB": "Second party / counterparty",
  "startDate": "YYYY-MM-DD or null",
  "endDate": "YYYY-MM-DD or null",
  "renewalDate": "YYYY-MM-DD or null (when renewal decision must be made)",
  "signedDate": "YYYY-MM-DD or null",
  "autoRenew": true/false/null,
  "renewalNoticeDays": number or null (days before end to give notice),
  "renewalTermMonths": number or null (length of renewal period in months),
  "totalValue": number or null (total contract value),
  "currency": "USD" (or appropriate currency code),
  "paymentTerms": "description of payment schedule" or null,
  "summary": "2-3 sentence summary of the contract's purpose and key terms",
  "clauses": [
    {
      "type": "TERMINATION|RENEWAL|PAYMENT|LIABILITY|CONFIDENTIALITY|INDEMNIFICATION|FORCE_MAJEURE|GOVERNING_LAW|DISPUTE_RESOLUTION|NON_COMPETE|SLA|OTHER",
      "title": "Short descriptive title",
      "content": "Full text or faithful summary of the clause",
      "section": "Section number if identifiable" or null,
      "importance": "LOW|MEDIUM|HIGH|CRITICAL"
    }
  ],
  "obligations": [
    {
      "title": "Short description of obligation",
      "description": "Detailed description of what must be done",
      "dueDate": "YYYY-MM-DD or null",
      "recurring": true/false,
      "frequency": "monthly|quarterly|annually" or null,
      "responsibleParty": "partyA|partyB"
    }
  ],
  "riskFactors": [
    {
      "factor": "Short risk name",
      "severity": 1-10,
      "description": "Why this is a risk"
    }
  ]
}

Important:
- Extract ALL clauses you can identify, categorized by type
- Identify concrete obligations with deadlines where possible
- Flag risk factors like auto-renewal without notice, one-sided termination, unlimited liability, missing clauses
- If information is not present in the contract, use null
- Dates should be in YYYY-MM-DD format
- Be thorough but accurate - don't invent information not in the text`;

type ClauseMatch = {
  type: string;
  title: string;
  keywords: string[];
  importance: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
};

const DATE_SOURCE =
  "(?:\\d{4}-\\d{1,2}-\\d{1,2}|\\d{1,2}[/-]\\d{1,2}[/-]\\d{2,4}|(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\\.?\\s+\\d{1,2},?\\s+\\d{4})";

const DATE_PATTERN = new RegExp(DATE_SOURCE, "i");

const CLAUSE_MATCHES: ClauseMatch[] = [
  {
    type: "TERMINATION",
    title: "Termination",
    keywords: ["terminate", "termination", "breach", "cure period"],
    importance: "HIGH",
  },
  {
    type: "RENEWAL",
    title: "Renewal",
    keywords: ["renew", "auto-renew", "automatic renewal", "renewal term"],
    importance: "HIGH",
  },
  {
    type: "PAYMENT",
    title: "Payment",
    keywords: ["payment", "invoice", "fee", "fees", "paid", "compensation"],
    importance: "MEDIUM",
  },
  {
    type: "LIABILITY",
    title: "Liability",
    keywords: ["liability", "damages", "limitation of liability", "consequential damages"],
    importance: "HIGH",
  },
  {
    type: "CONFIDENTIALITY",
    title: "Confidentiality",
    keywords: ["confidential", "non-disclosure", "proprietary information"],
    importance: "MEDIUM",
  },
  {
    type: "INDEMNIFICATION",
    title: "Indemnification",
    keywords: ["indemnify", "indemnification", "hold harmless"],
    importance: "HIGH",
  },
  {
    type: "FORCE_MAJEURE",
    title: "Force Majeure",
    keywords: ["force majeure", "act of god", "beyond reasonable control"],
    importance: "LOW",
  },
  {
    type: "GOVERNING_LAW",
    title: "Governing Law",
    keywords: ["governing law", "laws of", "jurisdiction"],
    importance: "MEDIUM",
  },
  {
    type: "DISPUTE_RESOLUTION",
    title: "Dispute Resolution",
    keywords: ["arbitration", "dispute", "mediation", "venue"],
    importance: "MEDIUM",
  },
  {
    type: "SLA",
    title: "Service Levels",
    keywords: ["service level", "sla", "uptime", "support response"],
    importance: "MEDIUM",
  },
];

export async function extractContractData(text: string): Promise<ExtractionResult> {
  const apiKey = process.env.OPENAI_API_KEY?.trim();

  if (apiKey) {
    try {
      return await extractWithOpenAI(text, apiKey);
    } catch (error) {
      if (process.env.REQUIRE_OPENAI_EXTRACTION === "true") {
        throw error;
      }
    }
  }

  return extractContractDataWithRules(text);
}

async function extractWithOpenAI(text: string, apiKey: string): Promise<ExtractionResult> {
  const { default: OpenAI } = await import("openai");
  const openai = new OpenAI({ 
    apiKey,
    baseURL: process.env.OPENAI_BASE_URL || undefined
  });

  const response = await openai.chat.completions.create({
    model: process.env.OPENAI_EXTRACTION_MODEL || "gpt-4o-mini",
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: EXTRACTION_PROMPT },
      { role: "user", content: `Here is the contract text to analyze:\n\n${text}` },
    ],
    temperature: 0.1,
    max_tokens: 4000,
  });

  const content = response.choices[0].message.content;
  if (!content) throw new Error("No response from OpenAI");

  return JSON.parse(content) as ExtractionResult;
}

function extractContractDataWithRules(text: string): ExtractionResult {
  const normalized = normalizeText(text);
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  const paragraphs = splitIntoParagraphs(text);
  const sentences = splitIntoSentences(normalized);

  const title = findTitle(lines);
  const { partyA, partyB } = findParties(normalized);
  const signedDate = findDateNearLabels(normalized, ["signed", "executed", "signature date"]);
  const startDate = findDateNearLabels(normalized, [
    "effective date",
    "commencement date",
    "start date",
    "begins on",
  ]);
  const endDate =
    findDateNearLabels(normalized, ["expiration date", "end date", "expires on", "terminates on"]) ||
    findTermEndDate(normalized, startDate);
  const renewalNoticeDays = findRenewalNoticeDays(normalized);
  const renewalDate = endDate && renewalNoticeDays ? subtractDays(endDate, renewalNoticeDays) : null;
  const renewalTermMonths = findRenewalTermMonths(normalized);
  const autoRenew = findAutoRenew(normalized);
  const { totalValue, currency } = findContractValue(normalized);
  const paymentTerms = findSentenceContaining(sentences, ["payment", "invoice", "fee", "paid"]);
  const clauses = findClauses(paragraphs);
  const obligations = findObligations(sentences);
  const riskFactors = findRiskFactors({
    normalized,
    autoRenew,
    renewalNoticeDays,
    endDate,
    totalValue,
    clauses,
  });

  return {
    title,
    partyA,
    partyB,
    startDate,
    endDate,
    renewalDate,
    signedDate,
    autoRenew,
    renewalNoticeDays,
    renewalTermMonths,
    totalValue,
    currency,
    paymentTerms,
    summary: buildSummary({ title, partyA, partyB, startDate, endDate, totalValue, currency }),
    clauses,
    obligations,
    riskFactors,
  };
}

function normalizeText(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

function splitIntoParagraphs(text: string): string[] {
  const roughParagraphs = text
    .split(/\n{2,}|(?=\n?\s*\d+[\.)]\s+[A-Z])|(?=\n?\s*[A-Z][A-Za-z ]{3,40}:)/)
    .map((paragraph) => normalizeText(paragraph))
    .filter((paragraph) => paragraph.length > 25);

  return roughParagraphs.length > 0 ? roughParagraphs : [normalizeText(text)].filter(Boolean);
}

function splitIntoSentences(text: string): string[] {
  return text
    .split(/(?<=[.!?])\s+/)
    .map((sentence) => sentence.trim())
    .filter((sentence) => sentence.length > 15);
}

function findTitle(lines: string[]): string {
  const titleLine = (
    lines.find((line) => /agreement|contract|statement of work|order form|subscription/i.test(line)) ||
    lines[0] ||
    "Uploaded Contract"
  )
    .split(/\s+between\s+/i)[0]
    .split(/\s+effective date\s*:?/i)[0];

  return truncate(cleanPartyName(titleLine), 120);
}

function findParties(text: string): { partyA: string; partyB: string } {
  const betweenMatch = text.match(
    /\bbetween\s+(.{2,120}?)\s+(?:and|,?\s+and)\s+(.{2,120}?)(?:\.|,|\s+effective|\s+dated|\s+with|\s+whereas|$)/i
  );

  if (betweenMatch) {
    return {
      partyA: cleanPartyName(betweenMatch[1]),
      partyB: cleanPartyName(betweenMatch[2]),
    };
  }

  const partyMatch = text.match(
    /\b(?:by and among|by and between)\s+(.{2,120}?)\s+(?:and|,?\s+and)\s+(.{2,120}?)(?:\.|,|\s+effective|\s+dated|\s+whereas|$)/i
  );

  if (partyMatch) {
    return {
      partyA: cleanPartyName(partyMatch[1]),
      partyB: cleanPartyName(partyMatch[2]),
    };
  }

  return {
    partyA: "Primary party not identified",
    partyB: "Counterparty not identified",
  };
}

function cleanPartyName(value: string): string {
  return truncate(
    value
      .replace(/\([^)]*\)/g, "")
      .replace(/\b(?:a|an|the)\s+(?:company|corporation|limited liability company|llc|inc\.?)\b/gi, "")
      .replace(/[;:]/g, "")
      .replace(/\s+/g, " ")
      .trim(),
    120
  );
}

function findDateNearLabels(text: string, labels: string[]): string | null {
  for (const label of labels) {
    const pattern = new RegExp(`${escapeRegExp(label)}[^.\\n]{0,120}?(${DATE_SOURCE})`, "i");
    const match = text.match(pattern);
    const date = match?.[1] ? normalizeDate(match[1]) : null;
    if (date) return date;
  }

  return null;
}

function findFirstDate(text: string): string | null {
  const match = text.match(DATE_PATTERN);
  return match ? normalizeDate(match[0]) : null;
}

function findTermEndDate(text: string, startDate: string | null): string | null {
  if (!startDate) return null;

  const termMatch = text.match(
    /\b(?:term|initial term)[^.]{0,80}?(\d{1,2})\s+(month|months|year|years)\b/i
  );
  if (!termMatch) return null;

  const amount = Number(termMatch[1]);
  const unit = termMatch[2].toLowerCase();
  const date = new Date(`${startDate}T00:00:00.000Z`);

  if (unit.startsWith("year")) {
    date.setUTCFullYear(date.getUTCFullYear() + amount);
  } else {
    date.setUTCMonth(date.getUTCMonth() + amount);
  }

  date.setUTCDate(date.getUTCDate() - 1);
  return date.toISOString().slice(0, 10);
}

function normalizeDate(value: string): string | null {
  const trimmed = value.trim().replace(/(\d)(st|nd|rd|th)\b/gi, "$1");
  const date = new Date(trimmed);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString().slice(0, 10);
}

function subtractDays(dateString: string, days: number): string {
  const date = new Date(`${dateString}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() - days);
  return date.toISOString().slice(0, 10);
}

function findAutoRenew(text: string): boolean | null {
  if (/auto(?:matically)?[- ]?renew|automatic renewal|renew automatically/i.test(text)) {
    return true;
  }

  if (/will not renew|does not renew|non-renewal|expires without renewal/i.test(text)) {
    return false;
  }

  return null;
}

function findRenewalNoticeDays(text: string): number | null {
  const noticeMatch = text.match(
    /(\d{1,3})\s+(?:calendar\s+)?(?:business\s+)?days?[^.]{0,80}?(?:notice|prior to|before|renewal|expiration)/i
  );
  if (noticeMatch) return Number(noticeMatch[1]);

  const writtenMatch = text.match(
    /(thirty|sixty|ninety|one hundred twenty)\s+(?:calendar\s+)?(?:business\s+)?days?[^.]{0,80}?(?:notice|prior to|before|renewal|expiration)/i
  );
  if (!writtenMatch) return null;

  const values: Record<string, number> = {
    thirty: 30,
    sixty: 60,
    ninety: 90,
    "one hundred twenty": 120,
  };

  return values[writtenMatch[1].toLowerCase()] || null;
}

function findRenewalTermMonths(text: string): number | null {
  const match = text.match(/\brenew[^.]{0,100}?(\d{1,2})\s+(month|months|year|years)\b/i);
  if (!match) return null;

  const amount = Number(match[1]);
  return match[2].toLowerCase().startsWith("year") ? amount * 12 : amount;
}

function findContractValue(text: string): { totalValue: number | null; currency: string } {
  const currency = /\bGBP\b|£/.test(text)
    ? "GBP"
    : /\bEUR\b|€/.test(text)
      ? "EUR"
      : "USD";
  const values = [...text.matchAll(/(?:USD\s*)?\$\s*([0-9][0-9,]*(?:\.\d{2})?)|\bUSD\s+([0-9][0-9,]*(?:\.\d{2})?)/gi)]
    .map((match) => Number((match[1] || match[2]).replace(/,/g, "")))
    .filter((value) => Number.isFinite(value));

  return {
    totalValue: values.length ? Math.max(...values) : null,
    currency,
  };
}

function findSentenceContaining(sentences: string[], keywords: string[]): string | null {
  const sentence = sentences.find((candidate) =>
    keywords.some((keyword) => candidate.toLowerCase().includes(keyword))
  );
  return sentence ? truncate(sentence, 260) : null;
}

function findClauses(paragraphs: string[]): ExtractionResult["clauses"] {
  const clauses: ExtractionResult["clauses"] = [];

  for (const clauseMatch of CLAUSE_MATCHES) {
    const paragraph = paragraphs.find((candidate) =>
      clauseMatch.keywords.some((keyword) => candidate.toLowerCase().includes(keyword))
    );

    if (!paragraph) continue;

    clauses.push({
      type: clauseMatch.type,
      title: clauseMatch.title,
      content: truncate(paragraph, 900),
      section: findSectionLabel(paragraph),
      importance:
        clauseMatch.type === "LIABILITY" && /unlimited|uncapped/i.test(paragraph)
          ? "CRITICAL"
          : clauseMatch.importance,
    });
  }

  if (clauses.length === 0 && paragraphs[0]) {
    clauses.push({
      type: "OTHER",
      title: "Document Summary",
      content: truncate(paragraphs[0], 900),
      section: null,
      importance: "LOW",
    });
  }

  return clauses;
}

function findSectionLabel(text: string): string | null {
  const match = text.match(/^\s*(\d+(?:\.\d+)*|[A-Z][A-Za-z ]{3,40}:)/);
  return match?.[1]?.replace(/:$/, "") || null;
}

function findObligations(sentences: string[]): ExtractionResult["obligations"] {
  const obligationSentences = sentences
    .filter((sentence) => /\b(shall|must|required to|agrees to|will provide|will pay|notice)\b/i.test(sentence))
    .slice(0, 8);

  return obligationSentences.map((sentence) => {
    const recurring = /\b(monthly|quarterly|annually|annual|each month|each quarter|each year)\b/i.test(sentence);
    const frequencyMatch = sentence.match(/\b(monthly|quarterly|annually|annual|each month|each quarter|each year)\b/i);
    const dueDate = findFirstDate(sentence);

    return {
      title: buildObligationTitle(sentence),
      description: truncate(sentence, 500),
      dueDate,
      recurring,
      frequency: frequencyMatch ? normalizeFrequency(frequencyMatch[1]) : null,
      responsibleParty: /vendor|supplier|provider|contractor|counterparty/i.test(sentence) ? "partyB" : "partyA",
    };
  });
}

function buildObligationTitle(sentence: string): string {
  const cleaned = sentence.replace(/\s+/g, " ").trim();
  const obligation = cleaned.match(/\b(?:shall|must|required to|agrees to|will)\s+(.{10,90})/i);
  return truncate(obligation?.[1] || cleaned, 90);
}

function normalizeFrequency(value: string): string {
  const lower = value.toLowerCase();
  if (lower.includes("quarter")) return "quarterly";
  if (lower.includes("annual") || lower.includes("year")) return "annually";
  if (lower.includes("month")) return "monthly";
  return lower;
}

function findRiskFactors(input: {
  normalized: string;
  autoRenew: boolean | null;
  renewalNoticeDays: number | null;
  endDate: string | null;
  totalValue: number | null;
  clauses: ExtractionResult["clauses"];
}): ExtractionResult["riskFactors"] {
  const riskFactors: ExtractionResult["riskFactors"] = [];

  if (input.autoRenew && !input.renewalNoticeDays) {
    riskFactors.push({
      factor: "Auto-renewal notice unclear",
      severity: 8,
      description: "The contract appears to auto-renew, but the notice window was not clearly extracted.",
    });
  }

  if (input.autoRenew && input.renewalNoticeDays) {
    riskFactors.push({
      factor: "Auto-renewal deadline",
      severity: 6,
      description: `The contract appears to require ${input.renewalNoticeDays} days notice before renewal or expiration.`,
    });
  }

  if (!input.endDate) {
    riskFactors.push({
      factor: "Expiration date not found",
      severity: 5,
      description: "No clear expiration date was extracted, which can make renewal and termination planning harder.",
    });
  }

  if (/unlimited|uncapped/i.test(input.normalized) && /liability|damages/i.test(input.normalized)) {
    riskFactors.push({
      factor: "Potential uncapped liability",
      severity: 9,
      description: "The document contains liability language that may need manual review.",
    });
  }

  if (!input.clauses.some((clause) => clause.type === "TERMINATION")) {
    riskFactors.push({
      factor: "Termination clause not found",
      severity: 5,
      description: "The extractor did not find a clear termination clause in the document text.",
    });
  }

  if (input.totalValue && input.totalValue >= 100000) {
    riskFactors.push({
      factor: "High-value contract",
      severity: 4,
      description: "The extracted contract value is above $100,000 and should receive extra review.",
    });
  }

  return riskFactors;
}

function buildSummary(input: {
  title: string;
  partyA: string;
  partyB: string;
  startDate: string | null;
  endDate: string | null;
  totalValue: number | null;
  currency: string;
}): string {
  const dateSummary =
    input.startDate || input.endDate
      ? `The extracted term runs from ${input.startDate || "an unknown start date"} to ${
          input.endDate || "an unknown end date"
        }.`
      : "The extractor did not find a clear contract term.";
  const valueSummary = input.totalValue
    ? ` The largest extracted monetary value is ${input.currency} ${input.totalValue.toLocaleString()}.`
    : "";

  return `${input.title} appears to govern terms between ${input.partyA} and ${input.partyB}. ${dateSummary}${valueSummary}`;
}

function truncate(value: string, maxLength: number): string {
  const normalized = value.replace(/\s+/g, " ").trim();
  return normalized.length > maxLength ? `${normalized.slice(0, maxLength - 3)}...` : normalized;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
