import { Card } from "@/components/admin/ui";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { DownloadFileField } from "./DownloadFileField";

type DownloadDefaults = {
  titleEn: string;
  titleBn: string;
  descriptionEn: string | null;
  descriptionBn: string | null;
  categoryEn: string | null;
  categoryBn: string | null;
  storedName: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  isPublished: boolean;
};

export function DownloadForm({
  action,
  defaults,
}: {
  action: (formData: FormData) => void;
  defaults?: DownloadDefaults;
}) {
  return (
    <form action={action} className="ad-form">
      <Card title="Details">
        <div className="ad-fields">
          <label className="ad-field">
            Title (English)
            <input name="titleEn" required maxLength={180} defaultValue={defaults?.titleEn ?? ""} />
          </label>
          <label className="ad-field">
            Title (বাংলা)
            <input name="titleBn" className="font-bangla" required maxLength={180} defaultValue={defaults?.titleBn ?? ""} />
          </label>
          <label className="ad-field">
            Description (English)
            <textarea name="descriptionEn" rows={4} maxLength={2000} defaultValue={defaults?.descriptionEn ?? ""} />
          </label>
          <label className="ad-field">
            Description (বাংলা)
            <textarea name="descriptionBn" className="font-bangla" rows={4} maxLength={2000} defaultValue={defaults?.descriptionBn ?? ""} />
          </label>
          <label className="ad-field">
            Category (English)
            <input name="categoryEn" maxLength={80} defaultValue={defaults?.categoryEn ?? ""} placeholder="e.g. Admission forms" />
          </label>
          <label className="ad-field">
            Category (বাংলা)
            <input name="categoryBn" className="font-bangla" maxLength={80} defaultValue={defaults?.categoryBn ?? ""} placeholder="যেমন: ভর্তি ফরম" />
          </label>
        </div>
      </Card>
      <DownloadFileField initialFile={defaults ? {
        storedName: defaults.storedName,
        originalName: defaults.originalName,
        mimeType: defaults.mimeType,
        sizeBytes: defaults.sizeBytes,
      } : undefined} />
      <Card title="Publishing">
        <div className="ad-fields">
          <label className="ad-check is-wide">
            <input type="checkbox" name="isPublished" defaultChecked={defaults?.isPublished ?? false} /> Published on the public downloads page
          </label>
        </div>
      </Card>
      <div className="ad-form-actions">
        <SubmitButton label="Save download" pendingLabel="Saving…" />
      </div>
    </form>
  );
}
