import { Contract } from "@prisma/client";
import { daysUntil } from "./utils";

interface RiskFactor {
  factor: string;
  weight: number;
  description: string;
}

export function calculateRiskScore(contract: Contract): {
  score: number;
  factors: RiskFactor[];
} {
  const factors: RiskFactor[] = [];
  let totalWeight = 0;

  if (contract.endDate) {
    const days = daysUntil(contract.endDate);
    if (days <= 7) {
      factors.push({ factor: "Imminent expiration", weight: 30, description: `Expires in ${days} days` });
      totalWeight += 30;
    } else if (days <= 30) {
      factors.push({ factor: "Expiring soon", weight: 20, description: `Expires in ${days} days` });
      totalWeight += 20;
    } else if (days <= 90) {
      factors.push({ factor: "Approaching expiration", weight: 10, description: `Expires in ${days} days` });
      totalWeight += 10;
    }
  }

  if (contract.autoRenew && !contract.renewalNoticeDays) {
    factors.push({
      factor: "Auto-renewal without notice period",
      weight: 20,
      description: "Contract auto-renews but no notice period is defined. Risk of unintended renewal.",
    });
    totalWeight += 20;
  }

  if (contract.autoRenew && contract.renewalNoticeDays) {
    const renewalDate = contract.endDate
      ? new Date(contract.endDate.getTime() - contract.renewalNoticeDays * 24 * 60 * 60 * 1000)
      : null;
    if (renewalDate && daysUntil(renewalDate) <= 14) {
      factors.push({
        factor: "Renewal notice deadline approaching",
        weight: 25,
        description: `Must give notice within ${daysUntil(renewalDate)} days to prevent auto-renewal`,
      });
      totalWeight += 25;
    }
  }

  if (contract.totalValue && Number(contract.totalValue) > 100000) {
    factors.push({
      factor: "High-value contract",
      weight: 10,
      description: `Contract value exceeds $100,000. Higher scrutiny recommended.`,
    });
    totalWeight += 10;
  }

  const storedFactors = contract.riskFactors as Array<{ severity: number; factor: string; description: string }> | null;
  if (storedFactors && Array.isArray(storedFactors)) {
    for (const rf of storedFactors) {
      const weight = Math.min(rf.severity * 2, 15);
      factors.push({ factor: rf.factor, weight, description: rf.description });
      totalWeight += weight;
    }
  }

  const score = Math.min(totalWeight, 100);
  return { score, factors };
}
