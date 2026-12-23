import { Card } from "@/components/admin/ui";
import { SubmitButton } from "@/components/admin/SubmitButton";

type AlumniDefaults = {
  nameEn?: string;
  nameBn?: string;
  messageEn?: string;
  messageBn?: string;
  previewEn?: string | null;
  previewBn?: string | null;
  sscBatch?: string | null;
  hscBatch?: string | null;
  roleEn?: string | null;
  roleBn?: string | null;
  isFeatured?: boolean;
  isPublished?: boolean;
  sortOrder?: number;
};

export function AlumniForm({
  action,
  defaults = {},
}: {
  action: (formData: FormData) => void;
  defaults?: AlumniDefaults;
}) {
  const name = defaults.nameBn || defaults.nameEn || "";
  const body = defaults.messageBn || defaults.messageEn || "";
  const preview = defaults.previewBn || defaults.previewEn || "";
  const currentPosition = defaults.roleBn || defaults.roleEn || "";

  return (
    <form action={action} className="ad-form">
      <Card title="Person">
        <div className="ad-fields">
          <label className="ad-field is-wide">
            Name
            <input name="name" required defaultValue={name} />
          </label>
          <label className="ad-field">
            SSC batch
            <input name="sscBatch" defaultValue={defaults.sscBatch ?? ""} />
          </label>
          <label className="ad-field">
            HSC batch
            <input name="hscBatch" defaultValue={defaults.hscBatch ?? ""} />
          </label>
          <label className="ad-field is-wide">
            Current position
            <input name="currentPosition" defaultValue={currentPosition} />
          </label>
        </div>
      </Card>
      <Card title="Message">
        <div className="ad-fields">
          <label className="ad-field is-wide">
            Preview message
            <textarea name="preview" required rows={3} defaultValue={preview} />
            <span className="ad-hint">Short text visitors see before opening the full story.</span>
          </label>
          <label className="ad-field is-wide">
            Full message
            <textarea name="body" className="font-bangla" required rows={12} defaultValue={body} />
          </label>
        </div>
      </Card>
      <Card title="Publishing">
        <div className="ad-fields">
          <label className="ad-field">
            Display order
            <input name="sortOrder" type="number" min="0" defaultValue={defaults.sortOrder ?? 0} />
          </label>
          <label className="ad-check is-wide">
            <input type="checkbox" name="isPublished" defaultChecked={defaults.isPublished} /> Publish on the alumni page
          </label>
          <label className="ad-check is-wide">
            <input type="checkbox" name="isFeatured" defaultChecked={defaults.isFeatured} /> Feature on the homepage
          </label>
        </div>
      </Card>
      <div className="ad-form-actions">
        <SubmitButton label="Save alumni message" pendingLabel="Saving…" />
      </div>
    </form>
  );
}
