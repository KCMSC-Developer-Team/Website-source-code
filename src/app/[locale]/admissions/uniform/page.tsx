import { publicPageMetadata } from "@/lib/seo";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { SubHero } from "@/components/home/SubHero";
import "@/components/home/home.css";
import { uniformContent, uniformPdfUrl } from "@/content/uniform";
import { publicFileExists } from "@/lib/public-file";

type UniformPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale === "bn" ? "bn" as const : "en" as const;
  return publicPageMetadata({ locale, path: "admissions/uniform", title: "School Uniform", titleBn: "স্কুল ইউনিফর্ম", description: "View KCMSC uniform guidelines and requirements.", descriptionBn: "কেসিএমএসসি ইউনিফর্ম নির্দেশিকা ও প্রয়োজনীয়তা দেখুন।" });
}

export default async function UniformPage({ params }: UniformPageProps) {
  const { locale: rawLocale } = await params;

  if (!isLocale(rawLocale)) notFound();

  const locale: Locale = rawLocale;
  const bn = locale === "bn";
  const c = uniformContent;

  return (
    <div className="kc-homepage kc-home2" data-no-reveal>
      <SubHero
        image="/kcmsc/media/20250722_090917.jpg"
        imageAlt={bn ? "স্কুল ড্রেসে শিক্ষার্থীরা" : "Students in school uniform in the courtyard"}
        kicker={bn ? "ভর্তি · স্কুল ড্রেস" : "Admission · School uniform"}
        title={bn ? "নতুন শিক্ষাবর্ষের স্কুল ড্রেস।" : "School dress for the upcoming academic year."}
        body={bn ? undefined : "The approved tailors, how to place your order, and the official dress code details."}
        actions={
          <>
            <a href="#tailors" className="h2-pill is-light">{bn ? "অনুমোদিত দর্জি" : "Approved tailors"}</a>
            <Link href={`/${locale}/admissions`} className="h2-pill is-outline">{bn ? "ভর্তি তথ্য" : "Admissions"}</Link>
          </>
        }
      />

      <section className="h2-section">
        <div className="h2-wrap h2-split">
          <div>
            <p className="h2-kicker">{bn ? "বিজ্ঞপ্তি" : "Notice to parents and guardians"}</p>
            <h2 className="h2-title">{bn ? "অভিভাবকদের প্রতি।" : "Dear parents and guardians,"}</h2>
          </div>
          <div>
            {c.intro.map((paragraph) => <p key={paragraph} className="h2-closing">{paragraph}</p>)}
          </div>
        </div>
      </section>

      <section id="tailors" className="h2-section is-tint h2-anchor">
        <div className="h2-wrap">
          <div className="h2-head">
            <div>
              <p className="h2-kicker">{bn ? "অনুমোদিত দর্জি" : "Approved tailors"}</p>
              <h2 className="h2-title">{bn ? "কোথায় অর্ডার করবেন।" : "Where to place your order."}</h2>
            </div>
          </div>
          <div className="h2-cards is-flush">
            {c.tailors.map((tailor, index) => (
              <div key={tailor.name} className="h2-card">
                <p className="h2-tag">{bn ? "দর্জি" : "Tailor"} 0{index + 1}</p>
                <h3>{tailor.name}</h3>
                <p>{bn ? "প্রোপ্রাইটর" : "Proprietor"}: {tailor.proprietor}</p>
                <p>{tailor.address}</p>
                <ul className="h2-files">
                  {tailor.phones.map((phone) => (
                    <li key={phone}><a href={`tel:${phone}`}>{phone}<span aria-hidden="true">↗</span></a></li>
                  ))}
                </ul>
              </div>
            ))}
            <div className="h2-card">
              {c.notes.map((note) => <p key={note.slice(0, 24)} className="h2-note">{note}</p>)}
            </div>
          </div>
        </div>
      </section>

      {publicFileExists(uniformPdfUrl) ? (
        <section className="h2-section is-dark">
          <div className="h2-wrap">
            <p className="h2-kicker">{bn ? "ডাউনলোড" : "Download"}</p>
            <h2 className="h2-title">{bn ? "পূর্ণাঙ্গ স্কুল ড্রেস বিবরণী" : "Full dress code details"}</h2>
            <div className="h2-buttons">
              <a href={uniformPdfUrl} download className="h2-pill is-light">{bn ? "স্কুল ড্রেসের বিবরণ ডাউনলোড" : "Download dress code details"}</a>
              <Link href={`/${locale}/admissions`} className="h2-pill is-outline">{bn ? "ভর্তি তথ্যে ফিরুন" : "Back to admissions"}</Link>
            </div>
          </div>
        </section>
      ) : null}
    </div>
  );
}
