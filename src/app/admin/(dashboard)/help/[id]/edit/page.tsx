import { adminPageMetadata } from "@/lib/seo";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { HelpArticleForm } from "../../HelpArticleForm";
import { updateHelpArticleAction } from "../../actions";
import { PageHeader } from "@/components/admin/ui";

export const metadata = adminPageMetadata("Edit Help Article | KCMSC Admin", "Edit a help article.");

export default async function EditHelpArticlePage({ params }: { params: Promise<{ id: string }> }) {
  const article = await prisma.helpArticle.findUnique({ where: { id: (await params).id } });
  if (!article) notFound();
  return (
    <div className="ad-page is-narrow">
      <PageHeader title="Edit help article" back={{ href: "/admin/help", label: "All help articles" }} />
      <HelpArticleForm action={updateHelpArticleAction.bind(null, article.id)} defaults={article} />
    </div>
  );
}
