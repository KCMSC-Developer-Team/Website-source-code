import { publicPageMetadata } from "@/lib/seo";
import { getDictionary, isLocale, type Locale } from "@/i18n/config";
import { notFound } from "next/navigation";
import Link from "next/link";
import { SubHero } from "@/components/home/SubHero";
import "@/components/home/home.css";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale === "bn" ? "bn" as const : "en" as const;
  return publicPageMetadata({ locale, path: "admissions", title: "Admissions", titleBn: "ভর্তি", description: "Find admissions information, requirements, and application guidance for KCMSC.", descriptionBn: "কেসিএমএসসিতে ভর্তি তথ্য, যোগ্যতা ও আবেদন নির্দেশিকা জানুন।" });
}

export default async function AdmissionsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  if (!isLocale((await params).locale)) notFound();

  const locale: Locale = (await params).locale as Locale;
  const dict = getDictionary(locale);
  const page = dict.admissionsPage;

  const bn = locale === "bn";

  return (
    <div className="kc-homepage kc-home2" data-no-reveal>
      <SubHero
        image="/kcmsc/media/kcmsc1.jpg"
        imageAlt={bn ? "কে সি মডেল স্কুল অ্যান্ড কলেজ ভবন" : "K C Model School & College building"}
        position="50% 60%"
        kicker={bn ? "ভর্তি তথ্য" : "Admission information"}
        title={page.heading}
        body={page.intro}
        actions={
          <>
            <a href={`mailto:${dict.footer.email}`} className="h2-pill is-light">{page.contactCta}</a>
            <Link href={`/${locale}/admissions/uniform`} className="h2-pill is-outline">{bn ? "স্কুল ড্রেস" : "School uniform"}</Link>
          </>
        }
      />

      <section className="h2-section">
        <div className="h2-wrap h2-split is-middle">
          <div>
            <p className="h2-kicker">{bn ? "যেভাবে ভর্তি" : "How to apply"}</p>
            <h2 className="h2-title">{page.processHeading}</h2>
            <p className="h2-muted">{page.processBody}</p>
          </div>
          <div className="h2-card h2-statement">
            <p className="h2-closing">{page.contactNote}</p>
            <div className="h2-buttons">
              <a href={`mailto:${dict.footer.email}`} className="h2-pill">{page.contactCta}</a>
            </div>
          </div>
        </div>
      </section>

      <section className="h2-section is-tint">
        <div className="h2-wrap">
          <div className="h2-cards is-flush">
            <div className="h2-card">
              <p className="h2-tag">{bn ? "শ্রেণি নির্ধারণ" : "Class placement"}</p>
              <h3>{bn ? "বয়স অনুযায়ী শ্রেণি" : "Age-based class placement"}</h3>
              <p>{page.ageGroupsNote}</p>
              <Link href={`/${locale}/academics#journey`} className="h2-link">{bn ? "শিক্ষাব্যবস্থা সম্পর্কে দেখুন" : "See the Academics page"} ↗</Link>
            </div>
            <div className="h2-card">
              <p className="h2-tag">{bn ? "পোশাক" : "Uniform"}</p>
              <h3>{bn ? "স্কুল ড্রেস" : "School uniform"}</h3>
              <p>
                {bn
                  ? "নতুন শিক্ষাবর্ষের স্কুল ড্রেসের বিবরণ ও অনুমোদিত দর্জির তথ্য।"
                  : "Dress code details for the upcoming academic year, with the approved tailors to order from."}
              </p>
              <Link href={`/${locale}/admissions/uniform`} className="h2-link">{bn ? "স্কুল ড্রেসের তথ্য দেখুন" : "View uniform details"} ↗</Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
