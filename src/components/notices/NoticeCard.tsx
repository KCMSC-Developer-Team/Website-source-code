import Link from "next/link";
import type { Notice } from "@prisma/client";
import type { Locale } from "@/i18n/config";
import { formatNoticeDate } from "@/lib/notice-format";
import { getPublicUploadUrl } from "@/lib/notice-image-url";
import { UploadImage } from "./UploadImage";

export function NoticeCard({ notice, locale, featured = false, label }: { notice: Notice; locale: Locale; featured?: boolean; label?: string }) {
  const isBn = locale === "bn";
  const title = isBn ? notice.titleBn : notice.titleEn;
  const body = isBn ? notice.bodyBn : notice.bodyEn;
  const date = formatNoticeDate(notice.noticeAt, locale);
  const image = notice.imageUrls[0];
  const more = featured
    ? isBn ? "বিস্তারিত পড়ুন" : "Read the full notice"
    : isBn ? "বিস্তারিত পড়ুন" : "Read more";

  return (
    <Link href={`/${locale}/notices/${notice.id}`} className={featured ? "h2-notice is-featured" : "h2-notice"}>
      {image ? (
        <span className="h2-notice-media">
          <UploadImage
            src={getPublicUploadUrl(image)}
            alt={title}
            fill
            priority={featured}
            sizes={featured ? "(min-width: 900px) 55vw, 100vw" : "(min-width: 900px) 380px, 100vw"}
          />
        </span>
      ) : null}
      <span className="h2-notice-body">
        {featured ? <span className="h2-kicker">{isBn ? "সর্বশেষ আপডেট" : "Latest update"}</span> : null}
        {label ? <span className="h2-kicker">{label}</span> : null}
        {date ? <time>{date}</time> : null}
        <h3>{title}</h3>
        <p>{body}</p>
        <span className="h2-notice-more">
          {more} <span aria-hidden="true">→</span>
        </span>
      </span>
    </Link>
  );
}
