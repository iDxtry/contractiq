import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatDate, getRiskColor, getRiskLabel } from "@/lib/utils";
import { FileText, Plus } from "lucide-react";
import Link from "next/link";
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
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Contracts</h1>
          <p className="text-gray-600 mt-1">
            {contracts.length} contract{contracts.length !== 1 ? "s" : ""} in your portfolio
          </p>
        </div>
        <Link
          href="/dashboard/contracts/upload"
          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" />
          Upload Contract
        </Link>
      </div>

      {contracts.length === 0 ? (
        <div className="bg-white rounded-xl border p-12 text-center">
          <FileText className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No contracts yet</h3>
          <p className="text-gray-500 mb-4">
            Upload your first contract to extract dates, clauses, obligations, and risks.
          </p>
          <Link
            href="/dashboard/contracts/upload"
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" />
            Upload Contract
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b bg-gray-50">
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Contract</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Counterparty</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">End Date</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Risk</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Items</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {contracts.map((contract) => (
                <tr key={contract.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <Link
                      href={`/dashboard/contracts/${contract.id}`}
                      className="text-sm font-medium text-blue-600 hover:text-blue-800"
                    >
                      {contract.title}
                    </Link>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {contract.partyB || "—"}
                  </td>
                  <td className="px-6 py-4">
                    <StatusBadge status={contract.status} />
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {contract.endDate ? formatDate(contract.endDate) : "—"}
                  </td>
                  <td className="px-6 py-4">
                    {contract.riskScore !== null ? (
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${getRiskColor(contract.riskScore)}`}>
                        {getRiskLabel(contract.riskScore)} ({contract.riskScore})
                      </span>
                    ) : (
                      <span className="text-xs text-gray-400">—</span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-xs text-gray-500">
                    {contract._count.clauses}c / {contract._count.obligations}o / {contract._count.alerts}a
                  </td>
                  <td className="px-6 py-4">
                    <ContractActions contractId={contract.id} title={contract.title} compact />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    PROCESSING: "bg-gray-100 text-gray-700",
    ACTIVE: "bg-green-50 text-green-700",
    EXPIRING_SOON: "bg-orange-50 text-orange-700",
    EXPIRED: "bg-red-50 text-red-700",
    RENEWED: "bg-blue-50 text-blue-700",
    TERMINATED: "bg-gray-100 text-gray-700",
  };

  return (
    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${styles[status] || styles.PROCESSING}`}>
      {status.replace("_", " ")}
    </span>
  );
}
