import { adminPageMetadata } from "@/lib/seo";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { deleteEventAction } from "./actions";
import { ConfirmDeleteForm } from "@/components/admin/ConfirmDeleteForm";
import { Badge, Card, EmptyState, PageHeader, PublishBadge } from "@/components/admin/ui";
export const metadata = adminPageMetadata("Events | KCMSC Admin", "Manage KCMSC events.");

export default async function EventsPage() {
  const events = await prisma.event.findMany({ orderBy: { startAt: "desc" } });
  const create = <Link href="/admin/events/new" className="ad-btn is-primary">New event</Link>;

  return (
    <div className="ad-page">
      <PageHeader title="Events" description="School events shown on the Student Life page." actions={create} />

      <Card flush>
        {events.length === 0 ? (
          <EmptyState action={create}>No events yet.</EmptyState>
        ) : (
          <ul className="ad-list">
            {events.map((item) => (
              <li key={item.id} className="ad-row">
                <div className="ad-row-main">
                  <p className="ad-row-title">{item.titleEn} <PublishBadge published={item.isPublished} />{item.isFeatured ? <Badge tone="amber">Featured</Badge> : null}</p>
                  <p className="ad-row-meta">{item.startAt.toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}{item.venueEn ? ` · ${item.venueEn}` : ""}</p>
                </div>
                <div className="ad-actions">
                  <Link href={`/admin/events/${item.id}/edit`} className="ad-btn">Edit</Link>
                  <ConfirmDeleteForm action={deleteEventAction} id={item.id} message={`Delete the event "${item.titleEn}"?`} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
