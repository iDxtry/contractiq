import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { parseDocument } from "@/lib/pdf-parser";
import { extractContractData } from "@/lib/openai";
import { calculateRiskScore } from "@/lib/risk-scoring";
import { ContractStatus, ClauseType, Importance } from "@prisma/client";

export const maxDuration = 60;

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.organizationId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { fileUrl, fileName, fileSize, mimeType } = await request.json();

  if (!fileUrl || !fileName) {
    return NextResponse.json({ error: "Missing file information" }, { status: 400 });
  }

  const contract = await db.contract.create({
    data: {
      title: fileName.replace(/\.[^/.]+$/, ""),
      fileName,
      fileUrl,
      fileSize,
      mimeType,
      organizationId: session.user.organizationId,
      extractionStatus: "PROCESSING",
    },
  });

  try {
    const fileResponse = await fetch(fileUrl);
    const fileBuffer = Buffer.from(await fileResponse.arrayBuffer());

    const rawText = await parseDocument(fileBuffer, mimeType);

    const extraction = await extractContractData(rawText);

    const validClauseTypes = Object.values(ClauseType);
    const validImportance = Object.values(Importance);

    const updatedContract = await db.contract.update({
      where: { id: contract.id },
      data: {
        title: extraction.title || contract.title,
        rawText,
        partyA: extraction.partyA,
        partyB: extraction.partyB,
        startDate: extraction.startDate ? new Date(extraction.startDate) : null,
        endDate: extraction.endDate ? new Date(extraction.endDate) : null,
        renewalDate: extraction.renewalDate ? new Date(extraction.renewalDate) : null,
        signedDate: extraction.signedDate ? new Date(extraction.signedDate) : null,
        totalValue: extraction.totalValue,
        currency: extraction.currency || "USD",
        paymentTerms: extraction.paymentTerms,
        autoRenew: extraction.autoRenew,
        renewalNoticeDays: extraction.renewalNoticeDays,
        renewalTermMonths: extraction.renewalTermMonths,
        riskFactors: extraction.riskFactors,
        description: extraction.summary,
        extractionStatus: "COMPLETED",
        extractedAt: new Date(),
        status: determineStatus(extraction.endDate),
        clauses: {
          create: extraction.clauses.map((clause) => ({
            type: validClauseTypes.includes(clause.type as ClauseType)
              ? (clause.type as ClauseType)
              : "OTHER",
            title: clause.title,
            content: clause.content,
            section: clause.section,
            importance: validImportance.includes(clause.importance as Importance)
              ? (clause.importance as Importance)
              : "MEDIUM",
          })),
        },
        obligations: {
          create: extraction.obligations.map((obligation) => ({
            title: obligation.title,
            description: obligation.description,
            dueDate: obligation.dueDate ? new Date(obligation.dueDate) : null,
            recurring: obligation.recurring,
            frequency: obligation.frequency,
            responsibleParty: obligation.responsibleParty,
          })),
        },
      },
    });

    const { score } = calculateRiskScore(updatedContract);
    await db.contract.update({
      where: { id: contract.id },
      data: { riskScore: score },
    });

    await generateAlerts(contract.id, extraction);

    return NextResponse.json({ contractId: contract.id, success: true });
  } catch (err) {
    await db.contract.update({
      where: { id: contract.id },
      data: {
        extractionStatus: "FAILED",
        extractionError: err instanceof Error ? err.message : "Unknown error",
      },
    });

    return NextResponse.json(
      { error: "Extraction failed", details: err instanceof Error ? err.message : "Unknown" },
      { status: 500 }
    );
  }
}

function determineStatus(endDateStr: string | null): ContractStatus {
  if (!endDateStr) return "ACTIVE";
  const endDate = new Date(endDateStr);
  const now = new Date();
  const daysUntilEnd = Math.ceil((endDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

  if (daysUntilEnd < 0) return "EXPIRED";
  if (daysUntilEnd <= 30) return "EXPIRING_SOON";
  return "ACTIVE";
}

async function generateAlerts(
  contractId: string,
  extraction: { endDate: string | null; renewalDate: string | null; renewalNoticeDays: number | null; obligations: Array<{ title: string; dueDate: string | null }> }
) {
  const alerts: Array<{
    contractId: string;
    type: "RENEWAL_APPROACHING" | "EXPIRATION_WARNING" | "OBLIGATION_DUE";
    title: string;
    message: string;
    triggerDate: Date;
  }> = [];

  if (extraction.endDate) {
    const endDate = new Date(extraction.endDate);
    const warningDays = [90, 60, 30, 7];
    for (const days of warningDays) {
      const triggerDate = new Date(endDate.getTime() - days * 24 * 60 * 60 * 1000);
      if (triggerDate > new Date()) {
        alerts.push({
          contractId,
          type: "EXPIRATION_WARNING",
          title: `Contract expires in ${days} days`,
          message: `This contract will expire on ${extraction.endDate}. Review for renewal or termination.`,
          triggerDate,
        });
      }
    }
  }

  if (extraction.renewalNoticeDays && extraction.endDate) {
    const endDate = new Date(extraction.endDate);
    const noticeDate = new Date(
      endDate.getTime() - extraction.renewalNoticeDays * 24 * 60 * 60 * 1000
    );
    if (noticeDate > new Date()) {
      alerts.push({
        contractId,
        type: "RENEWAL_APPROACHING",
        title: `Renewal notice deadline in ${Math.ceil((noticeDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24))} days`,
        message: `You must give notice by ${noticeDate.toISOString().split("T")[0]} to prevent auto-renewal.`,
        triggerDate: new Date(noticeDate.getTime() - 14 * 24 * 60 * 60 * 1000),
      });
    }
  }

  for (const obligation of extraction.obligations) {
    if (obligation.dueDate) {
      const dueDate = new Date(obligation.dueDate);
      if (dueDate > new Date()) {
        alerts.push({
          contractId,
          type: "OBLIGATION_DUE",
          title: obligation.title,
          message: `Obligation due on ${obligation.dueDate}`,
          triggerDate: new Date(dueDate.getTime() - 7 * 24 * 60 * 60 * 1000),
        });
      }
    }
  }

  if (alerts.length > 0) {
    await db.alert.createMany({ data: alerts });
  }
}
