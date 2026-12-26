import { publicPageMetadata } from "@/lib/seo";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { SubHero } from "@/components/home/SubHero";
import { NoticeCard } from "@/components/notices/NoticeCard";
import { prisma } from "@/lib/db";
import { formatNoticeDate } from "@/lib/notice-format";
import { getPublicUploadUrl } from "@/lib/notice-image-url";
import "@/components/home/home.css";

export async function generateMetadata({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const { locale: rawLocale, id } = await params;
  const locale = rawLocale === "bn" ? "bn" as const : "en" as const;
  const notice = await prisma.notice.findFirst({
    where: { id, isPublished: true },
    select: { titleEn: true, titleBn: true, bodyEn: true, bodyBn: true },
  });
  return publicPageMetadata({
    locale,
    path: `notices/${id}`,
    title: notice?.titleEn || "KCMSC Notice",
    titleBn: notice?.titleBn || "কেসিএমএসসি নোটিশ",
    description: (notice ? (locale === "bn" ? notice.bodyBn : notice.bodyEn) : "").slice(0, 160) || "Read official KCMSC notices and announcements.",
    descriptionBn: (notice?.bodyBn || "").slice(0, 160) || "কেসিএমএসসির প্রাতিষ্ঠানিক নোটিশ ও ঘোষণা পড়ুন।",
  });
}

export const revalidate = 300;

export default async function NoticeDetailPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale: rawLocale, id } = await params;
  if (!isLocale(rawLocale)) notFound();
  const locale: Locale = rawLocale;

  const notice = await prisma.notice
    .findFirst({ where: { id, isPublished: true } })
    .catch(() => null);
  if (!notice) notFound();

  const isBn = locale === "bn";
  const title = isBn ? notice.titleBn : notice.titleEn;
  const body = isBn ? notice.bodyBn : notice.bodyEn;
  const when = formatNoticeDate(notice.noticeAt, locale);
  const images = notice.imageUrls ?? [];

  const others = await prisma.notice
    .findMany({
      where: { id: { not: id }, isPublished: true, noticeAt: { not: null }, imageUrls: { isEmpty: false } },
      orderBy: [{ noticeAt: "desc" }, { publishedAt: "desc" }],
      take: 3,
    })
    .catch(() => []);

  return (
    <div className="kc-homepage kc-home2" data-no-reveal>
      <SubHero
        image="/kcmsc/media/IMG-20230807-WA0029.jpg"
        imageAlt={isBn ? "মেলায় প্রকল্প প্রদর্শন করছে শিক্ষার্থীরা" : "Students presenting their project at a fair"}
        position="50% 12%"
        kicker={[isBn ? "নোটিশ" : "Notice", when].filter(Boolean).join(" · ")}
        title={title}
      />

      <article className="h2-section">
        <div className="h2-wrap">
          <Link href={`/${locale}/notices`} className="h2-link h2-notice-back">
            {isBn ? "← নোটিশ তালিকায় ফিরুন" : "← Back to notices"}
          </Link>

          <div className={images.length > 0 ? "h2-notice-detail" : "h2-notice-detail is-text"}>
            <div>
              {when ? <p className="h2-kicker">{when}</p> : null}
              <p className="h2-notice-text">{body}</p>
            </div>

            {images.length > 0 ? (
              <div className="h2-notice-files">
                {images.map((url, i) => {
                  const src = getPublicUploadUrl(url);
                  return (
                    <figure key={url}>
                      <a href={src} target="_blank" rel="noreferrer">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={`${src}?w=1080`} decoding="async" alt={`${title} ${i + 1}`} />
                      </a>
                      <figcaption>
                        <a href={src} target="_blank" rel="noreferrer" className="h2-link">
                          {isBn ? "পূর্ণ আকারে দেখুন ↗" : "View full size ↗"}
                        </a>
                      </figcaption>
                    </figure>
                  );
                })}
              </div>
            ) : null}
          </div>
        </div>
      </article>

      {others.length > 0 ? (
        <section className="h2-section is-tint">
          <div className="h2-wrap">
            <div className="h2-head">
              <div>
                <p className="h2-kicker">{isBn ? "আরও আপডেট" : "More updates"}</p>
                <h2 className="h2-title">{isBn ? "অন্যান্য নোটিশ" : "Other recent notices"}</h2>
              </div>
            </div>
            <ul className="h2-notice-grid">
              {others.map((item) => (
                <li key={item.id}>
                  <NoticeCard notice={item} locale={locale} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}
    </div>
  );
}
