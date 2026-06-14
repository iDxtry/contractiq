export type SampleContract = {
  slug: string;
  title: string;
  fileName: string;
  publicPath: string;
  text: string;
};

export const SAMPLE_CONTRACTS: SampleContract[] = [
  {
    slug: "acme-analytics-saas",
    title: "Acme Analytics SaaS Agreement",
    fileName: "acme-analytics-saas.pdf",
    publicPath: "/samples/contracts/acme-analytics-saas.pdf",
    text: `ACME ANALYTICS SAAS AGREEMENT

This SaaS Agreement is entered into between Northstar Retail LLC ("Customer") and Acme Analytics Inc. ("Provider").

Effective Date: August 1, 2025.
Expiration Date: July 31, 2026.
Signed Date: July 12, 2025.

1. Services. Provider will provide access to the Acme Analytics dashboard, customer segmentation tools, and weekly executive reporting.

2. Fees and Payment. Customer shall pay USD $128,000 in annual subscription fees. Provider will invoice annual fees upfront and invoices are payable within 30 days of receipt.

3. Service Levels. Provider shall maintain 99.9% monthly platform uptime and respond to priority support tickets within four business hours.

4. Automatic Renewal. This agreement renews automatically for successive 12 month renewal terms unless either party gives written notice at least 30 days before the expiration date.

5. Confidentiality. Each party shall protect non-public customer, pricing, and analytics information using at least reasonable care.

6. Liability. Each party's aggregate liability is capped at the fees paid in the twelve months before the claim, except for confidentiality breaches and payment obligations.

7. Termination. Either party may terminate for material breach if the breach remains uncured for 30 days after written notice.

8. Governing Law. This agreement is governed by the laws of the State of Delaware.`,
  },
  {
    slug: "brightlane-logistics-msa",
    title: "Brightlane Logistics Master Services Agreement",
    fileName: "brightlane-logistics-msa.pdf",
    publicPath: "/samples/contracts/brightlane-logistics-msa.pdf",
    text: `BRIGHTLANE LOGISTICS MASTER SERVICES AGREEMENT

This Master Services Agreement is made between Northstar Retail LLC ("Customer") and Brightlane Logistics LLC ("Provider").

Effective Date: April 1, 2026.
Expiration Date: March 31, 2027.
Signed Date: March 14, 2026.

1. Fulfillment Services. Provider will receive, store, pick, pack, and ship Customer products from approved fulfillment centers.

2. Fees and Payment. Customer shall pay USD $84,500 for the first contract year. Monthly service fees are payable net 45 after invoice approval.

3. Service Level Agreement. Provider shall maintain 99.5% monthly fulfillment accuracy and respond to priority incidents within four business hours.

4. Operational Reporting. Provider shall deliver a monthly service report covering fulfillment accuracy, inventory exceptions, carrier claims, and open incidents.

5. Term and Renewal. This agreement will not renew automatically. Any renewal must be documented in a written amendment signed by both parties.

6. Confidentiality. Each party shall protect customer data, pricing information, and shipping records using reasonable administrative and technical safeguards.

7. Indemnification. Provider shall indemnify Customer for third-party claims arising from Provider's negligence, willful misconduct, or violation of law.

8. Termination. Either party may terminate for material breach if the breach is not cured within 30 days after written notice.`,
  },
  {
    slug: "meridian-vendor-agreement",
    title: "Meridian Marketplace Vendor Agreement",
    fileName: "meridian-vendor-agreement.pdf",
    publicPath: "/samples/contracts/meridian-vendor-agreement.pdf",
    text: `MERIDIAN MARKETPLACE VENDOR AGREEMENT

This Vendor Agreement is entered into between Northstar Retail LLC ("Customer") and Meridian Marketplace ("Vendor").

Effective Date: May 15, 2026.
Signed Date: May 2, 2026.

1. Marketplace Services. Vendor will list approved Customer products on the Meridian Marketplace and coordinate order routing, merchandising placement, and customer service escalation.

2. Payment. Commissions and offsets will be reconciled quarterly. Vendor shall provide transaction reports within 10 business days after the end of each calendar quarter.

3. Product Compliance. Vendor shall maintain current product descriptions, safety notices, and marketplace listing materials.

4. Indemnification. Vendor shall indemnify and hold Customer harmless from third-party claims arising from Vendor listings, marketplace representations, product content changes, or Vendor's breach of this agreement. The indemnification obligation is uncapped.

5. Confidentiality. Vendor shall protect confidential pricing, sales data, product roadmap information, and customer information.

6. Termination. Customer may terminate this agreement for convenience on 15 days written notice. Vendor may terminate only after a material breach remains uncured for 45 days.

7. Missing Expiration Date. The parties have not stated a fixed expiration date or renewal decision deadline in this agreement.

8. Governing Law. This agreement is governed by the laws of the State of New York.`,
  },
];
