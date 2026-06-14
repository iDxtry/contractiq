import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Bell, Clock, WarningCircle } from "@phosphor-icons/react/dist/ssr";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { daysUntil, formatDate } from "@/lib/utils";

type AlertRowData = {
  id: string;
  type: string;
  title: string;
  message: string;
  triggerDate: Date;
  contract: {
    id: string;
    title: string;
  };
};

export default async function AlertsPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.organizationId) redirect("/login");

  const alerts = await db.alert.findMany({
    where: {
      contract: { organizationId: session.user.organizationId },
      dismissed: false,
    },
    include: { contract: { select: { id: true, title: true } } },
    orderBy: { triggerDate: "asc" },
  });

  const pastAlerts = alerts.filter((alert) => new Date(alert.triggerDate) <= new Date());
  const upcomingAlerts = alerts.filter((alert) => new Date(alert.triggerDate) > new Date());

  return (
    <div className="space-y-8">
      <section className="grid gap-5 lg:grid-cols-[1fr_auto] lg:items-end" data-reveal>
        <div>
          <p className="mono-label mb-4">Alert queue</p>
          <h1 className="text-5xl font-semibold leading-[0.95] tracking-[-0.06em] md:text-6xl">
            Dates that need attention.
          </h1>
          <p className="mt-5 max-w-[58ch] text-base leading-7 text-[#5D584F]">
            {alerts.length} active alert{alerts.length !== 1 ? "s" : ""} across this workspace.
          </p>
        </div>
        <div className="surface-line rounded-xl p-4">
          <p className="font-mono-tabular text-4xl font-semibold tracking-[-0.05em]">
            {upcomingAlerts.length}
          </p>
          <p className="mt-1 text-sm text-[#6F6A60]">Upcoming</p>
        </div>
      </section>

      {alerts.length === 0 ? (
        <div className="surface-line grid min-h-[360px] place-items-center rounded-xl p-8 text-center" data-reveal>
          <div>
            <Bell size={34} weight="duotone" className="mx-auto mb-5 text-[#6F6A60]" />
            <h2 className="text-2xl font-semibold tracking-[-0.04em]">No active alerts</h2>
            <p className="mx-auto mt-3 max-w-[38ch] text-sm leading-6 text-[#6F6A60]">
              Alerts appear after contracts are analyzed for renewal windows, deadlines, and obligations.
            </p>
          </div>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          {pastAlerts.length > 0 && (
            <AlertGroup
              title={`Overdue (${pastAlerts.length})`}
              icon={WarningCircle}
              tone="bg-[#F8E8E8] text-[#8F2E2E]"
              alerts={pastAlerts}
            />
          )}

          {upcomingAlerts.length > 0 && (
            <AlertGroup
              title={`Upcoming (${upcomingAlerts.length})`}
              icon={Clock}
              tone="bg-[#F8F0D9] text-[#7A5300]"
              alerts={upcomingAlerts}
            />
          )}
        </div>
      )}
    </div>
  );
}

function AlertGroup({
  title,
  icon: Icon,
  tone,
  alerts,
}: {
  title: string;
  icon: typeof Bell;
  tone: string;
  alerts: AlertRowData[];
}) {
  return (
    <section className="surface-line rounded-xl p-5 md:p-6" data-reveal>
      <div className="mb-2 flex items-center justify-between border-b border-[#E6E1D8] pb-4">
        <h2 className="text-xl font-semibold tracking-[-0.035em]">{title}</h2>
        <span className={`grid h-9 w-9 place-items-center rounded-md ${tone}`}>
          <Icon size={18} weight="duotone" />
        </span>
      </div>
      <div className="divide-y divide-[#E6E1D8]">
        {alerts.map((alert) => (
          <AlertRow key={alert.id} alert={alert} />
        ))}
      </div>
    </section>
  );
}

function AlertRow({ alert }: { alert: AlertRowData }) {
  const delta = daysUntil(alert.triggerDate);

  return (
    <article className="grid gap-4 py-5 md:grid-cols-[1fr_auto]">
      <div className="min-w-0">
        <p className="text-sm font-semibold tracking-[-0.01em]">{alert.title}</p>
        <p className="mt-2 text-sm leading-6 text-[#6F6A60]">{alert.message}</p>
        <Link
          href={`/dashboard/contracts/${alert.contract.id}`}
          className="interactive-press mt-3 inline-flex text-sm font-semibold text-[#275EFE]"
        >
          {alert.contract.title}
        </Link>
      </div>
      <div className="text-left md:text-right">
        <p className="font-mono text-xs text-[#6F6A60]">{formatDate(alert.triggerDate)}</p>
        <p className="mt-1 font-mono text-xs text-[#6F6A60]">
          {delta > 0 ? `in ${delta}d` : `${Math.abs(delta)}d overdue`}
        </p>
      </div>
    </article>
  );
}
