import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatDate, daysUntil } from "@/lib/utils";
import { Bell, AlertTriangle, Clock } from "lucide-react";
import Link from "next/link";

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

  const pastAlerts = alerts.filter((a) => new Date(a.triggerDate) <= new Date());
  const upcomingAlerts = alerts.filter((a) => new Date(a.triggerDate) > new Date());

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Alerts</h1>
        <p className="text-gray-600 mt-1">
          {alerts.length} active alert{alerts.length !== 1 ? "s" : ""} across your contracts.
        </p>
      </div>

      {alerts.length === 0 ? (
        <div className="bg-white rounded-xl border p-12 text-center">
          <Bell className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No active alerts</h3>
          <p className="text-gray-500">
            Alerts are automatically generated when contracts are analyzed.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {pastAlerts.length > 0 && (
            <div>
              <h2 className="text-sm font-medium text-red-700 uppercase tracking-wide mb-3 flex items-center gap-2">
                <AlertTriangle className="h-4 w-4" />
                Overdue ({pastAlerts.length})
              </h2>
              <div className="bg-white rounded-xl border shadow-sm divide-y">
                {pastAlerts.map((alert) => (
                  <AlertRow key={alert.id} alert={alert} />
                ))}
              </div>
            </div>
          )}

          {upcomingAlerts.length > 0 && (
            <div>
              <h2 className="text-sm font-medium text-gray-700 uppercase tracking-wide mb-3 flex items-center gap-2">
                <Clock className="h-4 w-4" />
                Upcoming ({upcomingAlerts.length})
              </h2>
              <div className="bg-white rounded-xl border shadow-sm divide-y">
                {upcomingAlerts.map((alert) => (
                  <AlertRow key={alert.id} alert={alert} />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function AlertRow({ alert }: { alert: AlertRowData }) {
  const typeIcons: Record<string, string> = {
    RENEWAL_APPROACHING: "text-blue-600 bg-blue-50",
    EXPIRATION_WARNING: "text-orange-600 bg-orange-50",
    OBLIGATION_DUE: "text-purple-600 bg-purple-50",
    PAYMENT_DUE: "text-green-600 bg-green-50",
    HIGH_RISK: "text-red-600 bg-red-50",
  };

  return (
    <div className="p-4 flex items-start gap-4">
      <div className={`p-2 rounded-lg ${typeIcons[alert.type] || "text-gray-600 bg-gray-50"}`}>
        <Bell className="h-4 w-4" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-900">{alert.title}</p>
        <p className="text-sm text-gray-500 mt-0.5">{alert.message}</p>
        <Link
          href={`/dashboard/contracts/${alert.contract.id}`}
          className="text-xs text-blue-600 hover:text-blue-800 mt-1 inline-block"
        >
          {alert.contract.title}
        </Link>
      </div>
      <div className="text-right shrink-0">
        <p className="text-xs text-gray-500">{formatDate(alert.triggerDate)}</p>
        <p className="text-xs text-gray-400 mt-0.5">
          {daysUntil(alert.triggerDate) > 0
            ? `in ${daysUntil(alert.triggerDate)}d`
            : `${Math.abs(daysUntil(alert.triggerDate))}d overdue`}
        </p>
      </div>
    </div>
  );
}
