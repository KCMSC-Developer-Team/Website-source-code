import { adminPageMetadata } from "@/lib/seo";
import { NoticeForm } from "../NoticeForm";
import { createNoticeAction } from "../actions";
import { PageHeader } from "@/components/admin/ui";

export const metadata = adminPageMetadata("New Notice | KCMSC Admin", "Create a notice.");

export default function NewNoticePage() {
  return (
    <div className="ad-page is-narrow">
      <PageHeader title="New notice" back={{ href: "/admin/notices", label: "All notices" }} />
      <NoticeForm action={createNoticeAction} />
    </div>
  );
}
