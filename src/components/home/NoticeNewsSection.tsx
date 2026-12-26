import Link from "next/link";
import type { Notice } from "@prisma/client";
import type { Locale } from "@/i18n/config";
import { NoticeCard } from "@/components/notices/NoticeCard";

export function NoticeNewsSection({
  locale,
  notices,
  unavailable = false,
}: {
  locale: Locale;
  notices: Notice[];
  unavailable?: boolean;
}) {
  const isBn = locale === "bn";
  const visibleNotices = notices.filter((notice) => notice.imageUrls[0]);

  return (
    <section className="h2-section is-tint">
      <div className="h2-wrap">
        <div className="h2-head">
          <div>
            <p className="h2-kicker">{isBn ? "নোটিশ ও সর্বশেষ সংবাদ" : "Notices & latest news"}</p>
            <h2 className="h2-title">{isBn ? "ক্যাম্পাসের সর্বশেষ খবর" : "The latest from our campus"}</h2>
          </div>
          <p>
            {isBn
              ? "গুরুত্বপূর্ণ নোটিশ, ঘোষণা ও প্রতিষ্ঠানের সাম্প্রতিক খবর এক জায়গায়।"
              : "Important notices, announcements and recent updates from K C Model School & College."}
          </p>
        </div>

        {visibleNotices.length > 0 ? (
          <ul className="h2-notice-grid">
            {visibleNotices.map((notice, index) => (
              <li key={notice.id}>
                <NoticeCard
                  notice={notice}
                  locale={locale}
                  label={index === 0 ? (isBn ? "সর্বশেষ আপডেট" : "Latest update") : isBn ? "ক্যাম্পাস আপডেট" : "Campus update"}
                />
              </li>
            ))}
          </ul>
        ) : (
          <p role="status" className="h2-empty">
            {unavailable
              ? isBn
                ? "সর্বশেষ নোটিশ ও সংবাদ এখন লোড করা যাচ্ছে না। অনুগ্রহ করে পরে আবার চেষ্টা করুন।"
                : "Latest notices and updates are temporarily unavailable. Please try again later."
              : isBn
                ? "নতুন নোটিশ ও সংবাদ শিগগিরই প্রকাশিত হবে।"
                : "New notices and updates will appear here soon."}
          </p>
        )}

        <Link href={`/${locale}/notices`} className="h2-pill h2-more">
          {isBn ? "সব নোটিশ ও সংবাদ" : "Explore all updates"} <span aria-hidden="true">→</span>
        </Link>
      </div>
    </section>
  );
}
