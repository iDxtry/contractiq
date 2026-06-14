import fs from "node:fs";
import path from "node:path";
import { SAMPLE_CONTRACTS } from "../prisma/sample-contracts";

const PAGE_WIDTH = 612;
const PAGE_HEIGHT = 792;
const MARGIN_X = 54;
const START_Y = 738;
const LINE_HEIGHT = 14;
const MAX_LINE_LENGTH = 62;
const LINES_PER_PAGE = 48;

function escapePdfText(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}

function wrapText(text: string): string[] {
  const lines: string[] = [];

  for (const paragraph of text.split(/\n+/)) {
    const words = paragraph.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      lines.push("");
      continue;
    }

    let line = "";
    for (const word of words) {
      const next = line ? `${line} ${word}` : word;
      if (next.length > MAX_LINE_LENGTH) {
        lines.push(line);
        line = word;
      } else {
        line = next;
      }
    }
    if (line) lines.push(line);
    lines.push("");
  }

  return lines;
}

function buildPageStream(lines: string[]): string {
  const commands = [
    "BT",
    "/F1 11 Tf",
    `${MARGIN_X} ${START_Y} Td`,
    `${LINE_HEIGHT} TL`,
    ...lines.map((line) => `(${escapePdfText(line)}) Tj T*`),
    "ET",
  ];

  return commands.join("\n");
}

function buildPdf(title: string, text: string): string {
  const lines = wrapText(text);
  const pages: string[][] = [];

  for (let index = 0; index < lines.length; index += LINES_PER_PAGE) {
    pages.push(lines.slice(index, index + LINES_PER_PAGE));
  }

  const pageCount = Math.max(pages.length, 1);
  const objects: string[] = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    `<< /Type /Pages /Kids [${Array.from({ length: pageCount }, (_, index) => `${3 + index * 2} 0 R`).join(" ")}] /Count ${pageCount} >>`,
  ];

  for (let index = 0; index < pageCount; index += 1) {
    const pageObjectId = 3 + index * 2;
    const streamObjectId = pageObjectId + 1;
    const stream = buildPageStream(pages[index] || []);

    objects.push(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_WIDTH} ${PAGE_HEIGHT}] /Resources << /Font << /F1 << /Type /Font /Subtype /Type1 /BaseFont /Times-Roman >> >> >> /Contents ${streamObjectId} 0 R >>`
    );
    objects.push(`<< /Length ${Buffer.byteLength(stream, "utf8")} >>\nstream\n${stream}\nendstream`);
  }

  const infoObjectId = objects.length + 1;
  objects.push(`<< /Title (${escapePdfText(title)}) /Creator (ContractIQ) >>`);

  let pdf = "%PDF-1.4\n";
  const offsets = [0];

  objects.forEach((object, index) => {
    offsets.push(Buffer.byteLength(pdf, "utf8"));
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
  });

  const xrefOffset = Buffer.byteLength(pdf, "utf8");
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += "0000000000 65535 f \n";
  for (let index = 1; index < offsets.length; index += 1) {
    pdf += `${String(offsets[index]).padStart(10, "0")} 00000 n \n`;
  }

  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R /Info ${infoObjectId} 0 R >>\n`;
  pdf += `startxref\n${xrefOffset}\n%%EOF\n`;

  return pdf;
}

for (const contract of SAMPLE_CONTRACTS) {
  const outputPath = path.join(process.cwd(), "public", contract.publicPath);
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, buildPdf(contract.title, contract.text));
  console.log(`Generated ${contract.publicPath}`);
}
