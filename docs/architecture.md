# ContractIQ Architecture

```mermaid
flowchart LR
  Judge["Judge / Business User"] --> Vercel["Vercel-hosted Next.js App"]
  Vercel --> Auth["NextAuth Demo Login or OAuth"]
  Vercel --> Routes["Next.js API Routes"]
  Routes --> Upload["Upload Handler"]
  Upload --> Blob{"BLOB_READ_WRITE_TOKEN set?"}
  Blob -->|Yes| VercelBlob["Vercel Blob"]
  Blob -->|No| DataUrl["Small-file Data URL Demo Storage"]
  Routes --> Extract["Contract Extraction"]
  Extract --> Gemini["Gemini API"]
  Gemini --> Fallback["OpenAI or Rule-based Fallback"]
  Routes --> Prisma["Prisma Client"]
  Prisma --> Aurora["AWS Aurora PostgreSQL"]
  Vercel --> Dashboard["Dashboard, Contracts, Alerts, Settings"]
  Dashboard --> Prisma
```

## Data Flow

1. A user signs in with the demo workspace or an enabled OAuth provider.
2. The dashboard reads contracts, clauses, obligations, alerts, and organizations through Prisma.
3. Uploads go to Vercel Blob in production. If Blob is not configured, small demo files use a data URL fallback.
4. The extraction route parses PDF/DOCX text, then uses Gemini when `GEMINI_API_KEY` is configured.
5. If Gemini is unavailable, extraction falls back to OpenAI when configured, then to the rule-based extractor.
6. Extracted metadata is persisted in Aurora PostgreSQL through Prisma.
7. Alerts and risk scores are generated from extracted dates, renewal language, obligations, and risk factors.

## AWS Database Requirement

Use Aurora PostgreSQL as the deployed `DATABASE_URL`. For Devpost proof, capture an AWS Console screenshot showing the Aurora cluster or database endpoint used by the deployed app.

## Vercel Deployment Variables

Required:

- `DATABASE_URL`
- `NEXTAUTH_URL`
- `NEXTAUTH_SECRET`
- `DEMO_LOGIN_ENABLED=true`

Recommended:

- `BLOB_READ_WRITE_TOKEN`
- `GEMINI_API_KEY`
- `GEMINI_EXTRACTION_MODEL`

Optional:

- `OPENAI_API_KEY`
- `OPENAI_EXTRACTION_MODEL`
- `GOOGLE_CLIENT_ID`
- `GOOGLE_CLIENT_SECRET`
- `GITHUB_ID`
- `GITHUB_SECRET`
