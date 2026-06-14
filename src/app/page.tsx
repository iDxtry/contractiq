import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  Bell,
  CheckCircle2,
  Database,
  FileText,
  ShieldCheck,
} from "lucide-react";

const previewContracts = [
  { name: "Acme Analytics SaaS", date: "Jul 31, 2026", risk: "High", tone: "text-red-700 bg-red-50" },
  { name: "Brightlane Logistics MSA", date: "Mar 31, 2027", risk: "Low", tone: "text-emerald-700 bg-emerald-50" },
  { name: "Meridian Vendor Agreement", date: "Review", risk: "High", tone: "text-red-700 bg-red-50" },
];

export default function HomePage() {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-950">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-md bg-slate-950 text-white">
              <FileText className="h-5 w-5" />
            </div>
            <span className="text-lg font-semibold tracking-normal">ContractIQ</span>
          </Link>
          <nav className="flex items-center gap-3">
            <Link
              href="/login"
              className="rounded-md px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-950"
            >
              Sign in
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-md bg-slate-950 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800"
            >
              Open workspace
              <ArrowRight className="h-4 w-4" />
            </Link>
          </nav>
        </div>
      </header>

      <section className="mx-auto grid max-w-6xl gap-10 px-6 py-16 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
        <div>
          <div className="mb-5 inline-flex items-center gap-2 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700">
            <Database className="h-4 w-4 text-blue-700" />
            Built on AWS Aurora PostgreSQL
          </div>
          <h1 className="max-w-3xl text-5xl font-semibold leading-tight tracking-normal text-slate-950">
            Contract tracking for renewals, obligations, and risk reviews.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-600">
            ContractIQ turns uploaded agreements into a clean operations workspace:
            key dates, payment terms, extracted clauses, active alerts, and a risk score
            your team can act on before deadlines pass.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-md bg-blue-700 px-5 py-3 text-sm font-medium text-white shadow-sm transition hover:bg-blue-800"
            >
              Launch ContractIQ
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-5 py-3 text-sm font-medium text-slate-800 shadow-sm transition hover:bg-slate-50"
            >
              Use judge demo
            </Link>
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-5 py-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-slate-950">Portfolio overview</p>
                <p className="text-xs text-slate-500">Demo workspace</p>
              </div>
              <span className="rounded-md bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700">
                Gemini extraction enabled
              </span>
            </div>
          </div>
          <div className="grid gap-4 p-5">
            <div className="grid grid-cols-3 gap-3">
              <Metric label="Contracts" value="3" icon={FileText} />
              <Metric label="Alerts" value="4" icon={Bell} />
              <Metric label="Avg risk" value="62" icon={BarChart3} />
            </div>
            <div className="overflow-hidden rounded-md border border-slate-200">
              {previewContracts.map((contract) => (
                <div
                  key={contract.name}
                  className="grid grid-cols-[1fr_auto_auto] items-center gap-3 border-b border-slate-100 px-4 py-3 last:border-b-0"
                >
                  <div>
                    <p className="text-sm font-medium text-slate-950">{contract.name}</p>
                    <p className="text-xs text-slate-500">Original PDF linked to record</p>
                  </div>
                  <span className="text-xs text-slate-500">{contract.date}</span>
                  <span className={`rounded-md px-2 py-1 text-xs font-medium ${contract.tone}`}>
                    {contract.risk}
                  </span>
                </div>
              ))}
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <WorkflowItem icon={ShieldCheck} title="Clause review" text="Payment, renewal, liability, SLA, and indemnity clauses are grouped for review." />
              <WorkflowItem icon={AlertTriangle} title="Deadline control" text="Renewal notices and obligation due dates become active alerts." />
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-slate-200 bg-white">
        <div className="mx-auto grid max-w-6xl gap-6 px-6 py-12 md:grid-cols-3">
          <Feature
            icon={FileText}
            title="Document-backed records"
            text="Each contract keeps its original PDF available through an authenticated file route."
          />
          <Feature
            icon={ShieldCheck}
            title="Extraction with fallback"
            text="Gemini handles AI extraction when configured; deterministic rules keep the demo reliable."
          />
          <Feature
            icon={Database}
            title="Aurora persistence"
            text="Contracts, clauses, obligations, alerts, users, and workspaces are stored in AWS Aurora PostgreSQL."
          />
        </div>
      </section>
    </main>
  );
}

function Metric({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string;
  icon: typeof FileText;
}) {
  return (
    <div className="rounded-md border border-slate-200 bg-slate-50 p-4">
      <Icon className="mb-3 h-4 w-4 text-slate-500" />
      <p className="text-2xl font-semibold text-slate-950">{value}</p>
      <p className="text-xs font-medium text-slate-500">{label}</p>
    </div>
  );
}

function WorkflowItem({
  icon: Icon,
  title,
  text,
}: {
  icon: typeof CheckCircle2;
  title: string;
  text: string;
}) {
  return (
    <div className="rounded-md border border-slate-200 p-4">
      <Icon className="mb-3 h-5 w-5 text-blue-700" />
      <p className="text-sm font-semibold text-slate-950">{title}</p>
      <p className="mt-1 text-sm leading-6 text-slate-600">{text}</p>
    </div>
  );
}

function Feature({
  icon: Icon,
  title,
  text,
}: {
  icon: typeof FileText;
  title: string;
  text: string;
}) {
  return (
    <div>
      <Icon className="mb-4 h-5 w-5 text-blue-700" />
      <h2 className="text-base font-semibold text-slate-950">{title}</h2>
      <p className="mt-2 text-sm leading-6 text-slate-600">{text}</p>
    </div>
  );
}
