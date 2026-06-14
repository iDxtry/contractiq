# Devpost Submission Checklist

## App Positioning

ContractIQ is a monetizable B2B app for small and mid-sized businesses that need contract visibility without a full legal operations team. It extracts key dates, renewal windows, obligations, clauses, and risk signals, then turns them into a searchable contract dashboard and alert system.

Recommended track: **Track 2: Monetizable B2B app**.

## Required Devpost Items

- Published Vercel project link
- Vercel team ID
- Less-than-3-minute demo video
- Text description that explicitly says the app uses **AWS Aurora PostgreSQL**
- Architecture diagram from `docs/architecture.md`
- Screenshot proving AWS database usage, such as the Aurora cluster details page or endpoint screen

## Demo Video Script

1. Problem: small teams miss renewal deadlines, obligations, and risky clauses buried in contract PDFs.
2. Show demo login and dashboard with portfolio stats, active alerts, and risk scores.
3. Open the Acme Analytics contract and show extracted renewal, payment, liability, obligations, and risk factors.
4. Open Alerts and explain how renewal and obligation dates become operational reminders.
5. Open Settings and show the submission stack: Aurora/PostgreSQL, extraction mode, storage mode, and demo login.
6. Explain architecture: Vercel frontend and API routes, Prisma, Aurora PostgreSQL, Gemini extraction, optional Blob, and fallback extraction.

## Deployment Steps

```bash
npm install
npx prisma generate
npm run db:push
npm run db:seed
npm run build
```

Deploy the project on Vercel and set the required environment variables listed in `docs/architecture.md`.

## Evidence To Capture

- Vercel deployment page showing the live URL
- Vercel project settings showing the team ID
- AWS Aurora PostgreSQL cluster screen showing the database resource
- Optional: Vercel environment variable list with values hidden
- Optional: in-app Settings page showing the configured stack labels

## Notes

Gemini is configured as the primary extraction provider for this build. The submission can honestly state that ContractIQ uses Gemini for contract extraction with OpenAI and no-cost rule-based fallbacks for reliability.
