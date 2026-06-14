"use client";

import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CheckCircle,
  FileArrowUp,
  FileText,
  SpinnerGap,
  WarningCircle,
} from "@phosphor-icons/react";

type UploadStatus = "idle" | "uploading" | "extracting" | "complete" | "error";

export default function UploadPage() {
  const router = useRouter();
  const [status, setStatus] = useState<UploadStatus>("idle");
  const [progress, setProgress] = useState("");
  const [error, setError] = useState("");
  const [contractId, setContractId] = useState<string | null>(null);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;

    try {
      setStatus("uploading");
      setProgress("Uploading source file");
      setError("");

      const formData = new FormData();
      formData.append("file", file);

      const uploadRes = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      if (!uploadRes.ok) {
        throw new Error("Failed to upload file");
      }

      const { url, fileName, fileSize, mimeType } = await uploadRes.json();

      setStatus("extracting");
      setProgress("Extracting contract terms");

      const extractRes = await fetch("/api/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fileUrl: url, fileName, fileSize, mimeType }),
      });

      if (!extractRes.ok) {
        const errData = await extractRes.json();
        throw new Error(errData.error || "Extraction failed");
      }

      const { contractId } = await extractRes.json();
      setContractId(contractId);
      setStatus("complete");
      setProgress("Contract record created");
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "An error occurred");
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "application/pdf": [".pdf"],
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
      "application/msword": [".doc"],
    },
    maxFiles: 1,
    maxSize: 20 * 1024 * 1024,
    disabled: status === "uploading" || status === "extracting",
  });

  const isBusy = status === "uploading" || status === "extracting";

  return (
    <div className="space-y-8">
      <section className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-end" data-reveal>
        <div>
          <p className="mono-label mb-4">Upload source</p>
          <h1 className="max-w-3xl text-5xl font-semibold leading-[0.95] tracking-[-0.06em] md:text-6xl">
            Turn a contract into an operating record.
          </h1>
        </div>
        <div className="surface-line rounded-xl p-5">
          <p className="max-w-[58ch] text-base leading-7 text-[#5D584F]">
            ContractIQ accepts PDF and DOCX files, extracts terms, then stores the record in Aurora.
          </p>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.12fr_0.88fr]">
        <div
          {...getRootProps()}
          className={`
            surface-line interactive-press grid min-h-[390px] cursor-pointer place-items-center rounded-xl p-8 text-center
            ${isDragActive ? "bg-[#E6F0FF]" : "bg-white"}
            ${isBusy ? "pointer-events-none opacity-70" : ""}
          `}
          data-reveal
        >
          <input {...getInputProps()} />
          <div>
            <div className="mx-auto mb-6 grid h-16 w-16 place-items-center rounded-xl bg-[#F1EFE8] text-[#275EFE]">
              <FileArrowUp size={30} weight="duotone" />
            </div>
            {isDragActive ? (
              <p className="text-2xl font-semibold tracking-[-0.04em]">Drop the contract here</p>
            ) : (
              <>
                <p className="text-2xl font-semibold tracking-[-0.04em]">Drag a contract onto the canvas</p>
                <p className="mx-auto mt-3 max-w-[42ch] text-sm leading-6 text-[#6F6A60]">
                  Or click to browse. Supports PDF, DOC, and DOCX files up to 20 MB.
                </p>
              </>
            )}
          </div>
        </div>

        <aside className="surface-line rounded-xl p-5 md:p-6" data-reveal>
          <div className="border-b border-[#E6E1D8] pb-5">
            <FileText size={24} weight="duotone" className="text-[#275EFE]" />
            <h2 className="mt-8 text-2xl font-semibold tracking-[-0.04em]">Extraction status</h2>
            <p className="mt-2 text-sm leading-6 text-[#6F6A60]">
              The app parses the file, runs Gemini extraction, and keeps deterministic fallback logic available.
            </p>
          </div>

          {status === "idle" && (
            <div className="mt-6 rounded-lg bg-[#FBFAF7] p-4">
              <p className="text-sm font-semibold">Waiting for a document</p>
              <p className="mt-2 text-sm leading-6 text-[#6F6A60]">
                Upload one contract at a time so the extracted clauses stay attached to the correct source file.
              </p>
            </div>
          )}

          {status !== "idle" && (
            <div className="mt-6 rounded-lg border border-[#E6E1D8] bg-[#FBFAF7] p-4">
              <div className="flex items-start gap-3">
                {isBusy && <SpinnerGap className="mt-0.5 animate-spin text-[#275EFE]" size={20} weight="bold" />}
                {status === "complete" && <CheckCircle className="mt-0.5 text-[#346538]" size={20} weight="fill" />}
                {status === "error" && <WarningCircle className="mt-0.5 text-[#8F2E2E]" size={20} weight="fill" />}
                <div>
                  <p className="text-sm font-semibold text-[#171717]">{progress || error}</p>
                  {status === "extracting" && (
                    <p className="mt-2 text-sm leading-6 text-[#6F6A60]">
                      Larger legal PDFs can take a little longer while source clauses are checked.
                    </p>
                  )}
                </div>
              </div>

              {status === "complete" && contractId && (
                <div className="mt-5 flex flex-wrap gap-3">
                  <button
                    onClick={() => router.push(`/dashboard/contracts/${contractId}`)}
                    className="interactive-press inline-flex min-h-11 items-center gap-2 rounded-md bg-[#171717] px-4 text-sm font-semibold text-white"
                  >
                    View contract
                    <ArrowRight size={16} weight="bold" />
                  </button>
                  <button
                    onClick={() => {
                      setStatus("idle");
                      setContractId(null);
                      setProgress("");
                    }}
                    className="interactive-press min-h-11 rounded-md border border-[#E6E1D8] bg-white px-4 text-sm font-semibold text-[#5D584F]"
                  >
                    Upload another
                  </button>
                </div>
              )}

              {status === "error" && (
                <button
                  onClick={() => {
                    setStatus("idle");
                    setError("");
                    setProgress("");
                  }}
                  className="interactive-press mt-5 min-h-11 rounded-md border border-[#E6E1D8] bg-white px-4 text-sm font-semibold text-[#5D584F]"
                >
                  Try again
                </button>
              )}
            </div>
          )}
        </aside>
      </section>
    </div>
  );
}
