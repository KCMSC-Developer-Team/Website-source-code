import { publicPageMetadata } from "@/lib/seo";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary, isLocale, type Locale } from "@/i18n/config";
import { prisma } from "@/lib/db";
import { Reveal } from "@/components/home/Reveal";
import { SubHero } from "@/components/home/SubHero";
import { syllabusGroups } from "@/content/syllabus";
import { publicFileExists } from "@/lib/public-file";
import "@/components/home/home.css";

type Entry = {
  year: string;
  category: string;
  title: string;
  details: string;
};

async function getAchievementEntries(
  locale: Locale,
  fallback: Entry[],
): Promise<Entry[]> {
  try {
    const rows = await prisma.achievement.findMany({
      orderBy: [{ year: "desc" }, { createdAt: "desc" }],
    });

    if (rows.length === 0) return fallback;

    return rows.map((row) => ({
      year: String(row.year),
      category: row.category,
      title: locale === "bn" ? row.titleBn : row.titleEn,
      details: locale === "bn" ? row.descriptionBn : row.descriptionEn,
    }));
  } catch {
    return fallback;
  }
}

/* =========================================================
   LOCALIZED COPY
========================================================= */

const copy = {
  en: {
    kicker: "Academics",
    heroTitle: "Learning has more than one measure.",
    heroBody:
      "From the first classroom to board examinations, K C Model School & College gives students a structured academic path while leaving room for curiosity, competition and growth.",
    heroNote: "Play Group → Grade XII · Bangla & English Versions",
    heroAlt: "Students learning in a K C Model School & College classroom",
    explore: "Explore the academic journey",
    admissions: "Admissions",

    overview: "At a glance",

    students: "Students",
    studentsDetail: "2025 enrollment",

    bangla: "Bangla Version",
    banglaDetail: "1,240 students · 53%",

    english: "English Version",
    englishDetail: "1,096 students · 47%",

    structure: "Academic structure",
    structureTitle: "A clear route through every stage.",
    structureBody:
      "Junior and Senior Wings give each stage of school its own rhythm, while keeping the full academic journey connected.",

    junior: "Junior Wing",
    juniorEyebrow: "Play Group · Primary",
    juniorBody:
      "The foundation years focus on building confident learners through Pre-Primary and Primary education.",
    juniorClasses: "Pre-Primary & Primary",
    juniorStaff: "76 teachers",

    senior: "Senior Wing",
    seniorEyebrow: "Secondary · Higher Secondary",
    seniorBody:
      "Students progress through Secondary and Higher Secondary education with a stronger focus on subject depth and examination readiness.",
    seniorClasses: "Secondary & Higher Secondary",
    seniorStaff: "22 Lecturers · 20 Senior Teachers · 22 Assistant Teachers",

    classroomKicker: "Inside the classroom",
    classroomTitle: "The daily work behind the results.",
    classroomBody:
      "Academic life is built through ordinary days: lessons, questions, practice, feedback and the steady progression from one class to the next.",
    classroomAlt: "KCMSC students in a classroom",

    journeyKicker: "The academic journey",
    journeyTitle: "From Play Group to Grade XII.",
    journeyBody:
      "A connected sequence of stages helps students understand where they are and what comes next.",

    schoolHours: "School hours",
    schoolHoursValue: "7:45 AM – 2:30 PM",
    schoolHoursDetail: "Sunday – Thursday",

    resultsKicker: "Academic results",
    resultsTitle: "Results, with the context around them.",
    resultsBody:
      "The 2024 SSC and HSC results show a strong examination record, but they are only one part of the wider academic story.",

    appeared: "Appeared",
    passed: "Passed",
    gpa5: "GPA 5",
    passRate: "Pass rate",
    resultNote: "2024 academic results",

    curriculumKicker: "Curriculum",
    curriculumTitle: "One national curriculum, two language versions.",
    curriculumBody:
      "KCMSC follows the National Curriculum across its academic structure and offers both Bangla and English Versions.",

    curriculumItems: [
      ["01", "National Curriculum", "Play Group through Grade XII."],
      ["02", "Bangla Version", "1,240 students in 2025."],
      ["03", "English Version", "1,096 students in 2025."],
      [
        "04",
        "Continuous progression",
        "Junior and Senior Wings connect the journey.",
      ],
    ],

    beyondKicker: "Beyond the classroom",
    beyondTitle: "Achievement is part of academic life too.",
    beyondBody:
      "Olympiads, competitions, scholarships and institutional recognition give students opportunities to apply what they learn and build confidence beyond routine examinations.",

    highlights: "Recent highlights",

    noEntries: "Achievement records will appear here as they are published.",

    allAchievements: "All achievement records",

    studentLife: "Student life",
  },

  bn: {
    kicker: "শিক্ষাব্যবস্থা",
    heroTitle: "শেখার মাপ শুধু ফলাফলে নয়।",
    heroBody:
      "প্রথম শ্রেণিকক্ষ থেকে বোর্ড পরীক্ষা পর্যন্ত K C Model School & College শিক্ষার্থীদের একটি সুসংগঠিত শিক্ষার পথ দেয়, যেখানে কৌতূহল, প্রতিযোগিতা ও বিকাশেরও জায়গা থাকে।",
    heroNote: "প্লে গ্রুপ → দ্বাদশ শ্রেণি · বাংলা ও ইংরেজি ভার্সন",
    heroAlt: "কেসিএমএসসির শ্রেণিকক্ষে শিক্ষার্থীরা",
    explore: "শিক্ষাব্যবস্থা দেখুন",
    admissions: "ভর্তি",

    overview: "এক নজরে",

    students: "শিক্ষার্থী",
    studentsDetail: "২০২৫ সালের তথ্য",

    bangla: "বাংলা ভার্সন",
    banglaDetail: "১,২৪০ শিক্ষার্থী · ৫৩%",

    english: "ইংরেজি ভার্সন",
    englishDetail: "১,০৯৬ শিক্ষার্থী · ৪৭%",

    structure: "শিক্ষাব্যবস্থা কাঠামো",
    structureTitle: "প্রতিটি ধাপের জন্য একটি পরিষ্কার পথ।",
    structureBody:
      "Junior ও Senior Wing শিক্ষার প্রতিটি ধাপকে নিজস্ব কাঠামো দেয় এবং পুরো শিক্ষাযাত্রাকে একটি ধারাবাহিকতায় রাখে।",

    junior: "Junior Wing",
    juniorEyebrow: "Play Group · Primary",
    juniorBody:
      "প্রি-প্রাইমারি ও প্রাইমারি পর্যায়ে শিক্ষার্থীদের আত্মবিশ্বাসী ও কৌতূহলী শিক্ষার্থী হিসেবে গড়ে তোলার ভিত্তি তৈরি করা হয়।",
    juniorClasses: "Pre-Primary ও Primary",
    juniorStaff: "৭৬ জন শিক্ষক",

    senior: "Senior Wing",
    seniorEyebrow: "Secondary · Higher Secondary",
    seniorBody:
      "Secondary ও Higher Secondary পর্যায়ে বিষয়ভিত্তিক জ্ঞান এবং পরীক্ষার প্রস্তুতির দিকে আরও গভীরভাবে এগিয়ে যায় শিক্ষার্থীরা।",
    seniorClasses: "Secondary ও Higher Secondary",
    seniorStaff: "২২ Lecturer · ২০ Senior Teacher · ২২ Assistant Teacher",

    classroomKicker: "শ্রেণিকক্ষের ভেতরে",
    classroomTitle: "ফলাফলের পেছনের প্রতিদিনের কাজ।",
    classroomBody:
      "শিক্ষাব্যবস্থা তৈরি হয় প্রতিদিনের ছোট ছোট কাজ দিয়ে: পাঠ, প্রশ্ন, অনুশীলন, feedback এবং এক শ্রেণি থেকে পরের শ্রেণিতে ধারাবাহিক অগ্রগতি।",
    classroomAlt: "কেসিএমএসসির শিক্ষার্থীরা শ্রেণিকক্ষে",

    journeyKicker: "শিক্ষাব্যবস্থা যাত্রা",
    journeyTitle: "Play Group থেকে Grade XII।",
    journeyBody:
      "ধারাবাহিক ধাপগুলো শিক্ষার্থীদের বর্তমান অবস্থান এবং পরবর্তী গন্তব্য দুটোই বুঝতে সাহায্য করে।",

    schoolHours: "স্কুলের সময়",
    schoolHoursValue: "সকাল ৭:৪৫ – দুপুর ২:৩০",
    schoolHoursDetail: "রবিবার – বৃহস্পতিবার",

    resultsKicker: "শিক্ষাব্যবস্থা ফলাফল",
    resultsTitle: "ফলাফল, তার প্রেক্ষাপটসহ।",
    resultsBody:
      "২০২৪ সালের SSC ও HSC ফলাফল শক্তিশালী পরীক্ষার রেকর্ড দেখায়, তবে এটি পুরো শিক্ষাযাত্রার কেবল একটি অংশ।",

    appeared: "পরীক্ষার্থী",
    passed: "উত্তীর্ণ",
    gpa5: "GPA 5",
    passRate: "পাসের হার",
    resultNote: "২০২৪ সালের ফলাফল",

    curriculumKicker: "শিক্ষাক্রম",
    curriculumTitle: "একটি জাতীয় শিক্ষাক্রম, দুটি ভাষা ভার্সন।",
    curriculumBody:
      "KCMSC তার শিক্ষাব্যবস্থায় জাতীয় শিক্ষাক্রম অনুসরণ করে এবং বাংলা ও ইংরেজি উভয় ভার্সনে শিক্ষা প্রদান করে।",

    curriculumItems: [
      ["০১", "জাতীয় শিক্ষাক্রম", "Play Group থেকে Grade XII পর্যন্ত।"],
      ["০২", "বাংলা ভার্সন", "২০২৫ সালে ১,২৪০ শিক্ষার্থী।"],
      ["০৩", "ইংরেজি ভার্সন", "২০২৫ সালে ১,০৯৬ শিক্ষার্থী।"],
      [
        "০৪",
        "ধারাবাহিক অগ্রগতি",
        "Junior ও Senior Wing পুরো যাত্রাকে যুক্ত রাখে।",
      ],
    ],

    beyondKicker: "শ্রেণিকক্ষের বাইরেও",
    beyondTitle: "অর্জনও শিক্ষাজীবনের অংশ।",
    beyondBody:
      "অলিম্পিয়াড, প্রতিযোগিতা, বৃত্তি ও প্রাতিষ্ঠানিক স্বীকৃতি শিক্ষার্থীদের শেখা বিষয়গুলো বাস্তবে প্রয়োগ এবং শ্রেণিকক্ষের বাইরেও আত্মবিশ্বাস তৈরি করার সুযোগ দেয়।",

    highlights: "সাম্প্রতিক অর্জন",

    noEntries: "প্রকাশিত হলে অর্জনের তথ্য এখানে দেখা যাবে।",

    allAchievements: "সব অর্জনের তথ্য",

    studentLife: "শিক্ষাজীবন",
  },
} as const;

