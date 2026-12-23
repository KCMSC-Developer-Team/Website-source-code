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
    <form action={action} className="max-w-3xl space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-medium text-ink">Title (English)</label>
          <input name="titleEn" required maxLength={180} defaultValue={defaults?.titleEn ?? ""} className="mt-1 w-full rounded-md border border-border px-3 py-2 text-sm" />
        </div>
        <div>
          <label className="block text-sm font-medium text-ink">Title (বাংলা)</label>
          <input name="titleBn" required maxLength={180} defaultValue={defaults?.titleBn ?? ""} className="mt-1 w-full rounded-md border border-border px-3 py-2 text-sm font-bangla" />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-medium text-ink">Description (English)</label>
          <textarea name="descriptionEn" rows={4} maxLength={2000} defaultValue={defaults?.descriptionEn ?? ""} className="mt-1 w-full rounded-md border border-border px-3 py-2 text-sm" />
        </div>
        <div>
          <label className="block text-sm font-medium text-ink">Description (বাংলা)</label>
          <textarea name="descriptionBn" rows={4} maxLength={2000} defaultValue={defaults?.descriptionBn ?? ""} className="mt-1 w-full rounded-md border border-border px-3 py-2 text-sm font-bangla" />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-medium text-ink">Category (English)</label>
          <input name="categoryEn" maxLength={80} defaultValue={defaults?.categoryEn ?? ""} placeholder="e.g. Admission forms" className="mt-1 w-full rounded-md border border-border px-3 py-2 text-sm" />
        </div>
        <div>
          <label className="block text-sm font-medium text-ink">Category (বাংলা)</label>
          <input name="categoryBn" maxLength={80} defaultValue={defaults?.categoryBn ?? ""} placeholder="যেমন: ভর্তি ফরম" className="mt-1 w-full rounded-md border border-border px-3 py-2 text-sm font-bangla" />
        </div>
      </div>

      <DownloadFileField initialFile={defaults ? {
        storedName: defaults.storedName,
        originalName: defaults.originalName,
        mimeType: defaults.mimeType,
        sizeBytes: defaults.sizeBytes,
      } : undefined} />

      <label className="flex items-center gap-2 text-sm text-ink">
        <input type="checkbox" name="isPublished" defaultChecked={defaults?.isPublished ?? false} />
        Published (visible on the public downloads page)
      </label>

      <SubmitButton label="Save download" pendingLabel="Saving…" />
    </form>
  );
}
