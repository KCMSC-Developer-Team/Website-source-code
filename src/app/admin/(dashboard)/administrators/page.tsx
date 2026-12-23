import { adminPageMetadata } from "@/lib/seo";
import { requireAdmin } from "@/lib/session";
import { deleteOwnAdminAccountAction, createAdminAction, getAdministratorsData } from "./actions";
import { ConfirmDeleteForm } from "@/components/admin/ConfirmDeleteForm";

const ERRORS: Record<string, string> = {
  invalid_email: "Enter a valid email address.", already_exists: "An administrator account already exists with that email.", invitation_email_failed: "The invitation could not be emailed. Check the Resend configuration and try again.",
  not_found: "The requested account was not found.", last_admin: "The last administrator account cannot be deleted."
};

import { Alert, Badge, Card, EmptyState, PageHeader } from "@/components/admin/ui";

export const metadata = adminPageMetadata("Administrators | KCMSC Admin", "Manage KCMSC administrator accounts.");

export default async function AdministratorsPage({ searchParams }: { searchParams: Promise<{ error?: string; invited?: string; reset?: string }> }) {
  await requireAdmin();
  const { currentAdmin, admins, auditLogs } = await getAdministratorsData();
  const errorCode = (await searchParams).error;
  const error = errorCode ? ERRORS[errorCode] : null;
  const { invited, reset } = await searchParams;

  return (
    <div className="ad-page is-narrow">
      <PageHeader title="Administrators" description="Invite people by email. They receive a secure, single-use setup link." />
      {error ? <Alert error>{error}</Alert> : null}
      {invited ? <Alert>Invitation sent. The administrator will receive an email with a secure account setup link.</Alert> : null}
      {reset ? <Alert>Password reset successfully. Give the new temporary password to the administrator.</Alert> : null}

      <Card title="Invite an administrator" description="They choose their own name and password from the link.">
        <form action={createAdminAction} className="ad-toolbar">
          <label className="ad-field is-grow">
            Email address
            <input name="email" type="email" required autoComplete="email" placeholder="name@gmail.com or name@kcmsc.edu.bd" />
          </label>
          <button type="submit">Send invitation</button>
        </form>
      </Card>

      <Card title="Active accounts" flush>
        <ul className="ad-list">
          {admins.map((admin) => (
            <li key={admin.id} className="ad-row">
              <div className="ad-row-main">
                <p className="ad-row-title">{admin.name} {admin.id === currentAdmin?.id ? <Badge tone="green">You</Badge> : null}</p>
                <p className="ad-row-meta">{admin.email} · Created {admin.createdAt.toLocaleDateString("en-GB", { dateStyle: "medium" })}</p>
              </div>
              {admin.id === currentAdmin?.id ? (
                <ConfirmDeleteForm action={deleteOwnAdminAccountAction} id={admin.id} fieldName="userId" message="Delete your administrator account? You will be signed out and cannot recover it." label="Delete my account" />
              ) : null}
            </li>
          ))}
        </ul>
      </Card>

      <Card title="Change log" flush>
        {auditLogs.length === 0 ? (
          <EmptyState>No administrator changes have been recorded yet.</EmptyState>
        ) : (
          <ul className="ad-list">
            {auditLogs.map((entry) => (
              <li key={entry.id} className="ad-row">
                <div className="ad-row-main">
                  <p className="ad-row-title">{entry.action.replaceAll("_", " ").toLowerCase()}</p>
                  <p className="ad-row-meta">{entry.actorLabel} · {entry.targetType}: {entry.targetId} · {entry.createdAt.toLocaleString("en-GB", { timeZone: "Asia/Dhaka" })}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
