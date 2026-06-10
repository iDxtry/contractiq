import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatDate, daysUntil, getRiskColor, getRiskLabel } from "@/lib/utils";
import { FileText, AlertTriangle, Clock, TrendingUp, Bell } from "lucide-react";
import Link from "next/link";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.organizationId) redirect("/login");

  const orgId = session.user.organizationId;

  const [contracts, upcomingAlerts, stats] = await Promise.all([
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
  ]);

  const activeContracts = await db.contract.count({
    where: { organizationId: orgId, status: "ACTIVE" },
  });
  const expiringContracts = await db.contract.count({
    where: { organizationId: orgId, status: "EXPIRING_SOON" },
  });

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-1">
          Overview of your contract portfolio and upcoming deadlines.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-white p-6 rounded-xl border shadow-sm">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-50 rounded-lg">
              <FileText className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats._count}</p>
              <p className="text-sm text-gray-600">Total Contracts</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl border shadow-sm">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-50 rounded-lg">
              <TrendingUp className="h-5 w-5 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{activeContracts}</p>
              <p className="text-sm text-gray-600">Active</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl border shadow-sm">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-orange-50 rounded-lg">
              <Clock className="h-5 w-5 text-orange-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{expiringContracts}</p>
              <p className="text-sm text-gray-600">Expiring Soon</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl border shadow-sm">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-red-50 rounded-lg">
              <AlertTriangle className="h-5 w-5 text-red-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">
                {Math.round(stats._avg.riskScore || 0)}
              </p>
              <p className="text-sm text-gray-600">Avg Risk Score</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white rounded-xl border shadow-sm">
          <div className="p-6 border-b">
            <h2 className="text-lg font-semibold">Upcoming Alerts</h2>
          </div>
          <div className="divide-y">
            {upcomingAlerts.length === 0 ? (
              <div className="p-6 text-center text-gray-500">
                No upcoming alerts. Upload contracts to get started.
              </div>
            ) : (
              upcomingAlerts.map((alert) => (
                <div key={alert.id} className="p-4 flex items-start gap-3">
                  <div className="p-1.5 bg-orange-50 rounded">
                    <Bell className="h-4 w-4 text-orange-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900">
                      {alert.title}
                    </p>
                    <p className="text-xs text-gray-500">
                      {alert.contract.title} &middot; {formatDate(alert.triggerDate)}
                    </p>
                  </div>
                  <span className="text-xs text-gray-400">
                    {daysUntil(alert.triggerDate)}d
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl border shadow-sm">
          <div className="p-6 border-b flex items-center justify-between">
            <h2 className="text-lg font-semibold">Contracts by Expiration</h2>
            <Link
              href="/dashboard/contracts"
              className="text-sm text-blue-600 hover:text-blue-800"
            >
              View all
            </Link>
          </div>
          <div className="divide-y">
            {contracts.length === 0 ? (
              <div className="p-6 text-center text-gray-500">
                <p>No contracts yet.</p>
                <Link
                  href="/dashboard/contracts/upload"
                  className="text-blue-600 hover:text-blue-800 text-sm mt-1 inline-block"
                >
                  Upload your first contract
                </Link>
              </div>
            ) : (
              contracts.map((contract) => (
                <Link
                  key={contract.id}
                  href={`/dashboard/contracts/${contract.id}`}
                  className="p-4 flex items-center gap-3 hover:bg-gray-50 block"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {contract.title}
                    </p>
                    <p className="text-xs text-gray-500">
                      {contract.partyB || "Counterparty unknown"}
                    </p>
                  </div>
                  {contract.endDate && (
                    <span className="text-xs text-gray-500">
                      {formatDate(contract.endDate)}
                    </span>
                  )}
                  {contract.riskScore !== null && (
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full font-medium ${getRiskColor(contract.riskScore)}`}
                    >
                      {getRiskLabel(contract.riskScore)}
                    </span>
                  )}
                </Link>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
