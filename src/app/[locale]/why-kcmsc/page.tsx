import { publicPageMetadata } from "@/lib/seo";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { Reveal } from "@/components/home/Reveal";
import "@/components/home/home.css";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale === "bn" ? "bn" as const : "en" as const;
  return publicPageMetadata({ locale, path: "why-kcmsc", title: "Why Choose KCMSC", titleBn: "কেন কেসিএমএসসি", description: "Learn why families choose K C Model School & College.", descriptionBn: "পরিবার কেন কে সি মডেল স্কুল অ্যান্ড কলেজ বেছে নেয় জানুন।" });
}

export default async function WhyKcmscPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;

  if (!isLocale(rawLocale)) notFound();

  const locale: Locale = rawLocale;
  const bn = locale === "bn";

  const facts = bn
    ? [{ label: "শিক্ষার পরিসর", value: "প্লে গ্রুপ – দ্বাদশ" }, { label: "পাঠ্যক্রম", value: "বাংলা ও ইংরেজি ভার্সন" }, { label: "অবস্থান", value: "দক্ষিণখান, ঢাকা" }]
    : [{ label: "Learning span", value: "Play Group – Grade XII" }, { label: "Curriculum", value: "Bangla & English Versions" }, { label: "Location", value: "Dakshinkhan, Dhaka" }];

  const journey = bn
    ? [
        { n: "01", image: "/kcmsc/media/IMG-20230807-WA0029.jpg", title: "শুরুর বছরগুলো", body: "Play Group থেকে প্রাথমিক পর্যায়: কৌতূহল, ভাষা, সংখ্যা ও শেখার অভ্যাস গড়ে তোলার ভিত্তি।", href: "/academics", link: "একাডেমিক কাঠামো দেখুন" },
        { n: "02", image: "/kcmsc/media/vibrant_art_culture.jpg", title: "মাধ্যমিক পর্যায়", body: "বিষয়ভিত্তিক শেখা, নিয়মিত অনুশীলন এবং শিক্ষার্থীদের আগ্রহ ও সক্ষমতা বিকাশের সময়।", href: "/academics", link: "শিক্ষার ধাপগুলো জানুন" },
        { n: "03", image: "/kcmsc/facilities/chemistry-lab.png", title: "উচ্চমাধ্যমিক পর্যায়", body: "Grade XI–XII-তে উচ্চশিক্ষা ও পরবর্তী পথের জন্য বিষয়ভিত্তিক প্রস্তুতি।", href: "/admissions", link: "ভর্তি-সংক্রান্ত তথ্য" },
      ]
    : [
        { n: "01", image: "/kcmsc/media/IMG-20230807-WA0029.jpg", title: "The early years", body: "From Play Group through primary learning, children begin building language, numeracy, curiosity and the habits that support future learning.", href: "/academics", link: "Explore the academic structure" },
        { n: "02", image: "/kcmsc/media/vibrant_art_culture.jpg", title: "The secondary years", body: "Subject-based learning, regular practice and room for students to develop their interests and capabilities.", href: "/academics", link: "Understand the learning stages" },
        { n: "03", image: "/kcmsc/facilities/chemistry-lab.png", title: "Higher secondary", body: "Grades XI–XII offer the next stage of subject-focused study and preparation for further education.", href: "/admissions", link: "Find admission information" },
      ];
  const pathways = bn
    ? [
        { n: "A", image: "/kcmsc/facilities/students_at_library.jpg", title: "শেখার জন্য উপযোগী স্থান", body: "শ্রেণিকক্ষ, বিজ্ঞান ও কম্পিউটার ল্যাব এবং লাইব্রেরি প্রতিদিনের শেখার বিভিন্ন প্রয়োজনকে সহায়তা করে।", href: "/facilities", link: "ক্যাম্পাস ও সুবিধা" },
        { n: "B", image: "/kcmsc/media/team2.jpg", title: "শ্রেণিকক্ষের বাইরেও শেখা", body: "ক্লাব, সহশিক্ষা কার্যক্রম ও শিক্ষার্থীদের উদ্যোগ আগ্রহকে কাজে লাগানোর সুযোগ তৈরি করে।", href: "/student-life", link: "শিক্ষাজীবন আবিষ্কার করুন" },
        { n: "C", image: "/kcmsc/facilities/rooftop_garden.jpg", title: "মানুষ ও দিকনির্দেশনা", body: "শিক্ষক, নেতৃত্ব ও স্কুলের সহায়ক পরিবেশ শিক্ষার্থীদের দৈনন্দিন অভিজ্ঞতার গুরুত্বপূর্ণ অংশ।", href: "/leadership-messages", link: "প্রতিষ্ঠানের নেতৃত্ব সম্পর্কে জানুন" },
      ]
    : [
        { n: "A", image: "/kcmsc/facilities/students_at_library.jpg", title: "Spaces made for learning", body: "Classrooms, science and computer laboratories, and library facilities support different needs throughout the school day.", href: "/facilities", link: "Explore campus and facilities" },
        { n: "B", image: "/kcmsc/media/team2.jpg", title: "Learning beyond lessons", body: "Clubs, co-curricular activities and student initiatives give interests a place to grow beyond the timetable.", href: "/student-life", link: "Discover student life" },
        { n: "C", image: "/kcmsc/facilities/rooftop_garden.jpg", title: "People and guidance", body: "Teachers, school leadership and a supportive environment are important parts of a student’s everyday experience.", href: "/leadership-messages", link: "Meet the school’s leadership" },
      ];
  return (
    <div className="kc-homepage kc-home2" data-no-reveal>
      <section className="h2-hero is-sub is-long">
        <Image src="/kcmsc/hero/kcmsc-building.jpg" alt="K C Model School & College building" fill priority sizes="100vw" />
        <div className="h2-wrap h2-hero-inner">
          <div>
            <p className="h2-hero-kicker">{bn ? "কেন KCMSC · আমাদের শিক্ষাযাত্রা" : "Why KCMSC · Our learning journey"}</p>
            <h1>{bn ? "শেখার প্রতিটি ধাপে, সম্ভাবনার আরও কাছে।" : "A school journey shaped by learning, discovery and possibility."}</h1>
          </div>
          <div className="h2-hero-side">
            <p>{bn ? "প্লে গ্রুপ থেকে দ্বাদশ শ্রেণি পর্যন্ত বাংলা ও ইংরেজি ভার্সনে জাতীয় শিক্ষাক্রম অনুসরণ করে KCMSC শিক্ষার্থীদের শেখার ধারাবাহিক যাত্রায় সঙ্গী হয়।" : "From Play Group to Grade XII, KCMSC serves learners through Bangla and English Versions of the National Curriculum, connecting each stage of school life to the next."}</p>
            <div className="h2-buttons">
              <Link href={`/${locale}/academics`} className="h2-pill is-light">{bn ? "একাডেমিক কাঠামো দেখুন" : "Explore academics"}</Link>
              <Link href={`/${locale}/admissions`} className="h2-pill is-outline">{bn ? "ভর্তি তথ্য" : "Admissions information"}</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="h2-section">
        <Reveal className="h2-wrap h2-split">
          <div>
            <p className="h2-tag">{bn ? "আমাদের দৃষ্টিভঙ্গি" : "The KCMSC approach"}</p>
            <h2 className="h2-big">{bn ? "প্রতিটি পর্যায়ের নিজস্ব প্রয়োজন আছে।" : "Every stage brings a different kind of growth."}</h2>
            <p className="h2-muted">{bn ? "শিশুরা বড় হওয়ার সঙ্গে সঙ্গে তাদের শেখার ধরন, বিষয় ও দায়িত্ব বদলায়। তাই পরিবারগুলোর জন্য একাডেমিক ধাপ, ক্যাম্পাসের পরিবেশ এবং শিক্ষাজীবনের সুযোগগুলো একসঙ্গে বোঝা গুরুত্বপূর্ণ।" : "As students grow, their learning needs, subjects and responsibilities change. Families should be able to understand the academic stages alongside the spaces, people and experiences that shape school life."}</p>
            <p className="h2-muted">{bn ? "এই পৃষ্ঠাটি KCMSC-এর বিদ্যমান বিভাগগুলোর সঙ্গে পরিচয় করিয়ে দেয়, যাতে প্রয়োজনীয় তথ্যের জন্য আলাদা আলাদা জায়গায় খুঁজতে না হয়।" : "This guide brings together the school’s existing information so families can move naturally from an overview to the details that matter to them."}</p>
          </div>
          <div>
            <p className="h2-closing">{bn ? "শুধু একটি শ্রেণি নয়, শিক্ষার ধারাবাহিক পথ।" : "Not just the next class. A connected path through school."}</p>
            <dl className="h2-identity is-text">
              {facts.map((fact) => (
                <div key={fact.label}><dt>{fact.label}</dt><dd>{fact.value}</dd></div>
              ))}
            </dl>
          </div>
        </Reveal>
      </section>

      <section className="h2-section is-dark">
        <div className="h2-wrap">
          <div className="h2-head">
            <div>
              <p className="h2-kicker">{bn ? "০১ · শিক্ষার ধাপ" : "01 · The learning journey"}</p>
              <h2 className="h2-title">{bn ? "শুরু থেকে পরবর্তী গন্তব্য।" : "From first steps to what comes next."}</h2>
            </div>
            <p>
              {bn ? "প্রতিটি পর্যায় সম্পর্কে বিস্তারিত জানতে একাডেমিক পৃষ্ঠায় যান।" : "Explore the stages of learning in more detail on the academics page."}{" "}
              <Link href={`/${locale}/academics`} className="h2-inline-link">{bn ? "একাডেমিক বিভাগ" : "Academics"} ↗</Link>
            </p>
          </div>
          <ol className="h2-programs">
            {journey.map((item) => (
              <li key={item.n}>
                <Reveal className="h2-program">
                  <div>
                    <h3><span>{item.n}</span>{item.title}</h3>
                    <p>{item.body}</p>
                    <Link href={`/${locale}${item.href}`} className="h2-inline-link">{item.link} ↗</Link>
                  </div>
                  <div className="h2-media">
                    <Image src={item.image} alt="" fill sizes="(min-width: 900px) 260px, 100vw" />
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="h2-section is-tint">
        <div className="h2-wrap">
          <div className="h2-head">
            <div>
              <p className="h2-kicker">{bn ? "০২ · স্কুলজীবনের পরিসর" : "02 · The wider school experience"}</p>
              <h2 className="h2-title">{bn ? "শেখা শ্রেণিকক্ষেই শেষ হয় না।" : "Learning happens beyond the classroom."}</h2>
            </div>
            <p>{bn ? "ক্যাম্পাসের স্থান, সহশিক্ষা কার্যক্রম এবং মানুষের সঙ্গে পরিচিত হোন।" : "The campus, co-curricular activities and school community all contribute to a student’s experience."}</p>
          </div>
          <div className="h2-cards is-three is-flush">
            {pathways.map((item, index) => (
              <Reveal key={item.n} delay={index * 100} className="h2-card h2-photo-card">
                <div className="h2-media">
                  <Image src={item.image} alt="" fill sizes="(min-width: 640px) 360px, 100vw" />
                </div>
                <span className="h2-num">{item.n}</span>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
                <Link href={`/${locale}${item.href}`} className="h2-link">{item.link} ↗</Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="h2-section is-dark">
        <div className="h2-wrap">
          <p className="h2-kicker">{bn ? "পরিবারের জন্য পরবর্তী ধাপ" : "For families"}</p>
          <h2 className="h2-title">{bn ? "আপনার প্রয়োজনীয় তথ্য এখান থেকেই খুঁজে নিন।" : "Find the information you need to take the next step."}</h2>
          <p className="h2-muted">{bn ? "ভর্তি, স্কুলের সঙ্গে যোগাযোগ এবং সাম্প্রতিক ঘোষণার জন্য সংশ্লিষ্ট বিভাগে যান।" : "Continue to admissions, contact the school, or check official notices for current information."}</p>
          <div className="h2-buttons">
            <Link href={`/${locale}/admissions`} className="h2-pill is-light">{bn ? "ভর্তি" : "Admissions"}</Link>
            <Link href={`/${locale}/notices`} className="h2-pill is-outline">{bn ? "নোটিশ" : "Official notices"}</Link>
            <Link href={`/${locale}/contact`} className="h2-pill is-outline">{bn ? "যোগাযোগ" : "Contact"}</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
