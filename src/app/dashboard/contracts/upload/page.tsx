"use client";

import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { useRouter } from "next/navigation";
import { Upload, Loader2, CheckCircle, AlertCircle } from "lucide-react";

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
      setProgress("Uploading document...");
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
      setProgress("Extracting contract terms...");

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
      setProgress("Contract analyzed successfully!");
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

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Upload Contract</h1>
        <p className="text-gray-600 mt-1">
          Upload a PDF or DOCX file. ContractIQ extracts key terms, dates, clauses, and obligations.
        </p>
      </div>

      <div className="max-w-2xl">
        <div
          {...getRootProps()}
          className={`
            border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-colors
            ${isDragActive ? "border-blue-400 bg-blue-50" : "border-gray-300 hover:border-gray-400 bg-white"}
            ${(status === "uploading" || status === "extracting") ? "pointer-events-none opacity-60" : ""}
          `}
        >
          <input {...getInputProps()} />
          <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          {isDragActive ? (
            <p className="text-lg text-blue-600 font-medium">Drop your contract here...</p>
          ) : (
            <>
              <p className="text-lg text-gray-700 font-medium">
                Drag & drop your contract here
              </p>
              <p className="text-sm text-gray-500 mt-2">
                or click to browse. Supports PDF and DOCX (max 20MB)
              </p>
            </>
          )}
        </div>

        {status !== "idle" && (
          <div className="mt-6 bg-white border rounded-xl p-6">
            <div className="flex items-center gap-3">
              {(status === "uploading" || status === "extracting") && (
                <Loader2 className="h-5 w-5 text-blue-600 animate-spin" />
              )}
              {status === "complete" && (
                <CheckCircle className="h-5 w-5 text-green-600" />
              )}
              {status === "error" && (
                <AlertCircle className="h-5 w-5 text-red-600" />
              )}
              <div>
                <p className="font-medium text-gray-900">{progress || error}</p>
                {status === "extracting" && (
                  <p className="text-sm text-gray-500 mt-1">
                    This usually takes 10-30 seconds depending on contract length.
                  </p>
                )}
              </div>
            </div>

            {status === "complete" && contractId && (
              <div className="mt-4 flex gap-3">
                <button
                  onClick={() => router.push(`/dashboard/contracts/${contractId}`)}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700"
                >
                  View Contract Details
                </button>
                <button
                  onClick={() => {
                    setStatus("idle");
                    setContractId(null);
                  }}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Upload Another
                </button>
              </div>
            )}

            {status === "error" && (
              <button
                onClick={() => {
                  setStatus("idle");
                  setError("");
                }}
                className="mt-4 px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Try Again
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
