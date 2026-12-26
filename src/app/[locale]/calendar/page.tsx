import { publicPageMetadata } from "@/lib/seo";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { Reveal } from "@/components/home/Reveal";
import { SubHero } from "@/components/home/SubHero";
import "@/components/home/home.css";
import AcademicCalendar from "@/components/content/AcademicCalendar";

const copy = {
  en: {
    kicker: "Plan ahead",
    title: "The academic year, clearly laid out.",
    intro:
      "The academic calendar will bring important dates, school events, examinations and holidays into one place for students and families.",
    note: "Dates can change. Please follow official notices for the latest confirmed information.",
    sections: [
      {
        title: "Calendar & important dates",
        body: "The calendar is intended to be updated by the school team as dates are confirmed.",
        items: [
          {
            title: "Examinations",
            body: "Term, selection and board examination dates will be published when confirmed.",
          },
          {
            title: "School events",
            body: "Assemblies, programmes, seminars and other school events.",
          },
          {
            title: "Holidays & closures",
            body: "Official holidays and any school closure notices.",
            href: "/notices",
            label: "Check official notices",
          },
        ],
      },
    ],
  },
  bn: {
    kicker: "আগাম পরিকল্পনা",
    title: "এক নজরে শিক্ষাবর্ষের গুরুত্বপূর্ণ তারিখ।",
    intro:
      "শিক্ষাবর্ষের ক্যালেন্ডারে গুরুত্বপূর্ণ তারিখ, বিদ্যালয়ের অনুষ্ঠান, পরীক্ষা ও ছুটির তথ্য শিক্ষার্থী ও পরিবারের জন্য এক জায়গায় রাখা হবে।",
    note: "তারিখ পরিবর্তিত হতে পারে। সর্বশেষ নিশ্চিত তথ্যের জন্য অফিসিয়াল নোটিশ অনুসরণ করুন।",
    sections: [
      {
        title: "ক্যালেন্ডার ও গুরুত্বপূর্ণ তারিখ",
        body: "তারিখ নিশ্চিত হওয়ার সঙ্গে সঙ্গে বিদ্যালয় কর্তৃপক্ষ এই ক্যালেন্ডার হালনাগাদ করবে।",
        items: [
          {
            title: "পরীক্ষা",
            body: "টার্ম, নির্বাচনী ও বোর্ড পরীক্ষার তারিখ নিশ্চিত হলে প্রকাশ করা হবে।",
          },
          {
            title: "বিদ্যালয়ের অনুষ্ঠান",
            body: "সমাবেশ, অনুষ্ঠান, সেমিনার ও অন্যান্য কার্যক্রম।",
          },
          {
            title: "ছুটি ও বন্ধ",
            body: "সরকারি ছুটি এবং বিদ্যালয় বন্ধের বিজ্ঞপ্তি।",
            href: "/notices",
            label: "অফিশিয়াল নোটিশ দেখুন",
          },
        ],
      },
    ],
  },
} as const;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale === "bn" ? "bn" as const : "en" as const;
  return publicPageMetadata({ locale, path: "calendar", title: "Academic Calendar", titleBn: "একাডেমিক ক্যালেন্ডার", description: "View important academic dates and events at KCMSC.", descriptionBn: "কেসিএমএসসির গুরুত্বপূর্ণ একাডেমিক তারিখ ও অনুষ্ঠান দেখুন।" });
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
        image="/kcmsc/media/IMG-20230807-WA0034.jpg"
        imageAlt="Students at a school fair"
        position="50% 40%"
        kicker={t.kicker}
        title={t.title}
        body={t.intro}
        actions={<a href="#calendar" className="h2-pill is-light">{bn ? "ক্যালেন্ডার দেখুন" : "View calendar"} <span aria-hidden="true">↓</span></a>}
      />

      <section id="calendar" className="h2-section">
        <div className="h2-wrap">
          <AcademicCalendar locale={locale} />
          <p className="h2-caption">{t.note}</p>
        </div>
      </section>

      <section className="h2-section is-tint">
        <div className="h2-wrap">
          <h2 className="h2-title">{section.title}</h2>
          <p className="h2-muted">{section.body}</p>
          <div className="h2-cards is-three">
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
