"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ExternalLink, Loader2, Trash2 } from "lucide-react";

type ContractActionsProps = {
  contractId: string;
  title: string;
  compact?: boolean;
  redirectAfterDelete?: boolean;
};

export function ContractActions({
  contractId,
  title,
  compact = false,
  redirectAfterDelete = false,
}: ContractActionsProps) {
  const router = useRouter();
  const [isDeleting, setIsDeleting] = useState(false);

  async function handleDelete() {
    const confirmed = window.confirm(
      `Delete "${title}"? This removes the contract record, extracted clauses, obligations, and alerts.`
    );

    if (!confirmed) return;

    setIsDeleting(true);
    const response = await fetch(`/api/contracts/${contractId}`, {
      method: "DELETE",
    });

    if (!response.ok) {
      setIsDeleting(false);
      window.alert("Contract could not be deleted. Please try again.");
      return;
    }

    if (redirectAfterDelete) {
      router.push("/dashboard/contracts");
      router.refresh();
      return;
    }

    router.refresh();
  }

  if (compact) {
    return (
      <div className="flex items-center justify-end gap-2">
        <Link
          href={`/api/contracts/${contractId}/file`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-slate-200 text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
          title="View original PDF"
        >
          <ExternalLink className="h-4 w-4" />
        </Link>
        <button
          type="button"
          onClick={handleDelete}
          disabled={isDeleting}
          className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-red-200 text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
          title="Delete contract"
        >
          {isDeleting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Link
        href={`/api/contracts/${contractId}/file`}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 rounded-md bg-slate-950 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-slate-800"
      >
        <ExternalLink className="h-4 w-4" />
        View Original PDF
      </Link>
      <button
        type="button"
        onClick={handleDelete}
        disabled={isDeleting}
        className="inline-flex items-center gap-2 rounded-md border border-red-200 bg-white px-4 py-2.5 text-sm font-medium text-red-700 shadow-sm transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isDeleting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
        Delete Contract
      </button>
    </div>
  );
}
