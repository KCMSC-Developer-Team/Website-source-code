import { Card } from "@/components/admin/ui";
import type { HelpArticle } from "@prisma/client";

type Action = (formData: FormData) => void | Promise<void>;

const field = "mt-1 w-full rounded-lg border border-border bg-white px-3 py-2.5 text-sm text-ink outline-none focus:border-primary";

export function HelpArticleForm({ action, defaults }: { action: Action; defaults?: HelpArticle }) {
  return (
    <form action={action} className="ad-form">
      <Card title="Question and answer">
        <div className="ad-fields">
          <label className="ad-field">
            Question (English)
            <input name="questionEn" required maxLength={300} defaultValue={defaults?.questionEn} />
          </label>
          <label className="ad-field">
            প্রশ্ন (বাংলা)
            <input name="questionBn" required maxLength={300} defaultValue={defaults?.questionBn} />
          </label>
          <label className="ad-field">
            Answer (English)
            <textarea name="answerEn" required rows={7} maxLength={12000} defaultValue={defaults?.answerEn} />
          </label>
          <label className="ad-field">
            উত্তর (বাংলা)
            <textarea name="answerBn" required rows={7} maxLength={12000} defaultValue={defaults?.answerBn} />
          </label>
        </div>
      </Card>
      <Card title="Organisation">
        <div className="ad-fields">
          <label className="ad-field">
            Category (English)
            <input name="categoryEn" required  defaultValue={defaults?.categoryEn} placeholder="Admissions" />
          </label>
          <label className="ad-field">
            বিভাগ (বাংলা)
            <input name="categoryBn" required  defaultValue={defaults?.categoryBn} placeholder="ভর্তি সংক্রান্ত" />
          </label>
          <label className="ad-field">
            URL slug
            <input name="slug" required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" defaultValue={defaults?.slug} placeholder="admission-fees" />
            <span className="ad-hint">Lowercase letters, numbers and hyphens only.</span>
          </label>
          <label className="ad-field">
            Display order
            <input name="sortOrder" type="number" min="0" max="9999" defaultValue={defaults?.sortOrder ?? 100} />
          </label>
        </div>
      </Card>
      <Card title="Publishing">
        <div className="ad-fields">
          <label className="ad-check is-wide">
            <input type="checkbox" name="isPublished" defaultChecked={defaults?.isPublished ?? false} /> Published
          </label>
          <label className="ad-check is-wide">
            <input type="checkbox" name="isFeatured" defaultChecked={defaults?.isFeatured ?? false} /> Feature on the Help center
          </label>
        </div>
      </Card>
      <div className="ad-form-actions">
        <a href="/admin/help" className="ad-btn">Cancel</a>
        <button className="is-primary" type="submit">{defaults ? "Save changes" : "Create article"}</button>
      </div>
    </form>
  );
}
