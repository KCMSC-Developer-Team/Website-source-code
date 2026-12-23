import { adminPageMetadata } from "@/lib/seo";
import { DownloadForm } from "../DownloadForm";
import { createDownloadAction } from "../actions";
import { PageHeader } from "@/components/admin/ui";

export const metadata = adminPageMetadata("Add Download | KCMSC Admin", "Upload a downloadable school resource.");

export default function NewDownloadPage() {
  return (
    <div className="ad-page is-narrow">
      <PageHeader title="Add download" back={{ href: "/admin/downloads", label: "All downloads" }} description="Add details in both languages, upload a file, then publish when ready." />
      <DownloadForm action={createDownloadAction} />
    </div>
  );
}
