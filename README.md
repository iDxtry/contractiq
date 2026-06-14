# ContractIQ

ContractIQ is a B2B contract intelligence dashboard for the H0: Hack the Zero Stack with Vercel v0 and AWS Databases hackathon. It helps teams upload agreements, extract key terms, track renewal deadlines, and prioritize risky contracts.

## Stack

- Next.js 15 app router
- Prisma with PostgreSQL
- AWS Aurora PostgreSQL for the hackathon database requirement
- NextAuth with demo login plus optional Google/GitHub OAuth
- Vercel Blob for production uploads, with small-file demo fallback when Blob is not configured
- Gemini-powered extraction when `GEMINI_API_KEY` is set, with OpenAI and rule-based fallback paths

## Local Setup

```bash
npm install
cp .env.example .env.local
```

Set at minimum:

```bash
DATABASE_URL="postgresql://..."
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="generate-a-secret"
DEMO_LOGIN_ENABLED="true"
```

Then initialize the database and seed the demo workspace:

```bash
npm run db:push
npm run db:seed
npm run dev
```

Open `http://localhost:3000/login` and choose `Continue with Demo Workspace`.

## Optional Services

Gemini is the primary extraction provider when `GEMINI_API_KEY` is configured. If Gemini is unavailable, ContractIQ can fall back to OpenAI when `OPENAI_API_KEY` is set, then to a deterministic extractor that identifies obvious parties, dates, values, clauses, obligations, and risk signals from document text.

Vercel Blob is recommended for production uploads. Without `BLOB_READ_WRITE_TOKEN`, small demo uploads are passed through as data URLs so the upload/extract flow can still be tested.

OAuth is optional. If `GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET` or `GITHUB_ID`/`GITHUB_SECRET` are set, those sign-in options are enabled automatically.

## Verification

```bash
npm run build
npx tsx -e "import { extractContractData } from './src/lib/openai.ts'; (async () => { const result = await extractContractData('MASTER SERVICES AGREEMENT between Northstar Retail LLC and Brightlane Logistics LLC. Effective Date: June 1, 2026. Expiration Date: June 1, 2027. Fees are USD 84000 payable net 45. Provider shall maintain 99.5% monthly fulfillment accuracy. Either party may terminate after 30 days notice. This agreement will not renew automatically.'); console.log(result); })();"
```

## Submission Docs

- Architecture: `docs/architecture.md`
- Devpost checklist: `docs/devpost-submission.md`
