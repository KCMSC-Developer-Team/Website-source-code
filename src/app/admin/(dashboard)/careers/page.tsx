import { adminPageMetadata } from "@/lib/seo";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { deleteCareerAction } from "./actions";
import { ConfirmDeleteForm } from "@/components/admin/ConfirmDeleteForm";
import { Card, EmptyState, PageHeader, PublishBadge } from "@/components/admin/ui";

function formatDate(date: Date | null) {
  if (!date) return "—";
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export const metadata = adminPageMetadata("Careers | KCMSC Admin", "Manage career vacancies.");

export default async function CareersListPage() {
  const careers = await prisma.career.findMany({ orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }] });
  const create = <Link href="/admin/careers/new" className="ad-btn is-primary">New vacancy</Link>;

  return (
    <div className="ad-page">
      <PageHeader title="Careers" description="Job vacancies shown on the public Careers page." actions={create} />

      <Card flush>
        {careers.length === 0 ? (
          <EmptyState action={create}>No vacancies yet.</EmptyState>
        ) : (
          <ul className="ad-list">
            {careers.map((item) => (
              <li key={item.id} className="ad-row">
                {item.imageData ? (
                  <img src={item.imageData} alt="" className="ad-thumb" />
                ) : (
                  <span className="ad-thumb">No image</span>
                )}
                <div className="ad-row-main">
                  <p className="ad-row-title">{item.titleEn} <PublishBadge published={item.isPublished} /></p>
                  <p className="ad-row-meta">Published {formatDate(item.publishedAt ?? item.createdAt)} · Deadline {item.deadline ? formatDate(item.deadline) : "until further notice"}{item.applyUrl ? " · Apply link set" : " · No apply link"}</p>
                </div>
                <div className="ad-actions">
                  <Link href={`/admin/careers/${item.id}/edit`} className="ad-btn">Edit</Link>
                  <ConfirmDeleteForm action={deleteCareerAction} id={item.id} message={`Delete the vacancy "${item.titleEn}"?`} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
