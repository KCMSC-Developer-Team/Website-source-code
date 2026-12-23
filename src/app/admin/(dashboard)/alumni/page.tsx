import { adminPageMetadata } from "@/lib/seo";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { deleteAlumniAction } from "./actions";
import { ConfirmDeleteForm } from "@/components/admin/ConfirmDeleteForm";
import { Badge, Card, EmptyState, PageHeader, PublishBadge } from "@/components/admin/ui";

export const metadata = adminPageMetadata("Alumni Messages | KCMSC Admin", "Manage alumni messages.");

export default async function AlumniAdminPage() {
  const alumni = await prisma.alumniMessage.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }] });
  const create = <Link href="/admin/alumni/new" className="ad-btn is-primary">New message</Link>;

  return (
    <div className="ad-page">
      <PageHeader title="Alumni messages" description="Stories from former students." actions={create} />

      <Card flush>
        {alumni.length === 0 ? (
          <EmptyState action={create}>No alumni messages yet.</EmptyState>
        ) : (
          <ul className="ad-list">
            {alumni.map((item) => (
              <li key={item.id} className="ad-row">
                <div className="ad-row-main">
                  <p className="ad-row-title">{item.nameEn} <PublishBadge published={item.isPublished} />{item.isFeatured ? <Badge tone="blue">Featured</Badge> : null}</p>
                  <p className="ad-row-meta">{item.hscBatch ? `HSC ${item.hscBatch}` : item.sscBatch ? `SSC ${item.sscBatch}` : "Batch not set"}</p>
                </div>
                <div className="ad-actions">
                  <Link href={`/admin/alumni/${item.id}/edit`} className="ad-btn">Edit</Link>
                  <ConfirmDeleteForm action={deleteAlumniAction} id={item.id} message={`Delete the alumni message "${item.nameEn}"?`} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
