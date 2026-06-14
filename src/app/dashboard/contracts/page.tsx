import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { FileText, Plus } from "@phosphor-icons/react/dist/ssr";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatDate, getRiskColor, getRiskLabel } from "@/lib/utils";
import { ContractActions } from "./contract-actions";

export default async function ContractsPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.organizationId) redirect("/login");

  const contracts = await db.contract.findMany({
    where: { organizationId: session.user.organizationId },
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { clauses: true, obligations: true, alerts: true } },
    },
  });

  return (
    <div className="space-y-8">
      <section className="grid gap-5 lg:grid-cols-[1fr_auto] lg:items-end" data-reveal>
        <div>
          <p className="mono-label mb-4">Contract library</p>
          <h1 className="text-5xl font-semibold leading-[0.95] tracking-[-0.06em] md:text-6xl">
            Source files and extracted records.
          </h1>
          <p className="mt-5 max-w-[58ch] text-base leading-7 text-[#5D584F]">
            {contracts.length} contract{contracts.length !== 1 ? "s" : ""} in this workspace.
          </p>
        </div>
        <Link
          href="/dashboard/contracts/upload"
          className="interactive-press inline-flex min-h-12 w-fit items-center gap-2 rounded-md bg-[#275EFE] px-5 text-sm font-semibold text-white"
        >
          <Plus size={17} weight="bold" />
          Upload contract
        </Link>
      </section>

      {contracts.length === 0 ? (
        <div className="surface-line grid min-h-[360px] place-items-center rounded-xl p-8 text-center" data-reveal>
          <div>
            <FileText size={34} weight="duotone" className="mx-auto mb-5 text-[#6F6A60]" />
            <h2 className="text-2xl font-semibold tracking-[-0.04em]">No contracts yet</h2>
            <p className="mx-auto mt-3 max-w-[38ch] text-sm leading-6 text-[#6F6A60]">
              Upload your first agreement to extract dates, clauses, obligations, and risks.
            </p>
            <Link
              href="/dashboard/contracts/upload"
              className="interactive-press mt-6 inline-flex min-h-11 items-center gap-2 rounded-md bg-[#171717] px-4 text-sm font-semibold text-white"
            >
              <Plus size={16} weight="bold" />
              Upload contract
            </Link>
          </div>
        </div>
      ) : (
        <section className="surface-line overflow-hidden rounded-xl" data-reveal>
          <div className="hidden grid-cols-[1.5fr_1fr_0.7fr_0.8fr_0.7fr_0.7fr] border-b border-[#E6E1D8] bg-[#FBFAF7] px-5 py-3 font-mono text-[11px] uppercase tracking-[0.12em] text-[#6F6A60] lg:grid">
            <span>Contract</span>
            <span>Counterparty</span>
            <span>Status</span>
            <span>End date</span>
            <span>Risk</span>
            <span className="text-right">Actions</span>
          </div>
          <div className="divide-y divide-[#E6E1D8]">
            {contracts.map((contract) => (
              <article
                key={contract.id}
                className="grid gap-4 px-5 py-4 lg:grid-cols-[1.5fr_1fr_0.7fr_0.8fr_0.7fr_0.7fr] lg:items-center"
              >
                <div className="min-w-0">
                  <Link
                    href={`/dashboard/contracts/${contract.id}`}
                    className="interactive-press block truncate text-sm font-semibold tracking-[-0.01em] text-[#171717] hover:text-[#275EFE]"
                  >
                    {contract.title}
                  </Link>
                  <p className="mt-1 font-mono text-[11px] text-[#6F6A60] lg:hidden">
                    {contract._count.clauses} clauses · {contract._count.obligations} obligations · {contract._count.alerts} alerts
                  </p>
                </div>
                <p className="text-sm text-[#5D584F]">{contract.partyB || "Not identified"}</p>
                <StatusBadge status={contract.status} />
                <p className="font-mono text-xs text-[#6F6A60]">
                  {contract.endDate ? formatDate(contract.endDate) : "No date"}
                </p>
                <div>
                  {contract.riskScore !== null ? (
                    <span className={`rounded-md px-2 py-1 text-xs font-medium ${getRiskColor(contract.riskScore)}`}>
                      {getRiskLabel(contract.riskScore)} ({contract.riskScore})
                    </span>
                  ) : (
                    <span className="text-xs text-[#6F6A60]">Not scored</span>
                  )}
                </div>
                <ContractActions contractId={contract.id} title={contract.title} compact />
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    PROCESSING: "bg-[#F1EFE8] text-[#5D584F]",
    ACTIVE: "bg-[#EAF4EC] text-[#346538]",
    EXPIRING_SOON: "bg-[#F8F0D9] text-[#7A5300]",
    EXPIRED: "bg-[#F8E8E8] text-[#8F2E2E]",
    RENEWED: "bg-[#E6F0FF] text-[#275EFE]",
    TERMINATED: "bg-[#F1EFE8] text-[#5D584F]",
  };

  return (
    <span className={`w-fit rounded-md px-2 py-1 text-xs font-medium ${styles[status] || styles.PROCESSING}`}>
      {status.replace("_", " ")}
    </span>
  );
}
