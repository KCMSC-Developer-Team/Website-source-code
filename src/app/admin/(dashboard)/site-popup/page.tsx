import { adminPageMetadata } from "@/lib/seo";
import { requireAdmin } from "@/lib/session";
import { prisma } from "@/lib/db";
import { SITE_POPUP_ID } from "@/lib/site-popup";
import { saveSitePopupAction } from "./actions";
import { SitePopupForm } from "./SitePopupForm";

import { Alert, Badge, PageHeader } from "@/components/admin/ui";

export const metadata = adminPageMetadata("Site Pop-up | KCMSC Admin", "Manage the public site pop-up.");

export const dynamic = "force-dynamic";

const ERRORS: Record<string, string> = {
  missing_image: "Upload a poster image before turning the pop-up on.",
  invalid_image: "The image address is not valid. Upload the poster again.",
  invalid_cta_url: "Enter a site path such as / or /admissions, or a full https:// link.",
  cta_url_required: "Add a button link, or clear the button label.",
  cta_label_required: "Add a button label in English or Bangla, or clear the button link.",
};

export default async function SitePopupPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; saved?: string }>;
}) {
  await requireAdmin();
  const { error, saved } = await searchParams;
  const errorMessage = error ? ERRORS[error] ?? "Unable to save the pop-up." : null;

  const popup = await prisma.sitePopup.findUnique({ where: { id: SITE_POPUP_ID } });

  return (
    <div className="ad-page is-narrow">
      <PageHeader
        title="Site pop-up"
        description="A poster with an optional button, shown when a visitor first loads the public site."
        actions={<Badge tone={popup?.isActive ? "green" : undefined}>{popup?.isActive ? "Currently live" : "Currently off"}</Badge>}
      />
      {errorMessage ? <Alert error>{errorMessage}</Alert> : null}
      {saved ? <Alert>Pop-up saved. Visitors will see the change on their next full page load.</Alert> : null}

      <SitePopupForm
        action={saveSitePopupAction}
        defaults={{
          isActive: popup?.isActive ?? false,
          imageUrl: popup?.imageUrl ?? null,
          ctaLabelEn: popup?.ctaLabelEn ?? null,
          ctaLabelBn: popup?.ctaLabelBn ?? null,
          ctaUrl: popup?.ctaUrl ?? null,
        }}
      />
    </div>
  );
}
