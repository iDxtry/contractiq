import { getServerSession } from "next-auth";
import { notFound, redirect } from "next/navigation";
import type { ReactNode } from "react";
import {
  Bell,
  CalendarBlank,
  CheckCircle,
  Clock,
  CurrencyDollar,
  Scales,
  ShieldCheck,
  UsersThree,
  WarningCircle,
} from "@phosphor-icons/react/dist/ssr";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { daysUntil, formatCurrency, formatDate, getRiskColor, getRiskLabel } from "@/lib/utils";
import { ContractActions } from "../contract-actions";

export default async function ContractDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.organizationId) redirect("/login");

  const { id } = await params;

  const contract = await db.contract.findFirst({
    where: {
      id,
      organizationId: session.user.organizationId,
    },
    include: {
      clauses: { orderBy: { importance: "desc" } },
      obligations: { orderBy: { dueDate: "asc" } },
      alerts: { orderBy: { triggerDate: "asc" }, where: { dismissed: false } },
    },
  });

  if (!contract) notFound();

  const riskFactors = Array.isArray(contract.riskFactors)
    ? (contract.riskFactors as Array<{ factor: string; severity: number; description: string }>)
    : [];
  const termTag = contract.endDate ? getTermTag(contract.endDate) : undefined;

  return (
    <div className="space-y-8">
      <section className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-start" data-reveal>
        <div>
          <p className="mono-label mb-4">Contract dossier</p>
          <h1 className="max-w-5xl text-5xl font-semibold leading-[0.95] tracking-[-0.06em] md:text-6xl">
            {contract.title}
          </h1>
          {contract.description && (
            <p className="mt-6 max-w-[66ch] text-base leading-7 text-[#5D584F]">
              {contract.description}
            </p>
          )}
        </div>
        <div className="surface-line rounded-xl p-4">
          {contract.riskScore !== null && (
            <div className={`mb-4 flex items-center gap-2 rounded-md px-3 py-2 text-sm font-semibold ${getRiskColor(contract.riskScore)}`}>
              <WarningCircle size={17} weight="fill" />
              Risk: {getRiskLabel(contract.riskScore)} ({contract.riskScore}/100)
            </div>
          )}
          <ContractActions contractId={contract.id} title={contract.title} redirectAfterDelete />
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <FactCard
          icon={UsersThree}
          label="Parties"
          primary={contract.partyA || "Primary party not identified"}
          secondary={contract.partyB || "Counterparty not identified"}
        />
        <FactCard
          icon={CalendarBlank}
          label="Term"
          primary={contract.startDate ? formatDate(contract.startDate) : "Start date not found"}
          secondary={contract.endDate ? `Ends ${formatDate(contract.endDate)}` : "End date not found"}
          tag={termTag}
        />
        <FactCard
          icon={CurrencyDollar}
          label="Value"
          primary={
            contract.totalValue
              ? formatCurrency(Number(contract.totalValue), contract.currency || "USD")
              : "Not specified"
          }
          secondary={contract.paymentTerms || "Payment terms not found"}
        />
        <FactCard
          icon={ShieldCheck}
          label="Renewal"
          primary={contract.autoRenew ? "Auto-renews" : "Manual or not stated"}
          secondary={
            contract.renewalNoticeDays
              ? `${contract.renewalNoticeDays} days notice required`
              : "Notice window not found"
          }
        />
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.28fr_0.72fr]">
        <div className="surface-line rounded-xl p-5 md:p-6" data-reveal>
          <div className="mb-4 flex items-center justify-between border-b border-[#E6E1D8] pb-4">
            <div>
              <h2 className="text-2xl font-semibold tracking-[-0.045em]">
                Source-grounded clauses
              </h2>
              <p className="mt-1 text-sm text-[#6F6A60]">
                {contract.clauses.length} clause{contract.clauses.length !== 1 ? "s" : ""} extracted
              </p>
            </div>
            <Scales size={24} weight="duotone" className="text-[#275EFE]" />
          </div>

          {contract.clauses.length === 0 ? (
            <EmptyBlock title="No clauses extracted" text="Upload another source file or review the raw PDF manually." />
          ) : (
            <div className="divide-y divide-[#E6E1D8]">
              {contract.clauses.map((clause) => (
                <article key={clause.id} className="py-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-[#F1EFE8] px-2 py-1 text-xs font-medium text-[#5D584F]">
                      {clause.type.replace("_", " ")}
                    </span>
                    {clause.section && (
                      <span className="font-mono text-xs text-[#6F6A60]">Section {clause.section}</span>
                    )}
                    <ImportanceBadge importance={clause.importance} />
                  </div>
                  <h3 className="mt-3 text-lg font-semibold tracking-[-0.025em]">{clause.title}</h3>
                  <p className="mt-3 text-sm leading-7 text-[#4F4A42]">{clause.content}</p>
                </article>
              ))}
            </div>
          )}
        </div>

        <aside className="space-y-6">
          <SidebarPanel title={`Obligations (${contract.obligations.length})`} icon={Clock}>
            {contract.obligations.length === 0 ? (
              <EmptyBlock title="No obligations found" text="The extractor did not identify action items with due dates." compact />
            ) : (
              <div className="divide-y divide-[#E6E1D8]">
                {contract.obligations.map((obligation) => (
                  <div key={obligation.id} className="py-4">
                    <div className="flex items-start gap-3">
                      {obligation.status === "COMPLETED" ? (
                        <CheckCircle className="mt-0.5 shrink-0 text-[#346538]" size={18} weight="fill" />
                      ) : (
                        <Clock className="mt-0.5 shrink-0 text-[#6F6A60]" size={18} weight="duotone" />
                      )}
                      <div>
                        <p className="text-sm font-semibold">{obligation.title}</p>
                        <p className="mt-1 text-sm leading-6 text-[#6F6A60]">{obligation.description}</p>
                        {obligation.dueDate && (
                          <p className="mt-2 font-mono text-xs text-[#6F6A60]">
                            Due {formatDate(obligation.dueDate)}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </SidebarPanel>

          <SidebarPanel title={`Active alerts (${contract.alerts.length})`} icon={Bell}>
            {contract.alerts.length === 0 ? (
              <EmptyBlock title="No active alerts" text="No current alert is attached to this contract." compact />
            ) : (
              <div className="divide-y divide-[#E6E1D8]">
                {contract.alerts.map((alert) => (
                  <div key={alert.id} className="py-4">
                    <p className="text-sm font-semibold">{alert.title}</p>
                    <p className="mt-1 font-mono text-xs text-[#6F6A60]">{formatDate(alert.triggerDate)}</p>
                  </div>
                ))}
              </div>
            )}
          </SidebarPanel>

          {riskFactors.length > 0 && (
            <SidebarPanel title="Risk factors" icon={WarningCircle}>
              <div className="divide-y divide-[#E6E1D8]">
                {riskFactors.map((risk, index) => (
                  <div key={`${risk.factor}-${index}`} className="py-4">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-sm font-semibold">{risk.factor}</p>
                      <span className="font-mono text-xs text-[#6F6A60]">{risk.severity}/10</span>
                    </div>
                    <p className="mt-2 text-sm leading-6 text-[#6F6A60]">{risk.description}</p>
                  </div>
                ))}
              </div>
            </SidebarPanel>
          )}
        </aside>
      </section>
    </div>
  );
}

function FactCard({
  icon: Icon,
  label,
  primary,
  secondary,
  tag,
}: {
  icon: typeof UsersThree;
  label: string;
  primary: string;
  secondary: string;
  tag?: string;
}) {
  return (
    <article className="surface-line rounded-xl p-5" data-reveal>
      <div className="mb-8 flex items-center justify-between">
        <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#6F6A60]">{label}</p>
        <Icon size={20} weight="duotone" className="text-[#275EFE]" />
      </div>
      <p className="text-base font-semibold tracking-[-0.02em]">{primary}</p>
      <p className="mt-2 text-sm leading-6 text-[#6F6A60]">{secondary}</p>
      {tag && (
        <span className="mt-4 inline-flex rounded-md bg-[#E6F0FF] px-2 py-1 text-xs font-medium text-[#275EFE]">
          {tag}
        </span>
      )}
    </article>
  );
}

function SidebarPanel({
  title,
  icon: Icon,
  children,
}: {
  title: string;
  icon: typeof Clock;
  children: ReactNode;
}) {
  return (
    <section className="surface-line rounded-xl p-5" data-reveal>
      <div className="mb-2 flex items-center justify-between border-b border-[#E6E1D8] pb-4">
        <h2 className="text-lg font-semibold tracking-[-0.03em]">{title}</h2>
        <Icon size={20} weight="duotone" className="text-[#275EFE]" />
      </div>
      {children}
    </section>
  );
}

function EmptyBlock({ title, text, compact = false }: { title: string; text: string; compact?: boolean }) {
  return (
    <div className={`grid place-items-center rounded-lg bg-[#FBFAF7] p-6 text-center ${compact ? "min-h-[140px]" : "min-h-[220px]"}`}>
      <div>
        <p className="text-sm font-semibold">{title}</p>
        <p className="mx-auto mt-2 max-w-[34ch] text-sm leading-6 text-[#6F6A60]">{text}</p>
      </div>
    </div>
  );
}

function ImportanceBadge({ importance }: { importance: string }) {
  const styles: Record<string, string> = {
    CRITICAL: "bg-[#F8E8E8] text-[#8F2E2E]",
    HIGH: "bg-[#F8F0D9] text-[#7A5300]",
    MEDIUM: "bg-[#E6F0FF] text-[#275EFE]",
    LOW: "bg-[#F1EFE8] text-[#5D584F]",
  };

  return (
    <span className={`rounded-md px-2 py-1 font-mono text-[11px] font-medium ${styles[importance] || styles.MEDIUM}`}>
      {importance}
    </span>
  );
}

function getTermTag(endDate: Date) {
  const remainingDays = daysUntil(endDate);

  if (remainingDays < 0) {
    return "Expired";
  }

  if (remainingDays === 0) {
    return "Ends today";
  }

  return `${remainingDays} days remaining`;
}
