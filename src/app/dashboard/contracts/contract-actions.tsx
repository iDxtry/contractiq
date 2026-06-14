"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowSquareOut, SpinnerGap, Trash } from "@phosphor-icons/react";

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
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState("");

  async function handleDelete() {
    setIsDeleting(true);
    setError("");

    const response = await fetch(`/api/contracts/${contractId}`, {
      method: "DELETE",
    });

    if (!response.ok) {
      setIsDeleting(false);
      setError("Contract could not be deleted. Please try again.");
      return;
    }

    if (redirectAfterDelete) {
      router.push("/dashboard/contracts");
      router.refresh();
      return;
    }

    setConfirming(false);
    router.refresh();
  }

  if (compact) {
    return (
      <div className="flex items-center justify-end gap-2">
        <Link
          href={`/api/contracts/${contractId}/file`}
          target="_blank"
          rel="noopener noreferrer"
          className="interactive-press grid h-10 w-10 place-items-center rounded-md border border-[#E6E1D8] bg-white text-[#5D584F] hover:text-[#171717]"
          title="View original PDF"
        >
          <ArrowSquareOut size={17} weight="duotone" />
        </Link>
        <button
          type="button"
          onClick={() => setConfirming(true)}
          disabled={isDeleting}
          className="interactive-press grid h-10 w-10 place-items-center rounded-md border border-[#E9CACA] bg-white text-[#8F2E2E] hover:bg-[#F8E8E8] disabled:cursor-not-allowed disabled:opacity-60"
          title="Delete contract"
        >
          {isDeleting ? <SpinnerGap className="animate-spin" size={17} weight="bold" /> : <Trash size={17} weight="duotone" />}
        </button>
        {confirming && (
          <ConfirmDelete
            title={title}
            error={error}
            isDeleting={isDeleting}
            onCancel={() => setConfirming(false)}
            onDelete={handleDelete}
          />
        )}
      </div>
    );
  }

  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <Link
          href={`/api/contracts/${contractId}/file`}
          target="_blank"
          rel="noopener noreferrer"
          className="interactive-press inline-flex min-h-11 items-center gap-2 rounded-md bg-[#171717] px-4 text-sm font-semibold text-white"
        >
          <ArrowSquareOut size={17} weight="duotone" />
          View Original PDF
        </Link>
        <button
          type="button"
          onClick={() => setConfirming(true)}
          disabled={isDeleting}
          className="interactive-press inline-flex min-h-11 items-center gap-2 rounded-md border border-[#E9CACA] bg-white px-4 text-sm font-semibold text-[#8F2E2E] hover:bg-[#F8E8E8] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isDeleting ? <SpinnerGap className="animate-spin" size={17} weight="bold" /> : <Trash size={17} weight="duotone" />}
          Delete Contract
        </button>
      </div>
      {confirming && (
        <ConfirmDelete
          title={title}
          error={error}
          isDeleting={isDeleting}
          onCancel={() => setConfirming(false)}
          onDelete={handleDelete}
        />
      )}
    </>
  );
}

function ConfirmDelete({
  title,
  error,
  isDeleting,
  onCancel,
  onDelete,
}: {
  title: string;
  error: string;
  isDeleting: boolean;
  onCancel: () => void;
  onDelete: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-[#171717]/24 px-5 backdrop-blur-sm">
      <div className="surface-line soft-shadow w-full max-w-md rounded-xl p-5">
        <p className="text-lg font-semibold tracking-[-0.035em]">Delete contract</p>
        <p className="mt-3 text-sm leading-6 text-[#6F6A60]">
          Delete <span className="font-semibold text-[#171717]">{title}</span> and remove its extracted clauses, obligations, and alerts from this workspace.
        </p>
        {error && (
          <div className="mt-4 rounded-md border border-[#E9CACA] bg-[#F8E8E8] px-3 py-2 text-sm text-[#8F2E2E]">
            {error}
          </div>
        )}
        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={isDeleting}
            className="interactive-press min-h-10 rounded-md border border-[#E6E1D8] bg-white px-4 text-sm font-semibold text-[#5D584F] disabled:cursor-not-allowed disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onDelete}
            disabled={isDeleting}
            className="interactive-press inline-flex min-h-10 items-center gap-2 rounded-md bg-[#8F2E2E] px-4 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isDeleting && <SpinnerGap className="animate-spin" size={16} weight="bold" />}
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}
