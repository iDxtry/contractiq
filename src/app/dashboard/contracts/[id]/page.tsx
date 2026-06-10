import { getServerSession } from "next-auth";
import { redirect, notFound } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatDate, formatCurrency, getRiskColor, getRiskLabel, daysUntil } from "@/lib/utils";
import {
  Calendar,
  DollarSign,
  Users,
  AlertTriangle,
  CheckCircle,
  Clock,
  Shield,
  ExternalLink,
} from "lucide-react";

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

  return (
    <div>
      {/* Header */}
      <div className="mb-8 bg-white p-8 rounded-3xl border border-gray-200 shadow-sm relative overflow-hidden">
        {/* Subtle decorative background */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-blue-50 to-purple-50 rounded-full blur-3xl -z-10 transform translate-x-1/2 -translate-y-1/2" />
        
        <div className="flex items-start justify-between relative z-10">
          <div>
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-blue-50 border border-blue-100 text-blue-700 text-xs font-semibold mb-3">
              <Shield className="w-3.5 h-3.5" />
              Contract Record
            </div>
            <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">{contract.title}</h1>
            {contract.description && (
              <p className="text-gray-500 mt-2 text-lg max-w-2xl">{contract.description}</p>
            )}
          </div>
          <div className="flex flex-col items-end gap-3">
            {contract.riskScore !== null && (
              <div className={`flex items-center gap-2 px-4 py-2 rounded-xl font-semibold shadow-sm border ${getRiskColor(contract.riskScore).replace('text-', 'text-').replace('bg-', 'bg-').replace('text-', 'border-')}`}>
                <AlertTriangle className="h-4 w-4" />
                Risk: {getRiskLabel(contract.riskScore)} <span className="opacity-70 ml-1">({contract.riskScore}/100)</span>
              </div>
            )}
            <a
              href={contract.fileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-gray-900 hover:bg-gray-800 text-white rounded-xl text-sm font-medium transition-all shadow-md hover:shadow-lg active:scale-95"
            >
              <ExternalLink className="h-4 w-4" />
              View Original PDF
            </a>
          </div>
        </div>
      </div>

      {/* Key Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-5 mb-8">
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center gap-2 text-gray-500 text-xs font-semibold uppercase tracking-wider mb-3">
            <Users className="h-4 w-4 text-blue-500" />
            Parties
          </div>
          <p className="text-base font-bold text-gray-900">{contract.partyA || "—"}</p>
          <p className="text-sm text-gray-500 mt-1">{contract.partyB || "—"}</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center gap-2 text-gray-500 text-xs font-semibold uppercase tracking-wider mb-3">
            <Calendar className="h-4 w-4 text-purple-500" />
            Duration
          </div>
          <p className="text-base font-bold text-gray-900">
            {contract.startDate ? formatDate(contract.startDate) : "—"}
          </p>
          <p className="text-sm text-gray-500 mt-1">
            to {contract.endDate ? formatDate(contract.endDate) : "—"}
          </p>
          {contract.endDate && (
            <div className="mt-3 inline-flex px-2 py-1 rounded bg-purple-50 text-purple-700 text-xs font-medium">
              {daysUntil(contract.endDate)} days remaining
            </div>
          )}
        </div>
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center gap-2 text-gray-500 text-xs font-semibold uppercase tracking-wider mb-3">
            <DollarSign className="h-4 w-4 text-emerald-500" />
            Value
          </div>
          <p className="text-lg font-extrabold text-gray-900">
            {contract.totalValue ? formatCurrency(Number(contract.totalValue), contract.currency || "USD") : "Not specified"}
          </p>
          {contract.paymentTerms && (
            <p className="text-xs text-gray-500 mt-2 line-clamp-2" title={contract.paymentTerms}>{contract.paymentTerms}</p>
          )}
        </div>
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center gap-2 text-gray-500 text-xs font-semibold uppercase tracking-wider mb-3">
            <Shield className="h-4 w-4 text-orange-500" />
            Renewal
          </div>
          <p className="text-base font-bold text-gray-900">
            {contract.autoRenew ? "Auto-renews" : "Manual renewal"}
          </p>
          {contract.renewalNoticeDays && (
            <p className="text-xs text-gray-500 mt-2">
              Requires {contract.renewalNoticeDays} days notice
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Clauses */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl border shadow-sm">
            <div className="p-6 border-b">
              <h2 className="text-lg font-semibold">Key Clauses ({contract.clauses.length})</h2>
            </div>
            <div className="divide-y">
              {contract.clauses.map((clause) => (
                <div key={clause.id} className="p-4">
                  <div className="flex items-start justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs px-2 py-0.5 bg-gray-100 rounded font-medium text-gray-600">
                        {clause.type.replace("_", " ")}
                      </span>
                      {clause.section && (
                        <span className="text-xs text-gray-400">{clause.section}</span>
                      )}
                    </div>
                    <ImportanceBadge importance={clause.importance} />
                  </div>
                  <h4 className="text-sm font-medium text-gray-900 mt-2">{clause.title}</h4>
                  <p className="text-sm text-gray-600 mt-1 line-clamp-3">{clause.content}</p>
                </div>
              ))}
              {contract.clauses.length === 0 && (
                <div className="p-6 text-center text-gray-500">No clauses extracted.</div>
              )}
            </div>
          </div>
        </div>

        {/* Sidebar: Obligations + Alerts */}
        <div className="space-y-6">
          {/* Obligations */}
          <div className="bg-white rounded-xl border shadow-sm">
            <div className="p-4 border-b">
              <h3 className="font-semibold">Obligations ({contract.obligations.length})</h3>
            </div>
            <div className="divide-y">
              {contract.obligations.map((obligation) => (
                <div key={obligation.id} className="p-4">
                  <div className="flex items-start gap-2">
                    {obligation.status === "COMPLETED" ? (
                      <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 shrink-0" />
                    ) : (
                      <Clock className="h-4 w-4 text-gray-400 mt-0.5 shrink-0" />
                    )}
                    <div>
                      <p className="text-sm font-medium text-gray-900">{obligation.title}</p>
                      {obligation.dueDate && (
                        <p className="text-xs text-gray-500 mt-0.5">
                          Due: {formatDate(obligation.dueDate)}
                        </p>
                      )}
                      {obligation.recurring && (
                        <p className="text-xs text-blue-600 mt-0.5">
                          Recurring: {obligation.frequency}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
              {contract.obligations.length === 0 && (
                <div className="p-4 text-center text-gray-500 text-sm">No obligations found.</div>
              )}
            </div>
          </div>

          {/* Alerts */}
          <div className="bg-white rounded-xl border shadow-sm">
            <div className="p-4 border-b">
              <h3 className="font-semibold">Active Alerts ({contract.alerts.length})</h3>
            </div>
            <div className="divide-y">
              {contract.alerts.map((alert) => (
                <div key={alert.id} className="p-4">
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="h-4 w-4 text-orange-500 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-sm font-medium text-gray-900">{alert.title}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{formatDate(alert.triggerDate)}</p>
                    </div>
                  </div>
                </div>
              ))}
              {contract.alerts.length === 0 && (
                <div className="p-4 text-center text-gray-500 text-sm">No active alerts.</div>
              )}
            </div>
          </div>

          {/* Risk Factors */}
          {contract.riskFactors && Array.isArray(contract.riskFactors) && (
            <div className="bg-white rounded-xl border shadow-sm">
              <div className="p-4 border-b">
                <h3 className="font-semibold">Risk Factors</h3>
              </div>
              <div className="divide-y">
                {(contract.riskFactors as Array<{ factor: string; severity: number; description: string }>).map(
                  (rf, i) => (
                    <div key={i} className="p-4">
                      <div className="flex items-center justify-between mb-1">
                        <p className="text-sm font-medium text-gray-900">{rf.factor}</p>
                        <span className="text-xs text-gray-500">{rf.severity}/10</span>
                      </div>
                      <p className="text-xs text-gray-600">{rf.description}</p>
                    </div>
                  )
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ImportanceBadge({ importance }: { importance: string }) {
  const styles: Record<string, string> = {
    CRITICAL: "bg-red-100 text-red-800 border-red-200",
    HIGH: "bg-orange-100 text-orange-800 border-orange-200",
    MEDIUM: "bg-yellow-100 text-yellow-800 border-yellow-200",
    LOW: "bg-gray-100 text-gray-700 border-gray-200",
  };
  return (
    <span className={`text-[10px] uppercase tracking-wider px-2 py-1 rounded-md border font-bold ${styles[importance] || styles.MEDIUM}`}>
      {importance}
    </span>
  );
}
