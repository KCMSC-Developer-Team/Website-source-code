import type { Metadata } from "next";
import Link from "next/link";
import { FiSearch } from "react-icons/fi";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { searchPublicContent } from "@/lib/site-search";
import { publicPageMetadata } from "@/lib/seo";
import { SubHero } from "@/components/home/SubHero";
import "@/components/home/home.css";

type SearchPageProps = {
  params: Promise<{ locale: string }>;
  searchParams?: Promise<{ q?: string | string[] }>;
};

export async function generateMetadata({
  params,
}: SearchPageProps): Promise<Metadata> {
  const { locale } = await params;
  const normalizedLocale = locale === "bn" ? "bn" as const : "en" as const;
  return {
    ...publicPageMetadata({
      locale: normalizedLocale,
      path: "search",
      title: "Search the website",
      titleBn: "ওয়েবসাইটে খুঁজুন",
      description: "Search KCMSC notices, events, teachers, help articles, and more.",
      descriptionBn: "কেসিএমএসসি নোটিশ, অনুষ্ঠান, শিক্ষক, সহায়তা নিবন্ধ ও আরও অনেক কিছু খুঁজুন।",
    }),
    robots: { index: false, follow: true },
  };
}

export default async function SearchPage({
  params,
  searchParams,
}: SearchPageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const paramsValue = searchParams ? await searchParams : {};
  const rawQuery = Array.isArray(paramsValue.q)
    ? paramsValue.q[0] ?? ""
    : paramsValue.q ?? "";
  const query = rawQuery.trim().slice(0, 100);
  const results =
    query.length >= 2 ? await searchPublicContent(query, locale) : [];
  const bn = locale === "bn";

  return (
    <div className="kc-homepage kc-home2" data-no-reveal>
      <SubHero
        image="/kcmsc/media/students_at_library.jpg"
        imageAlt={bn ? "লাইব্রেরিতে শিক্ষার্থীরা" : "Students reading in the school library"}
        position="50% 30%"
        kicker={bn ? "কেসিএমএসসি · অনুসন্ধান" : "KCMSC · Search"}
        title={bn ? "ওয়েবসাইটে খুঁজুন" : "Search the website"}
        body={bn ? "নোটিশ, অনুষ্ঠান, শিক্ষক, সহায়তা নিবন্ধ এবং আরও অনেক কিছু খুঁজুন।" : "Find notices, events, teachers, help articles and more across KCMSC."}
      />

      <section id="results" className="h2-section h2-anchor">
        <div className="h2-wrap">
          <form action={`/${locale}/search#results`} method="get" role="search" className="h2-search">
            <label htmlFor="site-search-query" className="sr-only">{bn ? "অনুসন্ধান" : "Search KCMSC"}</label>
            <FiSearch aria-hidden="true" />
            <input
              id="site-search-query"
              type="search"
              name="q"
              defaultValue={query}
              minLength={2}
              maxLength={100}
              autoComplete="off"
              placeholder={bn ? "কী খুঁজছেন?" : "What are you looking for?"}
            />
            <button type="submit" className="h2-pill">{bn ? "খুঁজুন" : "Search"}</button>
          </form>

          {query.length < 2 ? (
            <p className="h2-caption">{bn ? "অনুসন্ধান শুরু করতে অন্তত ২টি অক্ষর লিখুন।" : "Enter at least 2 characters to search."}</p>
          ) : results.length ? (
            <div className="h2-block">
              <p className="h2-kicker">{bn ? `${results.length}টি ফলাফল পাওয়া গেছে` : `${results.length} results found`}</p>
              <ul className="h2-notice-grid">
                {results.map((item, index) => (
                  <li key={`${item.href}-${item.title}-${index}`}>
                    <Link href={item.href} className="h2-notice">
                      <span className="h2-notice-body">
                        <span className="h2-tag">{item.category}</span>
                        <h3>{item.title}</h3>
                        <p>{item.excerpt}</p>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <div className="h2-empty h2-block">
              <h3>{bn ? "কোনো ফলাফল পাওয়া যায়নি" : "No results found"}</h3>
              <p>{bn ? "বানান পরীক্ষা করে আবার চেষ্টা করুন বা অন্য শব্দ দিয়ে খুঁজুন।" : "Check the spelling or try another search term."}</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
