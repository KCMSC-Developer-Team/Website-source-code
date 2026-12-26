import { publicPageMetadata } from "@/lib/seo";
import { getDictionary, isLocale, type Locale } from "@/i18n/config";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { SubHero } from "@/components/home/SubHero";
import { NoticeCard } from "@/components/notices/NoticeCard";
import { NoticeSubscribeForm } from "@/components/notices/NoticeSubscribeForm";
import "@/components/home/home.css";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale === "bn" ? "bn" as const : "en" as const;
  return publicPageMetadata({ locale, path: "notices", title: "Notices & News", titleBn: "নোটিশ ও সংবাদ", description: "Read official notices and latest news from KCMSC.", descriptionBn: "কেসিএমএসসির প্রাতিষ্ঠানিক নোটিশ ও সাম্প্রতিক সংবাদ পড়ুন।" });
}

export const dynamic = "force-dynamic";

async function getPublishedNotices() {
  return prisma.notice.findMany({
    where: { isPublished: true, noticeAt: { not: null }, imageUrls: { isEmpty: false } },
    orderBy: [{ noticeAt: "desc" }, { publishedAt: "desc" }]
  });
}

export default async function NoticesPage({ params }: { params: Promise<{ locale: string }> }) {
  if (!isLocale((await params).locale)) notFound();
  const locale: Locale = (await params).locale as Locale;
  const page = getDictionary(locale).noticesPage;
  const notices = await getPublishedNotices();
  const isBn = locale === "bn";

  const [latest, ...rest] = notices;

  return (
    <div className="kc-homepage kc-home2" data-no-reveal>
      <SubHero
        image="/kcmsc/student-life/vibrant_art_culture.jpg"
        imageAlt={isBn ? "শ্রেণিকক্ষে নিজেদের আঁকা ছবি হাতে শিক্ষার্থীরা" : "Students holding up their artwork in a classroom"}
        position="50% 62%"
        kicker={isBn ? "ক্যাম্পাস আপডেট" : "Campus updates"}
        title={page.heading}
        body={
          isBn
            ? "প্রতিষ্ঠানের গুরুত্বপূর্ণ ঘোষণা, নোটিশ এবং সাম্প্রতিক খবর এক জায়গায় দেখুন।"
            : "Find official announcements, important notices and the latest news from our school community."
        }
      />

      <section className="h2-section">
        <div className="h2-wrap">
          {!latest ? (
            <div className="h2-notice-empty">
              <p className="h2-kicker">{isBn ? "নোটিশ বোর্ড" : "Notice board"}</p>
              <h2 className="h2-title">{isBn ? "এখনো কোনো আপডেট নেই" : "No updates just yet"}</h2>
              <p className="h2-muted">{page.empty}</p>
            </div>
          ) : (
            <>
              <div className="h2-head">
                <div>
                  <p className="h2-kicker">01 / {isBn ? "সাম্প্রতিক আপডেট" : "Latest updates"}</p>
                  <h2 className="h2-title">{isBn ? "সাম্প্রতিক নোটিশ ও সংবাদ" : "Recent notices & news"}</h2>
                </div>
                <p>
                  {isBn ? notices.length.toLocaleString("bn-BD") : notices.length}{" "}
                  {isBn ? "টি আপডেট" : notices.length === 1 ? "update" : "updates"}
                </p>
              </div>

              <NoticeCard notice={latest} locale={locale} featured />

              {rest.length > 0 ? (
                <ul className="h2-notice-grid">
                  {rest.map((notice) => (
                    <li key={notice.id}>
                      <NoticeCard notice={notice} locale={locale} />
                    </li>
                  ))}
                </ul>
              ) : null}
            </>
          )}
        </div>
      </section>

      <section className="h2-section is-tint">
        <div className="h2-wrap h2-notice-subscribe">
          <NoticeSubscribeForm locale={locale} />
        </div>
      </section>
    </div>
  );
}
