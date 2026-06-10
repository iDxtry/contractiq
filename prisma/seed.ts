import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

function daysFromNow(days: number): Date {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() + days);
  return date;
}

// Use distinct, stable public sample PDFs so "View Original" loads without a redirect flash
const SAMPLE_PDFS = [
  "https://www.w3.org/WAI/WCAG21/Techniques/pdf/PDF1.pdf",
  "https://www.w3.org/WAI/WCAG21/Techniques/pdf/PDF2.pdf",
  "https://www.w3.org/WAI/WCAG21/Techniques/pdf/PDF6.pdf",
];

function pdfFileUrl(index: number): string {
  return SAMPLE_PDFS[index % SAMPLE_PDFS.length];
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

  await prisma.contract.create({
    data: {
      organizationId: org.id,
      title: "Acme Analytics SaaS Agreement",
      description:
        "Annual analytics subscription with automatic renewal, a 30-day notice window, and a high-value payment commitment.",
      status: "EXPIRING_SOON",
      fileName: "acme-analytics-saas.pdf",
      fileUrl: pdfFileUrl(0),
      fileSize: 112000,
      mimeType: "application/pdf",
      rawText:
        "SaaS agreement between Northstar Retail LLC and Acme Analytics Inc. The agreement renews automatically unless either party gives 30 days notice before expiration.",
      partyA: "Northstar Retail LLC",
      partyB: "Acme Analytics Inc.",
      startDate: daysFromNow(-320),
      endDate: daysFromNow(45),
      renewalDate: daysFromNow(15),
      signedDate: daysFromNow(-335),
      totalValue: 128000,
      currency: "USD",
      paymentTerms: "Annual subscription fees are invoiced upfront and payable within 30 days.",
      autoRenew: true,
      renewalNoticeDays: 30,
      renewalTermMonths: 12,
      riskScore: 72,
      riskFactors: [
        {
          factor: "Renewal deadline approaching",
          severity: 8,
          description: "The 30-day non-renewal notice window is coming up soon.",
        },
        {
          factor: "High-value contract",
          severity: 6,
          description: "Annual spend exceeds $100,000.",
        },
      ],
      extractionStatus: "COMPLETED",
      extractedAt: new Date(),
      clauses: {
        create: [
          {
            type: "RENEWAL",
            title: "Automatic Renewal",
            content:
              "The agreement renews for successive one-year terms unless either party provides written notice at least 30 days before the end of the then-current term.",
            section: "4.2",
            importance: "HIGH",
          },
          {
            type: "PAYMENT",
            title: "Subscription Fees",
            content:
              "Customer will pay annual subscription fees upfront. Invoices are due within 30 days of receipt.",
            section: "5.1",
            importance: "MEDIUM",
          },
          {
            type: "LIABILITY",
            title: "Liability Cap",
            content:
              "Each party's aggregate liability is capped at fees paid in the twelve months before the claim, excluding confidentiality and payment obligations.",
            section: "9.4",
            importance: "HIGH",
          },
        ],
      },
      obligations: {
        create: [
          {
            title: "Decide whether to renew Acme Analytics",
            description:
              "Review usage, business owner feedback, and pricing before the 30-day notice deadline.",
            dueDate: daysFromNow(15),
            responsibleParty: "partyA",
            status: "PENDING",
          },
          {
            title: "Pay annual SaaS invoice",
            description: "Finance must pay the annual Acme Analytics invoice within 30 days.",
            dueDate: daysFromNow(25),
            recurring: true,
            frequency: "annually",
            responsibleParty: "partyA",
            status: "PENDING",
          },
        ],
      },
      alerts: {
        create: [
          {
            type: "RENEWAL_APPROACHING",
            title: "Renewal notice deadline in 15 days",
            message:
              "Give written notice soon if Northstar does not want Acme Analytics to auto-renew.",
            triggerDate: daysFromNow(1),
          },
          {
            type: "PAYMENT_DUE",
            title: "Annual SaaS invoice due",
            message: "Payment terms require invoice payment within 30 days.",
            triggerDate: daysFromNow(18),
          },
        ],
      },
    },
  });

  await prisma.contract.create({
    data: {
      organizationId: org.id,
      title: "Brightlane Logistics Master Services Agreement",
      description:
        "Services agreement for fulfillment operations with SLA, termination, confidentiality, and indemnity obligations.",
      status: "ACTIVE",
      fileName: "brightlane-logistics-msa.pdf",
      fileUrl: pdfFileUrl(1),
      fileSize: 184000,
      mimeType: "application/pdf",
      rawText:
        "Master services agreement between Northstar Retail LLC and Brightlane Logistics LLC. Supplier must maintain 99.5% monthly fulfillment accuracy.",
      partyA: "Northstar Retail LLC",
      partyB: "Brightlane Logistics LLC",
      startDate: daysFromNow(-90),
      endDate: daysFromNow(275),
      signedDate: daysFromNow(-110),
      totalValue: 84500,
      currency: "USD",
      paymentTerms: "Monthly service fees are payable net 45 after invoice approval.",
      autoRenew: false,
      riskScore: 34,
      riskFactors: [
        {
          factor: "Operational SLA exposure",
          severity: 5,
          description: "Fulfillment accuracy commitments should be monitored each month.",
        },
      ],
      extractionStatus: "COMPLETED",
      extractedAt: new Date(),
      clauses: {
        create: [
          {
            type: "SLA",
            title: "Fulfillment Accuracy SLA",
            content:
              "Provider will maintain at least 99.5% monthly fulfillment accuracy and respond to priority incidents within four business hours.",
            section: "2.3",
            importance: "HIGH",
          },
          {
            type: "TERMINATION",
            title: "Termination for Cause",
            content:
              "Either party may terminate for material breach if the breach remains uncured for 30 days after written notice.",
            section: "7.1",
            importance: "HIGH",
          },
          {
            type: "CONFIDENTIALITY",
            title: "Confidential Information",
            content:
              "Each party must protect non-public business, customer, and pricing information using reasonable care.",
            section: "10.1",
            importance: "MEDIUM",
          },
        ],
      },
      obligations: {
        create: [
          {
            title: "Review monthly fulfillment SLA",
            description: "Operations must review fulfillment accuracy reports each month.",
            dueDate: daysFromNow(20),
            recurring: true,
            frequency: "monthly",
            responsibleParty: "partyA",
            status: "IN_PROGRESS",
          },
          {
            title: "Provide incident response contact list",
            description: "Brightlane must keep priority support contacts current.",
            dueDate: daysFromNow(35),
            responsibleParty: "partyB",
            status: "PENDING",
          },
        ],
      },
      alerts: {
        create: [
          {
            type: "OBLIGATION_DUE",
            title: "Monthly SLA review due",
            message: "Review Brightlane fulfillment accuracy before the next operations sync.",
            triggerDate: daysFromNow(13),
          },
        ],
      },
    },
  });

  await prisma.contract.create({
    data: {
      organizationId: org.id,
      title: "Meridian Marketplace Vendor Agreement",
      description:
        "Marketplace vendor agreement with uncapped indemnity language and missing renewal metadata that needs legal review.",
      status: "ACTIVE",
      fileName: "meridian-vendor-agreement.pdf",
      fileUrl: pdfFileUrl(2),
      fileSize: 97000,
      mimeType: "application/pdf",
      rawText:
        "Vendor agreement between Northstar Retail LLC and Meridian Marketplace. Vendor indemnification obligations are uncapped.",
      partyA: "Northstar Retail LLC",
      partyB: "Meridian Marketplace",
      startDate: daysFromNow(-35),
      totalValue: 42000,
      currency: "USD",
      paymentTerms: "Commissions are reconciled quarterly.",
      autoRenew: null,
      riskScore: 81,
      riskFactors: [
        {
          factor: "Potential uncapped indemnity",
          severity: 9,
          description: "Indemnification language is not clearly capped.",
        },
        {
          factor: "Expiration date not found",
          severity: 5,
          description: "The agreement does not clearly state an end date.",
        },
      ],
      extractionStatus: "COMPLETED",
      extractedAt: new Date(),
      clauses: {
        create: [
          {
            type: "INDEMNIFICATION",
            title: "Vendor Indemnity",
            content:
              "Vendor will indemnify and hold customer harmless from third-party claims arising from vendor products and marketplace listings.",
            section: "8",
            importance: "CRITICAL",
          },
          {
            type: "PAYMENT",
            title: "Quarterly Commission Reconciliation",
            content:
              "Commissions and offsets will be reconciled quarterly based on marketplace transaction reports.",
            section: "3",
            importance: "MEDIUM",
          },
        ],
      },
      obligations: {
        create: [
          {
            title: "Legal review of indemnity language",
            description:
              "Legal should review the uncapped indemnity language and negotiate a reasonable liability cap.",
            dueDate: daysFromNow(7),
            responsibleParty: "partyA",
            status: "PENDING",
          },
        ],
      },
      alerts: {
        create: [
          {
            type: "HIGH_RISK",
            title: "High-risk indemnity clause",
            message: "Review Meridian Marketplace indemnity language before wider rollout.",
            triggerDate: daysFromNow(2),
          },
        ],
      },
    },
  });

  console.log("Seeded ContractIQ demo workspace.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
