"use client";

import { useState } from "react";

type UploadedFile = {
  storedName: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
};

function formatSize(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function DownloadFileField({ initialFile }: { initialFile?: UploadedFile }) {
  const [uploaded, setUploaded] = useState<UploadedFile | undefined>(initialFile);
  const [status, setStatus] = useState("");
  const [uploading, setUploading] = useState(false);

  async function upload(file?: File) {
    if (!file) return;
    setUploading(true);
    setStatus("Uploading…");
    const body = new FormData();
    body.set("file", file);
    try {
      const response = await fetch("/api/admin/downloads/upload", { method: "POST", body });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Upload failed.");
      setUploaded({
        storedName: result.storedName,
        originalName: result.originalName,
        mimeType: result.mimeType,
        sizeBytes: result.sizeBytes,
      });
      setStatus("File uploaded. Save the download to publish the changes.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <section className="rounded-xl border border-border bg-white p-4">
      <div>
        <h2 className="text-sm font-semibold text-ink">Download file</h2>
        <p className="mt-1 text-xs leading-5 text-ink-muted">
          PDF, Word, Excel, PowerPoint, CSV, TXT or ZIP. Maximum file size: 25 MB.
        </p>
      </div>
      {uploaded ? (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#f3f6f2] px-3 py-2 text-sm">
          <span className="min-w-0 break-all font-medium text-ink">{uploaded.originalName}</span>
          <span className="shrink-0 text-xs text-ink-muted">{formatSize(uploaded.sizeBytes)}</span>
        </div>
      ) : (
        <p className="mt-3 text-sm text-ink-muted">No file uploaded yet.</p>
      )}
      <input type="hidden" name="storedName" value={uploaded?.storedName ?? ""} required />
      <input type="hidden" name="originalName" value={uploaded?.originalName ?? ""} />
      <input type="hidden" name="mimeType" value={uploaded?.mimeType ?? ""} />
      <input type="hidden" name="sizeBytes" value={uploaded?.sizeBytes ?? ""} />
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <label className="inline-flex cursor-pointer items-center rounded-full border border-border px-4 py-2 text-sm font-medium text-ink hover:bg-[#f7f8f5]">
          {uploaded ? "Replace file" : "Choose file"}
          <input
            type="file"
            accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.csv,.txt,.zip"
            className="sr-only"
            disabled={uploading}
            onChange={(event) => {
              const file = event.currentTarget.files?.[0];
              void upload(file);
              event.currentTarget.value = "";
            }}
          />
        </label>
        {uploading ? <span className="text-xs text-ink-muted">Uploading…</span> : null}
      </div>
      {status ? (
        <p role="status" className="mt-2 text-xs text-ink-muted">{status}</p>
      ) : null}
    </section>
  );
}
