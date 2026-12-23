import { adminPageMetadata } from "@/lib/seo";

import Link from "next/link";
import { prisma } from "@/lib/db";
import { deleteNoticeAction, sendNoticeEmailAction } from "./actions";
import { ConfirmDeleteForm } from "@/components/admin/ConfirmDeleteForm";
import { Alert, Badge, Card, EmptyState, PageHeader, PublishBadge } from "@/components/admin/ui";

export const metadata = adminPageMetadata("Notices | KCMSC Admin", "Manage notices and latest news.");

export const dynamic = "force-dynamic";

const EMAIL_MESSAGES: Record<string, { text: string; isError?: boolean }> = {
  sent: { text: "The notice email was sent to the Website Subscribers segment." },
  already_sent: { text: "This notice was already sent; no duplicate email was created." },
  failed: {
    text: "The notice was saved, but Resend could not send the email. Check the Resend settings and retry.",
    isError: true,
  },
  unpublished: { text: "Only published notices can be emailed.", isError: true },
};

export default async function NoticesListPage({
  searchParams,
}: {
  searchParams: Promise<{ email?: string }>;
}) {
  const { email } = await searchParams;
  const notices = await prisma.notice.findMany({ orderBy: { createdAt: "desc" } });
  const emailMessage = email ? EMAIL_MESSAGES[email] : undefined;
  const create = <Link href="/admin/notices/new" className="ad-btn is-primary">New notice</Link>;

  return (
    <div className="ad-page">
      <PageHeader title="Notices & news" description="Announcements shown on the homepage and the latest news page." actions={create} />

      {emailMessage ? <Alert error={emailMessage.isError}>{emailMessage.text}</Alert> : null}

      <Card flush>
        {notices.length === 0 ? (
          <EmptyState action={create}>No news or notices yet.</EmptyState>
        ) : (
          <ul className="ad-list">
            {notices.map((item) => (
              <li key={item.id} className="ad-row">
                <div className="ad-row-main">
                  <p className="ad-row-title">{item.titleEn} <PublishBadge published={item.isPublished} /></p>
                  <p className="ad-row-meta">{item.imageUrls?.length ?? 0} image{(item.imageUrls?.length ?? 0) === 1 ? "" : "s"}</p>
                </div>
                <div className="ad-actions">
                  {item.isPublished ? (
                    <form action={sendNoticeEmailAction}>
                      <input type="hidden" name="id" value={item.id} />
                      <button type="submit" className="is-secondary">Send email</button>
                    </form>
                  ) : null}
                  <Link href={`/admin/notices/${item.id}/edit`} className="ad-btn">Edit</Link>
                  <ConfirmDeleteForm action={deleteNoticeAction} id={item.id} message={`Delete the notice "${item.titleEn}"?`} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
