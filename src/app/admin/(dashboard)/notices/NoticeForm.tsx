import { Card } from "@/components/admin/ui";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { NoticeImageField } from "./NoticeImageField";
import { toDhakaDateInputValue } from "@/lib/notice-format";

type NoticeDefaults = {
  titleEn?: string;
  titleBn?: string;
  bodyEn?: string;
  bodyBn?: string;
  isPublished?: boolean;
  imageUrls?: string[];
  noticeAt?: Date | null;
};

export function NoticeForm({
  action,
  defaults = {}
}: {
  action: (formData: FormData) => void;
  defaults?: NoticeDefaults;
}) {
  return (
    <form action={action} className="ad-form">
      <Card title="Notice text">
        <div className="ad-fields">
          <label className="ad-field">
            Title (English)
            <input name="titleEn" required defaultValue={defaults.titleEn} />
          </label>
          <label className="ad-field">
            Title (বাংলা)
            <input name="titleBn" className="font-bangla" required defaultValue={defaults.titleBn} />
          </label>
          <label className="ad-field">
            Body (English)
            <textarea name="bodyEn" required rows={8} defaultValue={defaults.bodyEn} />
          </label>
          <label className="ad-field">
            Body (বাংলা)
            <textarea name="bodyBn" className="font-bangla" required rows={8} defaultValue={defaults.bodyBn} />
          </label>
        </div>
      </Card>
      <Card title="Images">
        <NoticeImageField defaultUrls={defaults.imageUrls ?? []} />
      </Card>
      <Card title="Publishing" description="A publishing date and at least one image are required to publish.">
        <div className="ad-fields">
          <label className="ad-field">
            Publishing date
            <input name="noticeAt" type="date" required defaultValue={toDhakaDateInputValue(defaults.noticeAt)} />
            <span className="ad-hint">Shown publicly (date only).</span>
          </label>
          <label className="ad-check is-wide">
            <input type="checkbox" name="isPublished" defaultChecked={defaults.isPublished} /> Published on the website
          </label>
        </div>
      </Card>
      <div className="ad-form-actions">
        <SubmitButton label="Save notice" pendingLabel="Saving…" />
      </div>
    </form>
  );
}
