import Link from "next/link";
import type { CSSProperties } from "react";
import {
  ArrowRight,
  Bell,
  ChartLineUp,
  Database,
  FileText,
  FolderOpen,
  Lightning,
  Scales,
  ShieldCheck,
} from "@phosphor-icons/react/dist/ssr";

const contractRows = [
  {
    name: "Acme Analytics SaaS",
    date: "Jul 31, 2026",
    signal: "Renewal notice",
    tone: "bg-[#F8F0D9] text-[#7A5300]",
  },
  {
    name: "Brightlane Logistics MSA",
    date: "Mar 31, 2027",
    signal: "SLA review",
    tone: "bg-[#EAF4EC] text-[#346538]",
  },
  {
    name: "Meridian Vendor Agreement",
    date: "Legal review",
    signal: "Indemnity",
    tone: "bg-[#F8E8E8] text-[#8F2E2E]",
  },
];

const stackItems = [
  { label: "Database", value: "AWS Aurora PostgreSQL" },
  { label: "Extraction", value: "Gemini with fallback" },
  { label: "Files", value: "Authenticated PDF route" },
];

export default function HomePage() {
  return (
    <main id="main-content" className="min-h-[100dvh] bg-[#F7F6F2] text-[#171717]">
      <header className="sticky top-0 z-30 border-b border-[#E6E1D8]/80 bg-[#F7F6F2]/88 backdrop-blur-xl">
        <div className="mx-auto grid max-w-7xl grid-cols-[1fr_auto] items-center gap-6 px-5 py-4 md:px-8">
          <Link href="/" className="interactive-press flex min-h-11 items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-md bg-[#171717] text-white">
              <FileText size={20} weight="duotone" />
            </span>
            <span className="text-base font-semibold tracking-[-0.02em]">ContractIQ</span>
          </Link>
          <nav className="flex items-center gap-2">
            <Link
              href="/login"
              className="interactive-press hidden min-h-11 items-center rounded-md px-3 text-sm font-medium text-[#5D584F] hover:bg-white md:inline-flex"
            >
              Sign in
            </Link>
            <Link
              href="/login"
              className="interactive-press inline-flex min-h-11 items-center gap-2 rounded-md bg-[#171717] px-4 text-sm font-semibold text-white"
            >
              Open app
              <ArrowRight size={16} weight="bold" />
            </Link>
          </nav>
        </div>
      </header>

      <section className="mx-auto grid max-w-7xl gap-10 px-5 pb-20 pt-14 md:px-8 md:pb-28 md:pt-20 lg:grid-cols-[minmax(0,0.92fr)_minmax(440px,1.08fr)] lg:items-end">
        <div className="max-w-3xl" data-reveal>
          <p className="mono-label mb-5">Aurora-backed workspace</p>
          <h1 className="max-w-4xl text-[clamp(3.25rem,8vw,6.8rem)] font-semibold leading-[0.9] tracking-[-0.065em]">
            Contracts need a sharper operating system.
          </h1>
          <p className="mt-7 max-w-[58ch] text-lg leading-8 text-[#5D584F]">
            Upload agreements, extract source-grounded clauses, and track renewal risk before legal work turns into calendar drift.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Link
              href="/login"
              className="interactive-press inline-flex min-h-12 items-center gap-2 rounded-md bg-[#275EFE] px-5 text-sm font-semibold text-white"
            >
              Review demo
              <ArrowRight size={16} weight="bold" />
            </Link>
            <span className="font-mono text-xs text-[#6F6A60]">
              Production link ready for Devpost review
            </span>
          </div>
        </div>

        <div className="grid gap-4 lg:-mb-10" data-reveal>
          <div className="surface-line soft-shadow overflow-hidden rounded-xl">
            <div className="grid gap-0 md:grid-cols-[0.72fr_1fr]">
              <div
                className="relative min-h-[260px] overflow-hidden bg-[#EDE9DF]"
                role="img"
                aria-label="Desaturated desk with contract review materials"
              >
                <div
                  className="absolute inset-0 bg-cover bg-center opacity-65 grayscale"
                  style={{
                    backgroundImage:
                      "url(https://picsum.photos/seed/contractiq-legal-desk/900/900)",
                  }}
                />
                <div className="absolute inset-0 bg-[#F7F6F2]/35" />
              </div>
              <div className="p-5 md:p-6">
                <div className="mb-6 flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold tracking-[-0.01em]">Portfolio signal</p>
                    <p className="mt-1 text-sm text-[#6F6A60]">Live demo workspace</p>
                  </div>
                  <span className="rounded-md bg-[#E6F0FF] px-2.5 py-1 font-mono text-[11px] font-medium text-[#275EFE]">
                    Gemini
                  </span>
                </div>
                <div className="space-y-2">
                  {contractRows.map((contract, index) => (
                    <div
                      key={contract.name}
                      className="grid grid-cols-[1fr_auto] gap-4 rounded-lg border border-[#E6E1D8] bg-[#FBFAF7] p-3"
                      style={{ "--index": index } as CSSProperties}
                    >
                      <div>
                        <p className="text-sm font-semibold tracking-[-0.01em]">{contract.name}</p>
                        <p className="mt-1 font-mono text-[11px] text-[#6F6A60]">{contract.date}</p>
                      </div>
                      <span className={`self-start rounded-md px-2 py-1 text-[11px] font-medium ${contract.tone}`}>
                        {contract.signal}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-[1fr_0.72fr]">
            <div className="surface-line rounded-xl p-5">
              <ChartLineUp className="mb-10 text-[#275EFE]" size={24} weight="duotone" />
              <p className="max-w-[28ch] text-2xl font-semibold leading-tight tracking-[-0.04em]">
                Risk is attached to the original source, not a loose summary.
              </p>
            </div>
            <div className="surface-line hairline-grid rounded-xl p-5">
              <p className="mono-label mb-5">Stack</p>
              <div className="space-y-4">
                {stackItems.map((item) => (
                  <div key={item.label}>
                    <p className="font-mono text-[11px] text-[#6F6A60]">{item.label}</p>
                    <p className="mt-1 text-sm font-semibold">{item.value}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-[#E6E1D8] bg-white/58">
        <div className="mx-auto grid max-w-7xl gap-8 px-5 py-16 md:px-8 lg:grid-cols-[0.8fr_1.2fr]">
          <div data-reveal>
            <h2 className="max-w-lg text-4xl font-semibold leading-tight tracking-[-0.05em] md:text-5xl">
              Built around the moments teams actually miss.
            </h2>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <Capability
              icon={Bell}
              title="Renewal windows"
              text="Find notice dates, expiration dates, and renewal language before they become last-minute work."
            />
            <Capability
              icon={Scales}
              title="Clause integrity"
              text="Category labels are checked against source text so legal sections do not drift into the wrong bucket."
            />
            <Capability
              icon={FolderOpen}
              title="Original PDF access"
              text="Each record keeps a verified PDF route behind the signed-in workspace."
            />
            <Capability
              icon={ShieldCheck}
              title="Workspace boundaries"
              text="Contract reads, deletes, and files stay scoped to the authenticated organization."
            />
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-8 px-5 py-20 md:px-8 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="surface-line rounded-xl p-6 md:p-8" data-reveal>
          <div className="mb-10 flex items-center justify-between border-b border-[#E6E1D8] pb-5">
            <div>
              <p className="text-sm font-semibold">Extraction flow</p>
              <p className="mt-1 text-sm text-[#6F6A60]">From PDF to contract record</p>
            </div>
            <Lightning size={22} weight="duotone" className="text-[#275EFE]" />
          </div>
          <div className="grid gap-4 md:grid-cols-[0.8fr_1fr_0.9fr]">
            <Step label="01" title="Parse" text="PDF and DOCX text is extracted from the uploaded file." />
            <Step label="02" title="Ground" text="Gemini extracts dates, obligations, and clauses with source checks." />
            <Step label="03" title="Operate" text="Aurora stores alerts, risk signals, and the contract record." />
          </div>
        </div>

        <aside className="surface-line flex flex-col justify-between rounded-xl bg-[#171717] p-6 text-white md:p-8" data-reveal>
          <Database size={28} weight="duotone" className="text-[#AFC8FF]" />
          <div className="mt-20">
            <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-white/55">
              Submission proof
            </p>
            <h2 className="mt-4 text-3xl font-semibold leading-tight tracking-[-0.045em]">
              ContractIQ uses AWS Aurora PostgreSQL.
            </h2>
            <p className="mt-5 text-sm leading-6 text-white/68">
              The live app persists users, organizations, contracts, clauses, obligations, and alerts through Prisma.
            </p>
          </div>
        </aside>
      </section>
    </main>
  );
}

function Capability({
  icon: Icon,
  title,
  text,
}: {
  icon: typeof Bell;
  title: string;
  text: string;
}) {
  return (
    <article className="surface-line interactive-press rounded-xl p-5" data-reveal>
      <Icon size={23} weight="duotone" className="mb-8 text-[#275EFE]" />
      <h3 className="text-lg font-semibold tracking-[-0.025em]">{title}</h3>
      <p className="mt-3 text-sm leading-6 text-[#6F6A60]">{text}</p>
    </article>
  );
}

function Step({ label, title, text }: { label: string; title: string; text: string }) {
  return (
    <div className="border-t border-[#E6E1D8] pt-5">
      <p className="font-mono text-xs text-[#6F6A60]">{label}</p>
      <h3 className="mt-5 text-xl font-semibold tracking-[-0.035em]">{title}</h3>
      <p className="mt-3 text-sm leading-6 text-[#6F6A60]">{text}</p>
    </div>
  );
}
