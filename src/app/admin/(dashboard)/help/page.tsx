import { adminPageMetadata } from "@/lib/seo";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { deleteHelpArticleAction } from "./actions";
import { ConfirmDeleteForm } from "@/components/admin/ConfirmDeleteForm";
import { Badge, Card, EmptyState, PageHeader, PublishBadge } from "@/components/admin/ui";

export const metadata = adminPageMetadata("Help Center | KCMSC Admin", "Manage help articles.");

export default async function HelpArticlesPage() {
  const articles = await prisma.helpArticle.findMany({ orderBy: [{ sortOrder: "asc" }, { updatedAt: "desc" }] });
  const published = articles.filter((item) => item.isPublished).length;
  const create = <Link href="/admin/help/new" className="ad-btn is-primary">New article</Link>;

  return (
    <div className="ad-page">
      <PageHeader title="Help center" description="Frequently asked questions, in English and Bangla." actions={create} />

      <Card flush>
        {articles.length === 0 ? (
          <EmptyState action={create}>No help articles yet.</EmptyState>
        ) : (
          <ul className="ad-list">
            {articles.map((item) => (
              <li key={item.id} className="ad-row">
                <div className="ad-row-main">
                  <p className="ad-row-title">{item.questionEn} <PublishBadge published={item.isPublished} />{item.isFeatured ? <Badge tone="blue">Featured</Badge> : null}</p>
                  <p className="ad-row-meta">{item.categoryEn} · /{item.slug}</p>
                </div>
                <div className="ad-actions">
                  <Link href={`/admin/help/${item.id}/edit`} className="ad-btn">Edit</Link>
                  <ConfirmDeleteForm action={deleteHelpArticleAction} id={item.id} message={`Delete the help article "${item.questionEn}"?`} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
      <p className="ad-hint">{published} of {articles.length} published · <Link href="/en/help" target="_blank">View the public page</Link></p>
    </div>
  );
}
