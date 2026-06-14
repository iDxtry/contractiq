import fs from "node:fs";
import path from "node:path";
import { ClauseType, ContractStatus, Importance, PrismaClient } from "@prisma/client";
import { SAMPLE_CONTRACTS } from "./sample-contracts";
import { extractContractData, type ExtractionResult } from "../src/lib/openai";
import { parseDocument } from "../src/lib/pdf-parser";
import { calculateRiskScore } from "../src/lib/risk-scoring";

const prisma = new PrismaClient();

function toDate(value: string | null): Date | null {
  return value ? new Date(`${value}T12:00:00.000Z`) : null;
}

function determineStatus(endDateStr: string | null): ContractStatus {
  if (!endDateStr) return "ACTIVE";
  const endDate = new Date(`${endDateStr}T12:00:00.000Z`);
  const now = new Date();
  const daysUntilEnd = Math.ceil((endDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

  if (daysUntilEnd < 0) return "EXPIRED";
  if (daysUntilEnd <= 60) return "EXPIRING_SOON";
  return "ACTIVE";
}

function clampClauseType(type: string): ClauseType {
  const validTypes = Object.values(ClauseType);
  return validTypes.includes(type as ClauseType) ? (type as ClauseType) : "OTHER";
}

function clampImportance(importance: string): Importance {
  const validImportance = Object.values(Importance);
  return validImportance.includes(importance as Importance) ? (importance as Importance) : "MEDIUM";
}

function alertDate(daysFromNow: number): Date {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() + daysFromNow);
  return date;
}

function buildAlerts(extraction: ExtractionResult) {
  const alerts: Array<{
    type: "RENEWAL_APPROACHING" | "EXPIRATION_WARNING" | "OBLIGATION_DUE" | "HIGH_RISK";
    title: string;
    message: string;
    triggerDate: Date;
  }> = [];

  if (extraction.renewalDate) {
    const renewalDate = new Date(`${extraction.renewalDate}T12:00:00.000Z`);
    const days = Math.ceil((renewalDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    alerts.push({
      type: "RENEWAL_APPROACHING",
      title: days > 0 ? `Renewal notice deadline in ${days} days` : "Renewal notice deadline needs review",
      message: "Review this contract before the non-renewal notice window closes.",
      triggerDate: alertDate(Math.max(1, Math.min(days - 7, 14))),
    });
  }

  if (extraction.endDate) {
    const endDate = new Date(`${extraction.endDate}T12:00:00.000Z`);
    const days = Math.ceil((endDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    if (days <= 90) {
      alerts.push({
        type: "EXPIRATION_WARNING",
        title: `Contract expires in ${Math.max(days, 0)} days`,
        message: `This contract expires on ${extraction.endDate}. Confirm renewal or termination plans.`,
        triggerDate: alertDate(1),
      });
    }
  }

  for (const obligation of extraction.obligations.slice(0, 2)) {
    alerts.push({
      type: "OBLIGATION_DUE",
      title: obligation.title,
      message: obligation.description,
      triggerDate: obligation.dueDate ? toDate(obligation.dueDate) || alertDate(14) : alertDate(14),
    });
  }

  const highRisk = extraction.riskFactors.find((risk) => risk.severity >= 8);
  if (highRisk) {
    alerts.push({
      type: "HIGH_RISK",
      title: highRisk.factor,
      message: highRisk.description,
      triggerDate: alertDate(2),
    });
  }

  return alerts;
}

async function main() {
  const org = await prisma.organization.upsert({
    where: { slug: "contractiq-demo" },
    update: { plan: "PROFESSIONAL" },
    create: {
      name: "ContractIQ Demo Workspace",
      slug: "contractiq-demo",
      plan: "PROFESSIONAL",
    },
  });

  await prisma.user.upsert({
    where: { email: process.env.DEMO_USER_EMAIL || "demo@contractiq.dev" },
    update: { organizationId: org.id },
    create: {
      email: process.env.DEMO_USER_EMAIL || "demo@contractiq.dev",
      name: "Demo Reviewer",
      organizationId: org.id,
    },
  });

  await prisma.contract.deleteMany({
    where: { organizationId: org.id },
  });

  for (const sample of SAMPLE_CONTRACTS) {
    const pdfPath = path.join(process.cwd(), "public", sample.publicPath);
    const fileBuffer = fs.readFileSync(pdfPath);
    const parsedText = await parseDocument(fileBuffer, "application/pdf");
    const rawText = parsedText.trim().length > 50 ? parsedText : sample.text;
    const extraction = await extractContractData(rawText);

    const contract = await prisma.contract.create({
      data: {
        organizationId: org.id,
        title: extraction.title || sample.title,
        description: extraction.summary,
        status: determineStatus(extraction.endDate),
        fileName: sample.fileName,
        fileUrl: sample.publicPath,
        fileSize: fileBuffer.byteLength,
        mimeType: "application/pdf",
        rawText,
        partyA: extraction.partyA,
        partyB: extraction.partyB,
        startDate: toDate(extraction.startDate),
        endDate: toDate(extraction.endDate),
        renewalDate: toDate(extraction.renewalDate),
        signedDate: toDate(extraction.signedDate),
        totalValue: extraction.totalValue,
        currency: extraction.currency || "USD",
        paymentTerms: extraction.paymentTerms,
        autoRenew: extraction.autoRenew,
        renewalNoticeDays: extraction.renewalNoticeDays,
        renewalTermMonths: extraction.renewalTermMonths,
        riskFactors: extraction.riskFactors,
        extractionStatus: "COMPLETED",
        extractedAt: new Date(),
        clauses: {
          create: extraction.clauses.map((clause) => ({
            type: clampClauseType(clause.type),
            title: clause.title,
            content: clause.content,
            section: clause.section,
            importance: clampImportance(clause.importance),
          })),
        },
        obligations: {
          create: extraction.obligations.map((obligation) => ({
            title: obligation.title,
            description: obligation.description,
            dueDate: toDate(obligation.dueDate),
            recurring: obligation.recurring,
            frequency: obligation.frequency,
            responsibleParty: obligation.responsibleParty,
          })),
        },
      },
    });

    const { score } = calculateRiskScore(contract);
    await prisma.contract.update({
      where: { id: contract.id },
      data: {
        riskScore: score,
        alerts: {
          create: buildAlerts(extraction),
        },
      },
    });
  }

  console.log("Seeded ContractIQ demo workspace from sample PDFs.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