/* =========================================================
   ACADEMIC JOURNEY
========================================================= */

const classes = [
  ["Play Group", "3.5–4.5 years"],
  ["Nursery / KG", "4.5–5.5 years"],
  ["Class 1", "5.5–6.5 years"],
  ["Class 2", "6.5–7.5 years"],
  ["Class 3", "7.5–8.5 years"],
  ["Class 4", "8.5–9.5 years"],
  ["Class 5", "9.5–10.5 years"],
  ["Class 6–8", "Junior / secondary progression"],
  ["Class 9–10", "Secondary"],
  ["Class 11–12", "Higher Secondary"],
] as const;

/* =========================================================
   RESULTS
========================================================= */

const results = [
  {
    exam: "SSC",
    year: "2024",
    appeared: "130",
    passed: "128",
    rate: 98.48,
    gpa: "67",
  },
  {
    exam: "HSC",
    year: "2024",
    appeared: "47",
    passed: "47",
    rate: 100,
    gpa: "13",
  },
] as const;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale === "bn" ? "bn" as const : "en" as const;
  return publicPageMetadata({ locale, path: "academics", title: "Academics", titleBn: "শিক্ষাব্যবস্থা", description: "Explore academic programmes, curriculum, and learning resources at KCMSC.", descriptionBn: "কেসিএমএসসির শিক্ষা কার্যক্রম, পাঠ্যক্রম ও শিক্ষা সংস্থান জানুন।" });
}

