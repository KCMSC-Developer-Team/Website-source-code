import { adminPageMetadata } from "@/lib/seo";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { deleteDownloadAction } from "./actions";
import { ConfirmDeleteForm } from "@/components/admin/ConfirmDeleteForm";

export const metadata = adminPageMetadata("Downloads | KCMSC Admin", "Manage downloadable school resources.");
export const dynamic = "force-dynamic";

function formatSize(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default async function DownloadsAdminPage() {
  const downloads = await prisma.download.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl text-ink">Downloads</h1>
          <p className="mt-1 text-sm text-ink-muted">Upload and manage files available to visitors.</p>
        </div>
        <Link href="/admin/downloads/new" className="rounded-full bg-primary px-5 py-2 text-sm font-medium text-white hover:bg-primary-dark">
          Add download
        </Link>
      </div>

      {downloads.length === 0 ? (
        <p className="mt-8 rounded-lg border border-dashed border-border p-8 text-center text-ink-muted">
          No downloads yet. Upload the first resource.
        </p>
      ) : (
        <ul className="mt-6 divide-y divide-border rounded-lg border border-border bg-white">
          {downloads.map((item) => (
            <li key={item.id} className="flex flex-wrap items-center justify-between gap-4 p-4">
              <div className="min-w-0">
                <p className="truncate font-medium text-ink">{item.titleEn}</p>
                <p className="mt-1 text-xs text-ink-muted">
                  {item.originalName} · {formatSize(item.sizeBytes)} · {item.isPublished ? "Published" : "Draft"}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-4">
                <Link href={`/admin/downloads/${item.id}/edit`} className="text-sm text-primary hover:underline">Edit</Link>
                <ConfirmDeleteForm action={deleteDownloadAction} id={item.id} message={`Delete "${item.titleEn}" and its uploaded file?`} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
