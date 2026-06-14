import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import type { ReactNode } from "react";
import { Bell, ChartLineUp, Clock, FileText, WarningCircle } from "@phosphor-icons/react/dist/ssr";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { daysUntil, formatDate, getRiskColor, getRiskLabel } from "@/lib/utils";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.organizationId) redirect("/login");

  const orgId = session.user.organizationId;

  const [contracts, upcomingAlerts, stats, activeContracts, expiringContracts] =
    await Promise.all([
      db.contract.findMany({
        where: { organizationId: orgId },
        orderBy: { endDate: "asc" },
        take: 5,
      }),
      db.alert.findMany({
        where: {
          contract: { organizationId: orgId },
          dismissed: false,
          triggerDate: { lte: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) },
        },
        include: { contract: { select: { title: true } } },
        orderBy: { triggerDate: "asc" },
        take: 10,
      }),
      db.contract.aggregate({
        where: { organizationId: orgId },
        _count: true,
        _avg: { riskScore: true },
      }),
      db.contract.count({
        where: { organizationId: orgId, status: "ACTIVE" },
      }),
      db.contract.count({
        where: { organizationId: orgId, status: "EXPIRING_SOON" },
      }),
    ]);

  return (
    <div className="space-y-8">
      <section className="grid gap-6 lg:grid-cols-[0.92fr_1.08fr] lg:items-end" data-reveal>
        <div>
          <p className="mono-label mb-4">Workspace overview</p>
          <h1 className="max-w-3xl text-5xl font-semibold leading-[0.95] tracking-[-0.06em] md:text-6xl">
            Contract risk, dates, and review work.
          </h1>
        </div>
        <div className="surface-line rounded-xl p-5">
          <p className="max-w-[58ch] text-base leading-7 text-[#5D584F]">
            This view shows what needs attention first: deadlines, risk concentration, and contracts nearing expiration.
          </p>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-[1.25fr_1fr_1fr_1fr]">
        <MetricCard
          label="Total contracts"
          value={stats._count.toString()}
          icon={FileText}
          large
        />
        <MetricCard label="Active" value={activeContracts.toString()} icon={ChartLineUp} />
        <MetricCard label="Expiring soon" value={expiringContracts.toString()} icon={Clock} />
        <MetricCard
          label="Average risk"
          value={Math.round(stats._avg.riskScore || 0).toString()}
          icon={WarningCircle}
        />
      </section>

      <section className="grid gap-6 lg:grid-cols-[0.86fr_1.14fr]">
        <Panel
          title="Upcoming alerts"
          actionHref="/dashboard/alerts"
          actionLabel="All alerts"
        >
          {upcomingAlerts.length === 0 ? (
            <EmptyPanel
              icon={Bell}
              title="No urgent alerts"
              text="Upload contracts to generate renewal, expiration, and obligation alerts."
            />
          ) : (
            <div className="divide-y divide-[#E6E1D8]">
              {upcomingAlerts.map((alert) => (
                <div key={alert.id} className="grid grid-cols-[auto_1fr_auto] gap-3 py-4">
                  <div className="mt-1 grid h-8 w-8 place-items-center rounded-md bg-[#F8F0D9] text-[#7A5300]">
                    <Bell size={16} weight="duotone" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold tracking-[-0.01em]">{alert.title}</p>
                    <p className="mt-1 truncate text-xs text-[#6F6A60]">
                      {alert.contract.title} · {formatDate(alert.triggerDate)}
                    </p>
                  </div>
                  <span className="font-mono text-xs text-[#6F6A60]">
                    {daysUntil(alert.triggerDate)}d
                  </span>
                </div>
              ))}
            </div>
          )}
        </Panel>

        <Panel
          title="Contracts by expiration"
          actionHref="/dashboard/contracts"
          actionLabel="View all"
        >
          {contracts.length === 0 ? (
            <EmptyPanel
              icon={FileText}
              title="No contracts yet"
              text="Start with a PDF or DOCX contract to create your first record."
            />
          ) : (
            <div className="divide-y divide-[#E6E1D8]">
              {contracts.map((contract) => (
                <Link
                  key={contract.id}
                  href={`/dashboard/contracts/${contract.id}`}
                  className="interactive-press grid gap-3 py-4 md:grid-cols-[1fr_auto_auto] md:items-center"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold tracking-[-0.01em]">
                      {contract.title}
                    </p>
                    <p className="mt-1 text-xs text-[#6F6A60]">
                      {contract.partyB || "Counterparty not identified"}
                    </p>
                  </div>
                  <span className="font-mono text-xs text-[#6F6A60]">
                    {contract.endDate ? formatDate(contract.endDate) : "No end date"}
                  </span>
                  {contract.riskScore !== null && (
                    <span
                      className={`w-fit rounded-md px-2 py-1 text-xs font-medium ${getRiskColor(contract.riskScore)}`}
                    >
                      {getRiskLabel(contract.riskScore)}
                    </span>
                  )}
                </Link>
              ))}
            </div>
          )}
        </Panel>
      </section>
    </div>
  );
}

function MetricCard({
  label,
  value,
  icon: Icon,
  large = false,
}: {
  label: string;
  value: string;
  icon: typeof FileText;
  large?: boolean;
}) {
  return (
    <article
      className={`surface-line rounded-xl p-5 ${large ? "bg-[#171717] text-white" : "bg-white"}`}
      data-reveal
    >
      <div className="mb-10 flex items-center justify-between">
        <p className={`font-mono text-[11px] uppercase tracking-[0.12em] ${large ? "text-white/55" : "text-[#6F6A60]"}`}>
          {label}
        </p>
        <Icon size={20} weight="duotone" className={large ? "text-[#AFC8FF]" : "text-[#275EFE]"} />
      </div>
      <p className="font-mono-tabular text-5xl font-semibold tracking-[-0.06em]">{value}</p>
    </article>
  );
}

function Panel({
  title,
  actionHref,
  actionLabel,
  children,
}: {
  title: string;
  actionHref: string;
  actionLabel: string;
  children: ReactNode;
}) {
  return (
    <section className="surface-line rounded-xl p-5 md:p-6" data-reveal>
      <div className="mb-3 flex items-center justify-between border-b border-[#E6E1D8] pb-4">
        <h2 className="text-xl font-semibold tracking-[-0.035em]">{title}</h2>
        <Link
          href={actionHref}
          className="interactive-press rounded-md px-2 py-1 text-sm font-medium text-[#275EFE]"
        >
          {actionLabel}
        </Link>
      </div>
      {children}
    </section>
  );
}

function EmptyPanel({
  icon: Icon,
  title,
  text,
}: {
  icon: typeof FileText;
  title: string;
  text: string;
}) {
  return (
    <div className="grid min-h-[220px] place-items-center rounded-lg bg-[#FBFAF7] p-6 text-center">
      <div>
        <Icon size={28} weight="duotone" className="mx-auto mb-4 text-[#6F6A60]" />
        <p className="text-sm font-semibold">{title}</p>
        <p className="mx-auto mt-2 max-w-[34ch] text-sm leading-6 text-[#6F6A60]">{text}</p>
      </div>
    </div>
  );
}
