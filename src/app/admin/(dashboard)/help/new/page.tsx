import { adminPageMetadata } from "@/lib/seo";
import { HelpArticleForm } from "../HelpArticleForm";
import { createHelpArticleAction } from "../actions";
import { PageHeader } from "@/components/admin/ui";

export const metadata = adminPageMetadata("New Help Article | KCMSC Admin", "Create a help article.");

export default function NewHelpArticlePage() {
  return (
    <div className="ad-page is-narrow">
      <PageHeader title="New help article" back={{ href: "/admin/help", label: "All help articles" }} description="Write the answer in both languages." />
      <HelpArticleForm action={createHelpArticleAction} />
    </div>
  );
}
