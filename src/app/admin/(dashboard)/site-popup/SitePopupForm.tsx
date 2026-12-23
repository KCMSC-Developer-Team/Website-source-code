import { Card } from "@/components/admin/ui";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { SitePopupImageField } from "./SitePopupImageField";

type SitePopupDefaults = {
  isActive: boolean;
  imageUrl: string | null;
  ctaLabelEn: string | null;
  ctaLabelBn: string | null;
  ctaUrl: string | null;
};

export function SitePopupForm({
  action,
  defaults,
}: {
  action: (formData: FormData) => void;
  defaults: SitePopupDefaults;
}) {
  return (
    <form action={action} className="ad-form">
      <Card title="Poster" description="The pop-up does not reappear while visitors move between pages.">
        <SitePopupImageField defaultUrl={defaults.imageUrl} />
      </Card>

      <Card title="Button (optional)" description="Leave all fields empty for a poster with no button.">
        <div className="ad-fields">
          <label className="ad-field">Button label (English)<input name="ctaLabelEn" maxLength={60} defaultValue={defaults.ctaLabelEn ?? ""} /></label>
          <label className="ad-field">Button label (বাংলা)<input name="ctaLabelBn" maxLength={60} defaultValue={defaults.ctaLabelBn ?? ""} className="font-bangla" /></label>
          <label className="ad-field is-wide">
            Button link
            <input name="ctaUrl" placeholder="/  or  /admissions  or  https://example.com" defaultValue={defaults.ctaUrl ?? ""} />
            <span className="ad-hint">
              Use <code>/</code> for the home page, a site path such as <code>/admissions</code> (the visitor&apos;s language is added automatically), or a full <code>https://</code> link.
            </span>
          </label>
        </div>
      </Card>

      <Card title="Visibility" description="A poster image is required before the pop-up can be turned on.">
        <label className="ad-check">
          <input type="checkbox" name="isActive" defaultChecked={defaults.isActive} /> Show this pop-up on the public site
        </label>
      </Card>

      <div className="ad-form-actions">
        <SubmitButton label="Save pop-up" pendingLabel="Saving…" />
      </div>
    </form>
  );
}
