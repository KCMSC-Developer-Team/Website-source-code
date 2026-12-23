import { adminPageMetadata } from "@/lib/seo";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/session";
import { ConfirmDeleteForm } from "@/components/admin/ConfirmDeleteForm";
import { deleteBlogArticle, updateBlogArticle } from "./actions";

import { PageHeader } from "@/components/admin/ui";

export const metadata = adminPageMetadata("Blog Articles | KCMSC Admin", "Manage KCMSC blog articles.");

export const dynamic = "force-dynamic";

export default async function BlogArticlesPage({ searchParams }: { searchParams: Promise<{ q?: string; status?: string; edit?: string; error?: string; updated?: string; deleted?: string }> }) {
  await requireAdmin();
  const p = await searchParams;
  const q = (p.q || "").trim();
  const status = ["DRAFT", "PUBLISHED", "HIDDEN"].includes(p.status || "") ? p.status as "DRAFT" | "PUBLISHED" | "HIDDEN" : undefined;
  const articles = await prisma.blogArticle.findMany({ where: { AND: [q ? { OR: [{ title: { contains: q, mode: "insensitive" } }, { slug: { contains: q, mode: "insensitive" } }, { author: { displayName: { contains: q, mode: "insensitive" } } }] } : {}, status ? { status } : {}] }, orderBy: { updatedAt: "desc" }, take: 100, include: { author: { select: { displayName: true } } } });
  const editing = articles.find((article) => article.id === p.edit);
  return <div className="ad-page"><PageHeader title="Blog articles" description="Review writer submissions and published articles." />
    {p.error ? <p role="alert" className="ad-alert is-error">{p.error === "not-found" ? "That article no longer exists." : p.error === "conflict" ? "The slug is already in use." : p.error === "delete-failed" ? "The article could not be deleted because a related record still depends on it." : "Check the article fields and try again."}</p> : null}{p.updated || p.deleted ? <p role="status" className="ad-alert">{p.updated ? "Article updated." : "Article deleted."}</p> : null}
    <form method="get" className="ad-toolbar"><input aria-label="Search articles" name="q" defaultValue={q} placeholder="Search title, slug or author" className="is-grow"/><select name="status" defaultValue={status || ""} className="rounded-lg border border-[#d8ddd4] bg-white px-3 py-2 text-sm"><option value="">All statuses</option><option value="DRAFT">Draft</option><option value="PUBLISHED">Published</option><option value="HIDDEN">Hidden</option></select><button type="submit">Filter</button></form>
    <div className="grid gap-3">{articles.map((article) => <article key={article.id} className="ad-card ad-card-body"><div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="ad-row-title">{article.title}</h2><p className="mt-1 text-sm text-ink-muted">By {article.author.displayName} · {article.status} · Updated {article.updatedAt.toLocaleString()}</p><p className="mt-1 text-xs text-ink-muted">Created {article.createdAt.toLocaleString()}{article.publishedAt ? ` · Published ${article.publishedAt.toLocaleString()}` : ""}</p></div><a href={`/admin/blog/articles?${new URLSearchParams({ q, ...(status ? { status } : {}), edit: article.id })}`} className="ad-btn">{editing?.id === article.id ? "Editing" : "Edit / review"}</a></div>
      {editing?.id === article.id ? <form action={updateBlogArticle} className="mt-5 grid gap-3 border-t border-[#eceee7] pt-5"><input type="hidden" name="id" value={article.id}/><label className="text-xs text-ink-muted">Title<input name="title" required maxLength={180} defaultValue={article.title} className="mt-1 block w-full rounded-lg border border-[#d8ddd4] px-3 py-2 text-sm text-[#242824]"/></label><label className="text-xs text-ink-muted">Slug<input name="slug" required defaultValue={article.slug} pattern="[a-z0-9]+(?:-[a-z0-9]+)*" className="mt-1 block w-full rounded-lg border border-[#d8ddd4] px-3 py-2 text-sm text-[#242824]"/></label><label className="text-xs text-ink-muted">Excerpt<textarea name="excerpt" maxLength={2000} defaultValue={article.excerpt || ""} rows={2} className="mt-1 block w-full rounded-lg border border-[#d8ddd4] px-3 py-2 text-sm text-[#242824]"/></label><label className="text-xs text-ink-muted">Content<textarea name="content" required defaultValue={article.content} rows={12} className="mt-1 block w-full rounded-lg border border-[#d8ddd4] px-3 py-2 text-sm text-[#242824]"/></label><label className="text-xs text-ink-muted">Publication status<select name="status" defaultValue={article.status} className="mt-1 block rounded-lg border border-[#d8ddd4] px-3 py-2 text-sm"><option value="DRAFT">Draft</option><option value="PUBLISHED">Published</option><option value="HIDDEN">Hidden</option></select></label><button type="submit" className="w-fit">Save article</button></form> : null}
      <div className="mt-3 flex justify-end"><ConfirmDeleteForm action={deleteBlogArticle} id={article.id} message={`Delete “${article.title}”? This removes the article from the site and preserves the blogger account and application history.`} label="Delete article"/></div>
    </article>)}{articles.length === 0 ? <div className="ad-card ad-empty">No articles match these filters.</div> : null}</div>
  </div>;
}