export default async function AcademicsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  if (!isLocale((await params).locale)) notFound();

  const locale: Locale = (await params).locale as Locale;
  const t = copy[locale];
  const dict = getDictionary(locale);

  const entries = await getAchievementEntries(
    locale,
    dict.achievementsPage.entries,
  );

  const featuredEntries = entries.slice(0, 4);

  const glance = [
    { value: "2,336", label: t.students, detail: t.studentsDetail },
    { value: "53%", label: t.bangla, detail: t.banglaDetail },
    { value: "47%", label: t.english, detail: t.englishDetail },
    { value: "2", label: t.structure, detail: "Junior + Senior" },
  ];

  const wings = [
    {
      number: "01",
      title: t.junior,
      eyebrow: t.juniorEyebrow,
      body: t.juniorBody,
      classes: t.juniorClasses,
      staff: t.juniorStaff,
      image: "/kcmsc/media/IMG-20230807-WA0029.jpg",
      alt: "Young KCMSC students at an educational aids fair",
    },
    {
      number: "02",
      title: t.senior,
      eyebrow: t.seniorEyebrow,
      body: t.seniorBody,
      classes: t.seniorClasses,
      staff: t.seniorStaff,
      image: "/kcmsc/media/vibrant_student_life.jpg",
      alt: "Senior KCMSC students together at school",
    },
  ];

  const bn = locale === "bn";

  const head = (kicker: string, title: string, body: string) => (
    <div className="h2-head">
      <div>
        <p className="h2-kicker">{kicker}</p>
        <h2 className="h2-title">{title}</h2>
      </div>
      <p>{body}</p>
    </div>
  );

  // Only link to syllabus PDFs that are really on the server.
  const syllabus = syllabusGroups
    .map((group) => ({ ...group, items: group.items.filter((item) => publicFileExists(item.href)) }))
    .filter((group) => group.items.length > 0);

  return (
    <div className="kc-homepage kc-home2" data-no-reveal>
      <SubHero
        image="/kcmsc/media/team3.jpg"
        imageAlt="KCMSC students working together in the school courtyard"
        position="50% 53%"
        kicker={t.kicker}
        title={t.heroTitle}
        body={t.heroBody}
        actions={
          <>
            <a href="#journey" className="h2-pill is-light">{t.explore}</a>
            <Link href={`/${locale}/admissions`} className="h2-pill is-outline">{t.admissions}</Link>
          </>
        }
      />

      <section className="h2-section">
        <div className="h2-wrap">
          <p className="h2-kicker">{t.overview}</p>
          <p className="h2-caption">{t.heroNote}</p>
          <dl className="h2-stats is-four">
            {glance.map((item) => (
              <div key={item.label}><dt>{item.label}<br />{item.detail}</dt><dd>{item.value}</dd></div>
            ))}
          </dl>
        </div>
      </section>

      <section className="h2-section is-tint">
        <div className="h2-wrap">
          {head(t.structure, t.structureTitle, t.structureBody)}
          <div className="h2-cards is-flush">
            {wings.map((wing, index) => (
              <Reveal key={wing.number} delay={index * 100} className="h2-card h2-photo-card">
                <div className="h2-media">
                  <Image src={wing.image} alt={wing.alt} fill sizes="(min-width: 640px) 560px, 100vw" />
                </div>
                <p className="h2-tag">{wing.eyebrow}</p>
                <h3>{wing.title}</h3>
                <p>{wing.body}</p>
                <dl className="h2-facts">
                  <div><dt>{bn ? "শ্রেণি" : "Classes"}</dt><dd>{wing.classes}</dd></div>
                  <div><dt>{bn ? "শিক্ষক" : "Teaching staff"}</dt><dd>{wing.staff}</dd></div>
                </dl>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="h2-section is-dark">
        <Reveal className="h2-wrap h2-split is-middle">
          <div>
            <p className="h2-kicker">{t.classroomKicker}</p>
            <h2 className="h2-title">{t.classroomTitle}</h2>
            <p className="h2-muted">{t.classroomBody}</p>
            <dl className="h2-facts">
              <div><dt>{t.schoolHours}</dt><dd>{t.schoolHoursValue}</dd></div>
              <div><dt>{bn ? "দিন" : "Days"}</dt><dd>{t.schoolHoursDetail}</dd></div>
            </dl>
          </div>
          <div className="h2-media h2-portrait">
            <Image src="/kcmsc/media/vibrant_art_culture.jpg" alt={t.classroomAlt} fill sizes="(min-width: 900px) 40vw, 100vw" />
          </div>
        </Reveal>
      </section>

      <section id="journey" className="h2-section">
        <div className="h2-wrap h2-split">
          <div>
            <p className="h2-kicker">{t.journeyKicker}</p>
            <h2 className="h2-title">{t.journeyTitle}</h2>
            <p className="h2-muted">{t.journeyBody}</p>
          </div>
          <ol className="h2-ladder">
            {classes.map(([name, age], index) => (
              <li key={name}>
                <span className="h2-num">{String(index + 1).padStart(2, "0")}</span>
                <strong>{name}</strong>
                <em>{age}</em>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="results" className="h2-section is-tint">
        <div className="h2-wrap">
          {head(t.resultsKicker, t.resultsTitle, t.resultsBody)}
          <div className="h2-cards is-flush">
            {results.map((result, index) => (
              <Reveal key={result.exam} delay={index * 100} className="h2-card">
                <p className="h2-tag">{result.year}</p>
                <div className="h2-result">
                  <h3>{result.exam}</h3>
                  <p><strong>{result.rate}%</strong>{t.passRate}</p>
                </div>
                <dl className="h2-stats">
                  <div><dt>{t.appeared}</dt><dd>{result.appeared}</dd></div>
                  <div><dt>{t.passed}</dt><dd>{result.passed}</dd></div>
                  <div><dt>{t.gpa5}</dt><dd>{result.gpa}</dd></div>
                </dl>
              </Reveal>
            ))}
          </div>
          <p className="h2-caption">{t.resultNote}</p>
        </div>
      </section>

      <section className="h2-section">
        <div className="h2-wrap">
          {head(t.curriculumKicker, t.curriculumTitle, t.curriculumBody)}
          <div className="h2-cards is-four is-flush">
            {t.curriculumItems.map(([number, title, body]) => (
              <div key={number} className="h2-card">
                <span className="h2-num">{number}</span>
                <h3>{title}</h3>
                <p>{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="h2-section is-tint" aria-label={bn ? "সিলেবাস" : "Syllabus"}>
        <div className="h2-wrap">
          {head(
            bn ? "সিলেবাস" : "Syllabus",
            bn ? "একাডেমিক সিলেবাস ২০২৫।" : "Academic syllabus 2025.",
            bn ? "প্রতিটি শ্রেণির সিলেবাস বাংলা বা ইংরেজি ভার্সনে ডাউনলোড করুন।" : "Download the syllabus for each class, in the Bangla or English Version.",
          )}
          {syllabus.length === 0 ? (
            <p className="h2-empty">{bn ? "সিলেবাসের ফাইল এখনো আপলোড করা হয়নি।" : "The syllabus files have not been uploaded yet."}</p>
          ) : (
            <div className="h2-cards is-flush">
              {syllabus.map((group) => (
                <div key={group.id} className="h2-card">
                  <h3>{bn ? group.titleBn : group.titleEn}</h3>
                  <ul className="h2-files">
                    {group.items.map((item) => (
                      <li key={item.href}>
                        <a href={item.href} download>
                          {bn ? item.labelBn : item.label}
                          <span aria-hidden="true">↓</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="h2-section">
        <div className="h2-wrap">
          {head(t.beyondKicker, t.beyondTitle, t.beyondBody)}
          <div className="h2-split">
            <div>
              <div className="h2-media h2-portrait">
                <Image src="/kcmsc/media/team1.jpg" alt={bn ? "কেসিএমএসসির ক্রীড়া দল" : "A KCMSC sports team"} fill sizes="(min-width: 900px) 55vw, 100vw" />
              </div>
              <p className="h2-caption">{bn ? "শেখার সুযোগ শ্রেণিকক্ষের বাইরেও আছে।" : "Another classroom begins beyond the classroom."}</p>
            </div>
            <div>
              <p className="h2-kicker">{t.highlights}</p>
              {featuredEntries.length ? (
                <ul className="h2-records">
                  {featuredEntries.map((entry) => (
                    <li key={`${entry.year}-${entry.title}`}>
                      <small>{entry.year} · {entry.category}</small>
                      <strong>{entry.title}</strong>
                      <p>{entry.details}</p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="h2-muted">{t.noEntries}</p>
              )}
              <p className="h2-caption">{entries.length} {bn ? "টি প্রকাশিত রেকর্ড" : "published records"}</p>
              <Link href={`/${locale}/achievements`} className="h2-link">{t.allAchievements} ↗</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="h2-section is-dark">
        <div className="h2-wrap">
          <p className="h2-kicker">K C Model School &amp; College</p>
          <h2 className="h2-title">{bn ? "ফলাফলের পেছনের শিক্ষাজীবনও দেখুন।" : "See the school life behind the results."}</h2>
          <p className="h2-muted">{bn ? "শ্রেণিকক্ষ, প্রতিযোগিতা, বন্ধুত্ব ও প্রতিদিনের অভিজ্ঞতাই একটি পূর্ণ শিক্ষাজীবনের অংশ।" : "Classrooms, competitions, friendships and everyday experiences are all part of the academic journey."}</p>
          <div className="h2-buttons">
            <Link href={`/${locale}/student-life`} className="h2-pill is-light">{t.studentLife}</Link>
            <Link href={`/${locale}/admissions`} className="h2-pill is-outline">{t.admissions}</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
