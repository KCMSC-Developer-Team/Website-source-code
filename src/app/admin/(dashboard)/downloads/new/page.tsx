import { adminPageMetadata } from "@/lib/seo";
import { DownloadForm } from "../DownloadForm";
import { createDownloadAction } from "../actions";

export const metadata = adminPageMetadata("Add Download | KCMSC Admin", "Upload a downloadable school resource.");

export default function NewDownloadPage() {
  return (
    <div>
      <h1 className="font-heading text-2xl text-ink">Add download</h1>
      <p className="mt-1 text-sm text-ink-muted">Add bilingual details, upload a file and choose whether to publish it.</p>
      <div className="mt-6">
        <DownloadForm action={createDownloadAction} />
      </div>
    </div>
  );
}
