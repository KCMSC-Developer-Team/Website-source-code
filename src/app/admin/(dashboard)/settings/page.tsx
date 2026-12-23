import { adminPageMetadata } from "@/lib/seo";
import { requireAdmin } from "@/lib/session";
import { changeOwnAdminPasswordAction } from "../administrators/actions";

const ERRORS: Record<string, string> = {
  wrong_current_password: "Your current password is incorrect.",
  weak_password: "Use 12+ characters with uppercase, lowercase, a number, and a symbol. Avoid common passwords.",
  password_mismatch: "The new passwords do not match.",
  not_found: "Your account could not be found."
};

import { Alert, Card, PageHeader } from "@/components/admin/ui";

export const metadata = adminPageMetadata("My Account | KCMSC Admin", "Manage the signed-in administrator account.");

export default async function AdminSettingsPage({ searchParams }: { searchParams: Promise<{ error?: string; changed?: string }> }) {
  const admin = await requireAdmin();
  const errorCode = (await searchParams).error;
  const error = errorCode ? ERRORS[errorCode] : null;
  const { changed } = await searchParams;

  return (
    <div className="ad-page is-narrow">
      <PageHeader title="My account" description={`Signed in as ${admin.name} (${admin.email}).`} />
      {error ? <Alert error>{error}</Alert> : null}
      {changed ? <Alert>Password changed successfully.</Alert> : null}

      <Card title="Change password" description="At least 12 characters with uppercase, lowercase, a number and a symbol.">
        <form action={changeOwnAdminPasswordAction} className="ad-fields">
          <label className="ad-field is-wide">Current password<input name="currentPassword" type="password" required autoComplete="current-password" /></label>
          <label className="ad-field">New password<input name="password" type="password" required minLength={12} autoComplete="new-password" /></label>
          <label className="ad-field">Confirm new password<input name="confirmPassword" type="password" required minLength={12} autoComplete="new-password" /></label>
          <div className="is-wide"><button type="submit">Change password</button></div>
        </form>
      </Card>
    </div>
  );
}
