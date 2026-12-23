import { adminPageMetadata } from "@/lib/seo";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { deleteDownloadAction } from "./actions";
import { ConfirmDeleteForm } from "@/components/admin/ConfirmDeleteForm";
import { Card, EmptyState, PageHeader, PublishBadge } from "@/components/admin/ui";

export const metadata = adminPageMetadata("Downloads | KCMSC Admin", "Manage downloadable school resources.");
export const dynamic = "force-dynamic";

function formatSize(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default async function DownloadsAdminPage() {
  const downloads = await prisma.download.findMany({ orderBy: { createdAt: "desc" } });
  const create = <Link href="/admin/downloads/new" className="ad-btn is-primary">Add download</Link>;

  return (
    <div className="ad-page">
      <PageHeader title="Downloads" description="Files visitors can download from the website." actions={create} />

      <Card flush>
        {downloads.length === 0 ? (
          <EmptyState action={create}>No downloads yet.</EmptyState>
        ) : (
          <ul className="ad-list">
            {downloads.map((item) => (
              <li key={item.id} className="ad-row">
                <div className="ad-row-main">
                  <p className="ad-row-title">{item.titleEn} <PublishBadge published={item.isPublished} /></p>
                  <p className="ad-row-meta">{item.originalName} · {formatSize(item.sizeBytes)}</p>
                </div>
                <div className="ad-actions">
                  <Link href={`/admin/downloads/${item.id}/edit`} className="ad-btn">Edit</Link>
                  <ConfirmDeleteForm action={deleteDownloadAction} id={item.id} message={`Delete "${item.titleEn}" and its uploaded file?`} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
