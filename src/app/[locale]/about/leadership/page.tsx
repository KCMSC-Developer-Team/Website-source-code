import { publicPageMetadata } from "@/lib/seo";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary, isLocale, type Locale } from "@/i18n/config";
import { Reveal } from "@/components/home/Reveal";
import { PersonCard } from "@/components/leadership/PersonCard";
import { SubHero } from "@/components/home/SubHero";
import "@/components/home/home.css";
import { aboutContent } from "@/content/about";

type LeadershipPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale === "bn" ? "bn" as const : "en" as const;
  return publicPageMetadata({ locale, path: "about/leadership", title: "Leadership & Trustees", titleBn: "নেতৃত্ব ও ট্রাস্টি", description: "Meet KCMSC leadership, advisors, and trustees.", descriptionBn: "কেসিএমএসসির নেতৃত্ব, উপদেষ্টা ও ট্রাস্টি পরিচিতি।" });
}

export default async function LeadershipPage({ params }: LeadershipPageProps) {
  const { locale: rawLocale } = await params;

  if (!isLocale(rawLocale)) notFound();

  const locale: Locale = rawLocale;
  const dict = getDictionary(locale);
  const bn = locale === "bn";
  const c = aboutContent;

  return (
    <div className="kc-homepage kc-home2" data-no-reveal>
      <SubHero
        image="/kcmsc/media/20230123_124320.jpg"
        imageAlt="KCMSC administrators at a presentation in the school office"
        position="50% 35%"
        kicker={bn ? "নেতৃত্ব ও প্রশাসন" : "Leadership & administration"}
        title={bn ? "যাঁরা প্রতিষ্ঠানটিকে এগিয়ে নিচ্ছেন।" : "The people who guide KCMSC every day."}
        body={bn ? undefined : "Our chairman, principal, administrators, advisors and trustees, and the roles each of them plays."}
      />

      {/* Leaders */}
      <section className="h2-section">
        <div className="h2-wrap">
          <div className="h2-head">
            <div>
              <p className="h2-kicker">{bn ? "নেতৃত্ব" : "Leadership"}</p>
              <h2 className="h2-title">{bn ? "যাঁরা প্রতিষ্ঠানটির নেতৃত্ব দেন।" : "The people who lead the institution."}</h2>
            </div>
            <p>{c.leadershipIntro}</p>
          </div>
          <div className="h2-people is-three">
            {c.leaders.map((person, index) => (
              <Reveal key={person.name} delay={index * 100}>
                <PersonCard person={person} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Administration */}
      <section className="h2-section is-tint">
        <div className="h2-wrap">
          <div className="h2-head">
            <div>
              <p className="h2-kicker">{bn ? "প্রশাসন" : "Administration"}</p>
              <h2 className="h2-title">{bn ? "প্রশাসনিক দল।" : "Our administrative team."}</h2>
            </div>
          </div>
          <p className="h2-group">{bn ? "উপাধ্যক্ষ" : "Vice principals"}</p>
          <div className="h2-people is-three">
            {c.vicePrincipals.map((person, index) => (
              <Reveal key={person.name} delay={index * 100}>
                <PersonCard person={person} />
              </Reveal>
            ))}
          </div>
          <p className="h2-group">{bn ? "সমন্বয়কারী" : "Co-ordinators"}</p>
          <div className="h2-people ">
            {c.coordinators.map((person, index) => (
              <Reveal key={person.name} delay={(index % 4) * 100}>
                <PersonCard person={person} compact />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Advisory board */}
      <section className="h2-section">
        <div className="h2-wrap">
          <div className="h2-head">
            <div>
              <p className="h2-kicker">{bn ? "উপদেষ্টা পর্ষদ" : "Advisory board"}</p>
              <h2 className="h2-title">{bn ? "দিকনির্দেশনা ও অভিজ্ঞতা।" : "Guidance and experience."}</h2>
            </div>
          </div>
          <div className="h2-people is-two">
            {c.advisors.map((person, index) => (
              <Reveal key={person.name} delay={index * 100}>
                <PersonCard person={person} wide />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Trustee board */}
      <section className="h2-section is-tint">
        <div className="h2-wrap">
          <div className="h2-head">
            <div>
              <p className="h2-kicker">{bn ? "ট্রাস্টি বোর্ড" : "Trustee board"}</p>
              <h2 className="h2-title">{bn ? dict.trusteeBoard.heading : "Governing the institution with care."}</h2>
            </div>
            <p>{c.trustees.intro}</p>
          </div>
          <div className="h2-people ">
            {c.trustees.members.map((member, index) => (
              <Reveal key={member.name} delay={index * 100}>
                <PersonCard person={member} compact />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="h2-section is-dark">
        <div className="h2-wrap">
          <p className="h2-kicker">{bn ? "আরও জানুন" : "Back to the story"}</p>
          <h2 className="h2-title">{bn ? "প্রতিষ্ঠানের ইতিহাস ও লক্ষ্য সম্পর্কে জানুন।" : "Read the school’s story, mission and vision."}</h2>
          <div className="h2-buttons">
            <Link href={`/${locale}/about`} className="h2-pill is-light">{bn ? "আমাদের গল্প" : "Our story"}</Link>
            <Link href={`/${locale}/leadership-messages`} className="h2-pill is-outline">{bn ? "নেতৃত্বের বার্তা" : "Leadership messages"}</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
