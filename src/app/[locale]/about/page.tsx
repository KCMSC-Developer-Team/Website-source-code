import { publicPageMetadata } from "@/lib/seo";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary, isLocale, type Locale } from "@/i18n/config";
import { Reveal } from "@/components/home/Reveal";
import { aboutContent } from "@/content/about";
import "@/components/home/home.css";

type AboutPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale === "bn" ? "bn" as const : "en" as const;
  return publicPageMetadata({ locale, path: "about", title: "About KCMSC", titleBn: "কেসিএমএসসি সম্পর্কে", description: "Learn about KCMSC's history, mission, vision, and institutional values.", descriptionBn: "কেসিএমএসসির ইতিহাস, লক্ষ্য, আদর্শ ও প্রতিষ্ঠানের মূল্যবোধ জানুন।" });
}

export default async function AboutPage({ params }: AboutPageProps) {
  const { locale: rawLocale } = await params;

  if (!isLocale(rawLocale)) notFound();

  const locale: Locale = rawLocale;
  const dict = getDictionary(locale);
  const bn = locale === "bn";
  const c = aboutContent;

  const identity = [
    { label: "EIIN", value: "137368" },
    { label: bn ? "স্কুল কোড" : "School Code", value: "1417" },
    { label: bn ? "কলেজ কোড" : "College Code", value: "1290" },
  ];

  return (
    <div className="kc-homepage kc-home2" data-no-reveal>
      <section className="h2-hero is-sub">
        <Image src="/kcmsc/student-life/student_trip1.jpg" alt="K C Model School and College students and teachers on a trip" fill priority sizes="100vw" />
        <div className="h2-wrap h2-hero-inner">
          <h1>{bn ? "আমাদের পরিচয়" : "About KCMSC"}</h1>
          <div className="h2-hero-side">
            <p>{bn ? dict.about.body : c.intro}</p>
            <Link href={`/${locale}/about/leadership`} className="h2-pill is-light">
              {bn ? "নেতৃত্ব ও প্রশাসন" : "Meet our leadership"} <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>

      <section className="h2-section">
        <Reveal className="h2-wrap h2-split">
          <div>
            <p className="h2-tag">{bn ? "আমাদের কথা" : "Our story"}</p>
            <h2 className="h2-big">
              {bn ? "একটি বিদ্যালয়ের গল্প, শুরু থেকে আজ পর্যন্ত।" : "Building citizens for the 21st century, since 2014."}
            </h2>
            {c.story.map((paragraph) => (
              <p key={paragraph.slice(0, 24)} className="h2-muted">{paragraph}</p>
            ))}
          </div>
          <div>
            <div className="h2-media h2-portrait">
              <Image src="/kcmsc/hero/kcmsc-building.jpg" alt="K C Model School and College building" fill sizes="(min-width: 900px) 40vw, 100vw" />
            </div>
            <p className="h2-caption">{bn ? "একটি স্পষ্ট স্বপ্ন থেকে যাত্রা শুরু।" : "A school founded on a clear vision."}</p>
            <dl className="h2-stats">
              {c.storyFacts.map((fact) => (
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
              <p className="h2-kicker">{bn ? "শিক্ষা পরিবেশ" : "The learning environment"}</p>
              <h2 className="h2-title">
                {bn ? "যেখানে শিক্ষার্থীরা দর্শক নয়, অংশগ্রহণকারী।" : "Where students take part, not just watch."}
              </h2>
            </div>
            <p>{c.learning.intro}</p>
          </div>
          <ol className="h2-programs">
            {c.learning.items.map((item, index) => (
              <li key={item.title}>
                <Reveal className="h2-program">
                  <div>
                    <h3><span>0{index + 1}</span>{item.title}</h3>
                    <p>{item.text}</p>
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
        <div className="h2-wrap h2-cards is-flush">
          <Reveal className="h2-card h2-statement">
            <p className="h2-kicker">{bn ? "লক্ষ্য" : "Mission"}</p>
            <blockquote>“{bn ? dict.about.mission : c.mission}”</blockquote>
          </Reveal>
          <Reveal delay={100} className="h2-card h2-statement">
            <p className="h2-kicker">{bn ? "দৃষ্টিভঙ্গি" : "Vision"}</p>
            <blockquote>“{bn ? dict.about.vision : c.vision}”</blockquote>
          </Reveal>
        </div>
      </section>

      <section className="h2-section">
        <div className="h2-wrap">
          <p className="h2-kicker">{bn ? "আমাদের পথচলা" : "Growth with purpose"}</p>
          <h2 className="h2-title">{bn ? "ধীর, সুচিন্তিত ও টেকসই অগ্রগতি।" : "Steady, deliberate and built to last."}</h2>
          <div className="h2-cards is-three">
            {c.growth.map((item, index) => (
              <Reveal key={item.title} delay={index * 100} className="h2-card">
                <span className="h2-num">0{index + 1}</span>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="h2-section is-tint">
        <div className="h2-wrap h2-split">
          <div>
            <p className="h2-kicker">{bn ? "সামনের পথে" : "Looking ahead"}</p>
            <p className="h2-closing">{c.closing}</p>
          </div>
          <dl className="h2-identity">
            {identity.map((item) => (
              <div key={item.label}><dt>{item.label}</dt><dd>{item.value}</dd></div>
            ))}
          </dl>
        </div>
      </section>

      <section className="h2-section is-dark">
        <div className="h2-wrap">
          <p className="h2-kicker">{bn ? "আরও জানুন" : "Continue exploring"}</p>
          <h2 className="h2-title">
            {bn ? "শিক্ষা ও দৈনন্দিন কার্যক্রমের মাধ্যমে কেসিএমএসসিকে আরও কাছ থেকে দেখুন।" : "See KCMSC through its teaching and everyday school life."}
          </h2>
          <div className="h2-buttons">
            <Link href={`/${locale}/about/leadership`} className="h2-pill is-light">{bn ? "নেতৃত্ব ও প্রশাসন" : "Meet our leadership"}</Link>
            <Link href={`/${locale}/academics`} className="h2-pill is-outline">{bn ? "শিক্ষাব্যবস্থা" : "Academics"}</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
