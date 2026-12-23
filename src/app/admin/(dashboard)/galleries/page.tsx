import { adminPageMetadata } from "@/lib/seo";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { deleteGalleryAction } from "./actions";
import { ConfirmDeleteForm } from "@/components/admin/ConfirmDeleteForm";
import { Card, EmptyState, PageHeader, PublishBadge } from "@/components/admin/ui";

export const metadata = adminPageMetadata("Galleries | KCMSC Admin", "Manage galleries.");

export default async function GalleriesPage() {
  const galleries = await prisma.gallery.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    include: { items: { select: { kind: true } } },
  });
  const count = (items: { kind: string }[], kind: string) => items.filter((entry) => entry.kind === kind).length;
  const create = <Link href="/admin/galleries/new" className="ad-btn is-primary">New gallery</Link>;

  return (
    <div className="ad-page">
      <PageHeader title="Galleries" description="Photo collections, banners and YouTube videos for the Gallery page." actions={create} />

      <Card flush>
        {galleries.length === 0 ? (
          <EmptyState action={create}>No galleries yet.</EmptyState>
        ) : (
          <ul className="ad-list">
            {galleries.map((item) => (
              <li key={item.id} className="ad-row">
                <div className="ad-row-main">
                  <p className="ad-row-title">{item.titleEn} <PublishBadge published={item.isPublished} /></p>
                  <p className="ad-row-meta">{count(item.items, "PHOTO")} photos · {count(item.items, "BANNER")} banners · {count(item.items, "VIDEO")} videos</p>
                </div>
                <div className="ad-actions">
                  <Link href={`/admin/galleries/${item.id}/edit`} className="ad-btn">Edit</Link>
                  <ConfirmDeleteForm action={deleteGalleryAction} id={item.id} message={`Delete the gallery "${item.titleEn}" and its items?`} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
