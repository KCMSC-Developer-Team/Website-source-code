import { adminPageMetadata } from "@/lib/seo";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { NoticeForm } from "../../NoticeForm";
import { updateNoticeAction } from "../../actions";
import { PageHeader } from "@/components/admin/ui";

export const metadata = adminPageMetadata("Edit Notice | KCMSC Admin", "Edit a notice.");

export default async function EditNoticePage({ params }: { params: Promise<{ id: string }> }) {
  const notice = await prisma.notice.findUnique({ where: { id: (await params).id } });
  if (!notice) notFound();

  const boundAction = updateNoticeAction.bind(null, notice.id);
  return (
    <div className="ad-page is-narrow">
      <PageHeader title="Edit notice" back={{ href: "/admin/notices", label: "All notices" }} />
      <NoticeForm action={boundAction} defaults={notice} />
    </div>
  );
}
