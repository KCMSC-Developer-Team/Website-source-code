import { publicPageMetadata } from "@/lib/seo";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { Reveal } from "@/components/home/Reveal";
import { SubHero } from "@/components/home/SubHero";
import "@/components/home/home.css";

const copy = {
  en: {
    kicker: "Scholarships & recognition",
    title: "Celebrating effort, progress and achievement.",
    intro:
      "KCMSC’s scholarship information can bring together scholarship examination updates, recipient announcements and recognition of student achievement.",
    note: "Specific dates, recipient names and results should be published only after official confirmation.",
    sections: [
      {
        title: "Scholarship information",
        body: "Use these resources to find academic results and official announcements. New scholarship lists can be added here as verified content becomes available.",
        items: [
          {
            title: "Class 5 & 8 scholarship",
            body: "Scholarship examination results and award ceremony updates.",
            href: "/achievements",
            label: "View academic achievements",
          },
          {
            title: "Nipa Group scholarship",
            body: "Annual recipient lists and related announcements, after verification.",
            href: "/notices",
            label: "View official notices",
          },
          {
            title: "Results & achievements",
            body: "Academic results and student accomplishments published by KCMSC.",
            href: "/academics",
            label: "Explore academics",
          },
        ],
      },
    ],
  },
  bn: {
    kicker: "বৃত্তি ও স্বীকৃতি",
    title: "পরিশ্রম, অগ্রগতি ও সাফল্যের স্বীকৃতি।",
    intro:
      "KCMSC-এর বৃত্তি-সংক্রান্ত তথ্যের মধ্যে বৃত্তি পরীক্ষার আপডেট, নির্বাচিত শিক্ষার্থীদের তালিকা এবং শিক্ষার্থীদের সাফল্যের স্বীকৃতি একত্রে রাখা যেতে পারে।",
    note: "নির্দিষ্ট তারিখ, প্রাপকের নাম ও ফলাফল কেবল আনুষ্ঠানিকভাবে নিশ্চিত হওয়ার পর প্রকাশ করা উচিত।",
    sections: [
      {
        title: "বৃত্তি-সংক্রান্ত তথ্য",
        body: "যাচাইকৃত তথ্য যুক্ত হওয়ার সঙ্গে সঙ্গে এই বিভাগে বৃত্তি ও ফলাফলের তথ্য প্রকাশ করা যাবে।",
        items: [
          {
            title: "পঞ্চম ও অষ্টম শ্রেণির বৃত্তি",
            body: "বৃত্তি পরীক্ষার ফলাফল ও পুরস্কার বিতরণীর আপডেট।",
            href: "/achievements",
            label: "একাডেমিক সাফল্য দেখুন",
          },
          {
            title: "নিপা গ্রুপ বৃত্তি",
            body: "যাচাইয়ের পর বার্ষিক বৃত্তিপ্রাপ্তদের তালিকা ও ঘোষণা।",
            href: "/notices",
            label: "অফিশিয়াল নোটিশ দেখুন",
          },
          {
            title: "ফলাফল ও অর্জন",
            body: "KCMSC কর্তৃক প্রকাশিত একাডেমিক ফলাফল ও শিক্ষার্থীদের সাফল্য।",
            href: "/academics",
            label: "একাডেমিক বিভাগ দেখুন",
          },
        ],
      },
    ],
  },
} as const;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale === "bn" ? "bn" as const : "en" as const;
  return publicPageMetadata({ locale, path: "scholarships", title: "Scholarships", titleBn: "বৃত্তি", description: "Find scholarship information and opportunities at KCMSC.", descriptionBn: "কেসিএমএসসির বৃত্তির তথ্য ও সুযোগ জানুন।" });
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const bn = locale === "bn";
  const t = copy[locale];
  const section = t.sections[0];

  return (
    <div className="kc-homepage kc-home2" data-no-reveal>
      <SubHero
        image="/kcmsc/media/kc_team_representing_at_AIUB.jpg"
        imageAlt="K C Model School & College team at American International University-Bangladesh"
        position="50% 55%"
        kicker={t.kicker}
        title={t.title}
        body={t.intro}
        actions={<a href="#information" className="h2-pill is-light">{bn ? "বৃত্তির তথ্য" : "Scholarship information"} <span aria-hidden="true">↓</span></a>}
      />

      <section id="information" className="h2-section">
        <Reveal className="h2-wrap h2-split is-middle">
          <div>
            <p className="h2-tag">{t.kicker}</p>
            <h2 className="h2-big">{section.title}</h2>
            <p className="h2-muted">{section.body}</p>
            <p className="h2-caption">{t.note}</p>
          </div>
          <div className="h2-media h2-tall">
            <Image src="/kcmsc/media/winner.jpg" alt="A KCMSC student holding a trophy and medals" fill sizes="(min-width: 900px) 40vw, 100vw" />
          </div>
        </Reveal>
      </section>

      <section className="h2-section is-tint">
        <div className="h2-wrap">
          <div className="h2-cards is-three is-flush">
            {section.items.map((item, index) => (
              <Reveal key={item.title} delay={index * 100} className="h2-card h2-photo-card">
                <span className="h2-num">0{index + 1}</span>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
                {"href" in item && (
                  <Link href={`/${locale}${item.href}`} className="h2-link">{item.label} ↗</Link>
                )}
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
