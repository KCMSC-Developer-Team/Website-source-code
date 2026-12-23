import { adminPageMetadata } from "@/lib/seo";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/session";
import { decideApplication, deleteBlogApplication } from "./actions";
import { ConfirmDeleteForm } from "@/components/admin/ConfirmDeleteForm";

import { Badge, PageHeader } from "@/components/admin/ui";

export const metadata = adminPageMetadata("Blogger Applications | KCMSC Admin", "Review blogger applications.");

export const dynamic="force-dynamic";
export default async function BlogApplicationsPage({
  searchParams
}: {
  searchParams: Promise<{ invitation?: string; error?: string; deleted?: string }>;
}) {
  await requireAdmin();
  const apps = await prisma.blogApplication.findMany({
    orderBy: { createdAt: "desc" },
    take: 100
  });
  const { invitation } = await searchParams;
  const params = await searchParams;
  const inviteUrl = invitation
    ? `/admin/accept-invite?token=${encodeURIComponent(invitation)}`
    : null;

  return (
    <div className="ad-page">
      <PageHeader title="Writer applications" description="Check identity and school details before approving. Guardian details are confidential." />
      {params.error ? <p role="alert" className="ad-alert is-error">{params.error === "not-found" ? "That application was already deleted or could not be found." : "Invalid application ID."}</p> : null}
      {params.deleted ? <p role="status" className="ad-alert">Application deleted.</p> : null}

      {inviteUrl ? (
        <div className="ad-alert">
          <p className="text-sm font-semibold text-green-900">
            Application approved. Send this one-time setup link to the applicant
            through a verified channel.
          </p>
          <a
            href={inviteUrl}
            className="mt-2 block break-all text-sm text-green-800 underline"
          >
            {inviteUrl}
          </a>
          <p className="mt-2 text-xs text-green-800">
            The link expires in 72 hours and can only be used once. Do not share it
            publicly.
          </p>
        </div>
      ) : null}

      <div className="grid gap-3">
        {apps.length ? (
          apps.map((application) => (
            <article
              key={application.id}
              className="ad-card ad-card-body"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="ad-row-title">{application.fullName}</h2>
                  <p className="mt-1 text-sm text-ink-muted">
                    {application.type} · School ID: {application.schoolId} ·{" "}
                    {application.email}
                  </p>
                  <p className="mt-1 text-xs text-ink-muted">
                    Submitted {application.createdAt.toLocaleString()}
                  </p>
                </div>
                <Badge tone={application.status === "PENDING" ? "amber" : application.status === "APPROVED" ? "green" : "red"}>
                  {application.status.toLowerCase()}
                </Badge>
              </div>

              <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                {Object.entries({
                  Phone: application.phone,
                  Class: application.className,
                  Section: application.section,
                  Roll: application.rollNumber,
                  Subject: application.subject,
                  Guardian: application.guardianName,
                  "Guardian relationship": application.guardianRelationship,
                  "Guardian phone": application.guardianPhone,
                  "Form teacher": application.formTeacher
                })
                  .filter(([, value]) => value)
                  .map(([label, value]) => (
                    <div key={label}>
                      <dt className="text-xs text-ink-muted">{label}</dt>
                      <dd className="mt-1">{value}</dd>
                    </div>
                  ))}
              </dl>

              {application.status === "PENDING" ? (
                <form
                  action={decideApplication}
                  className="mt-5 flex flex-wrap items-center gap-2 border-t border-[#eceee7] pt-4"
                >
                  <input type="hidden" name="id" value={application.id} />
                  <input
                    name="note"
                    placeholder="Optional review note"
                    className="min-w-48 flex-1 rounded-lg border border-[#d8ddd4] px-3 py-2 text-sm"
                  />
                  <button
                    name="decision"
                    value="approve"
                    type="submit"
                  >
                    Approve &amp; send setup link
                  </button>
                  <button
                    name="decision"
                    value="reject"
                    type="submit"
                    className="is-danger"
                  >
                    Reject
                  </button>
                </form>
              ) : application.status === "APPROVED" ? (
                <form action={decideApplication} className="mt-5 border-t border-[#eceee7] pt-4">
                  <input type="hidden" name="id" value={application.id} />
                  <button
                    name="decision"
                    value="reset"
                    type="submit"
                    className="is-secondary"
                  >
                    Issue password setup link
                  </button>
                </form>
              ) : null}
              <div className="mt-3 flex justify-end"><ConfirmDeleteForm action={deleteBlogApplication} id={application.id} message={`Delete the application for ${application.fullName}? This does not delete a blogger account or articles.`} label="Delete application" /></div>
            </article>
          ))
        ) : (
          <div className="ad-card ad-empty">
            No applications have been submitted.
          </div>
        )}
      </div>
    </div>
  );
}
