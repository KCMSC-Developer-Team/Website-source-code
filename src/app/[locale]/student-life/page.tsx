import { publicPageMetadata } from "@/lib/seo";
import Image from "next/image";
import { SubHero } from "@/components/home/SubHero";
import "@/components/home/home.css";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary, isLocale, type Locale } from "@/i18n/config";
import { prisma } from "@/lib/db";

const photos = {
  culture: "/kcmsc/media/vibrant_art_culture.jpg",
  reading: "/kcmsc/media/students_at_library.jpg",
  sport: "/kcmsc/media/kc_team_representing_at_AIUB.jpg",
  trip: "/kcmsc/media/student_trip1.jpg",
  garden: "/kcmsc/media/rooftop_garden.jpg",
};

type ClubEntry = { name: string; description: string };

async function getClubEntries(locale: Locale): Promise<ClubEntry[]> {
  const fallback = getDictionary(locale).clubsPage.clubs
    .filter((club) => !club.name.toLowerCase().includes("alumni") && !club.name.includes("প্রাক্তন শিক্ষার্থী"))
    .map((club) => ({ name: club.name, description: club.description }));

  try {
    const rows = await prisma.club.findMany({ orderBy: { createdAt: "asc" } });
    const entries = rows
      .map((club) => ({
        name: locale === "bn" ? club.nameBn : club.nameEn,
        description: locale === "bn" ? club.descriptionBn : club.descriptionEn,
      }))
      .filter((club) => club.name && !club.name.toLowerCase().includes("alumni") && !club.name.includes("প্রাক্তন শিক্ষার্থী"));
    return entries.length ? entries : fallback;
  } catch {
    return fallback;
  }
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale === "bn" ? "bn" as const : "en" as const;
  return publicPageMetadata({ locale, path: "student-life", title: "Student Life", titleBn: "শিক্ষাজীবন", description: "Explore activities, clubs, events, and campus life at KCMSC.", descriptionBn: "কেসিএমএসসির কার্যক্রম, ক্লাব, অনুষ্ঠান ও ক্যাম্পাস জীবন জানুন।" });
}

export default async function StudentLifePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const clubEntries = await getClubEntries(locale);
  const bn = locale === "bn";
  let events: Awaited<ReturnType<typeof prisma.event.findMany>> = [];
  try {
    events = await prisma.event.findMany({ where: { isPublished: true }, orderBy: [{ isFeatured: "desc" }, { startAt: "asc" }], take: 3 });
  } catch { events = []; }

  const copy = bn
    ? {
        kicker: "শিক্ষাজীবন",
        title: "স্কুলজীবন শুধু শ্রেণিকক্ষের মধ্যেই সীমাবদ্ধ নয়।",
        body: "সংস্কৃতি, খেলাধুলা, পড়াশোনা ও বিভিন্ন সহশিক্ষা কার্যক্রমে অংশ নিয়ে শিক্ষার্থীরা স্কুলজীবনের নানা অভিজ্ঞতা অর্জন করে।",
        explore: "কেসিএমএসসি সম্পর্কে",
        introKicker: "দৈনন্দিন স্কুলজীবন",
        introTitle: "পড়াশোনার পাশাপাশি নানা কাজ ও অভিজ্ঞতার মধ্য দিয়ে সময় কাটে।",
        introBody: "একটি স্কুলের জীবন শুধু ক্লাসের সময়সূচিতে সীমাবদ্ধ নয়। কেসিএমএসসিতে শিক্ষার্থীরা সাংস্কৃতিক অনুষ্ঠান, খেলাধুলা, বইমেলা, শিক্ষা সফর, ক্লাব ও বিভিন্ন প্রতিযোগিতায় অংশ নেওয়ার সুযোগ পায়।",
        culture: "সংস্কৃতি ও সৃজনশীলতা",
        cultureBody: "সাংস্কৃতিক অনুষ্ঠান, শিল্পচর্চা ও সৃজনশীল কাজ শিক্ষার্থীদের স্কুলজীবনের গুরুত্বপূর্ণ অংশ।",
        reading: "বই ও পাঠাভ্যাস",
        readingBody: "বইমেলা ও লাইব্রেরির মাধ্যমে শিক্ষার্থীরা পড়ার অভ্যাস গড়ে তোলার সুযোগ পায়।",
        sport: "খেলাধুলা",
        sportBody: "বিভিন্ন খেলাধুলা ও প্রতিযোগিতায় অংশ নিয়ে শিক্ষার্থীরা দলগতভাবে স্কুলের প্রতিনিধিত্ব করার সুযোগ পায়।",
        trip: "শিক্ষা সফর",
        tripBody: "শিক্ষা সফর ও স্কুলের বাইরের বিভিন্ন আয়োজন শিক্ষার্থীদের নতুন জায়গা ও অভিজ্ঞতার সঙ্গে পরিচিত হওয়ার সুযোগ দেয়।",
        activitiesKicker: "ক্লাব ও সহশিক্ষা কার্যক্রম",
        activitiesTitle: "নিজের আগ্রহ ও দক্ষতা বিকাশের সুযোগ",
        activitiesBody: "কেসিএমএসসিতে আইসিটি, রোবোটিক্স ও কোডিং, সংগীত, স্কাউট, ভাষা, খেলাধুলা ও সাংস্কৃতিক কার্যক্রমসহ বিভিন্ন ক্লাব রয়েছে।",
        clubs: ["ICT · Robotics · Coding", "Music", "Scout", "Language", "Sports", "Cultural Activities"],
        campusKicker: "ক্যাম্পাস",
        campusTitle: "ছাদবাগানও ক্যাম্পাসের একটি বিশেষ অংশ।",
        campusBody: "চারটি দশতলা ভবনের ছাদবাগানে শিক্ষার্থীরা গাছ লাগানো ও পরিচর্যার কাজে অংশ নেয়।",
        campusLink: "ক্যাম্পাস ও সুবিধাসমূহ দেখুন",
        finalKicker: "KCMSC",
        finalTitle: "স্কুলজীবনের প্রতিটি দিনেই শেখার ও নতুন কিছু করার সুযোগ থাকে।",
        finalBody: "ক্লাস, বন্ধু, খেলাধুলা, সংস্কৃতি ও স্কুলের নানা আয়োজন মিলেই গড়ে ওঠে দৈনন্দিন স্কুলজীবন।",
        admissions: "ভর্তি সম্পর্কে জানুন",
      }
    : {
        kicker: "STUDENT LIFE",
        title: "School days are more than classroom hours.",
        body: "Culture, sport, books, educational trips, competitions and co-curricular activities all form part of everyday life at KCMSC.",
        explore: "Discover KCMSC",
        introKicker: "LIFE AT SCHOOL",
        introTitle: "There is more to the school day than lessons.",
        introBody: "School life continues through cultural programmes, sport, reading, educational trips, clubs and competitions. These activities give students opportunities to take part, work with others and enjoy the ordinary moments of school.",
        culture: "Culture & creativity",
        cultureBody: "Cultural programmes, art and creative activities are part of the school's regular student life.",
        reading: "Books & reading",
        readingBody: "Book fairs and library spaces give students opportunities to spend time with books and develop a reading habit.",
        sport: "Sport",
        sportBody: "Students take part in sporting activities and competitions, including opportunities to represent the school as a team.",
        trip: "Educational trips",
        tripBody: "Trips and activities outside the usual school setting give students experiences beyond their everyday surroundings.",
        activitiesKicker: "CLUBS & CO-CURRICULAR ACTIVITIES",
        activitiesTitle: "Room for interests beyond the syllabus",
        activitiesBody: "The KCMSC has clubs and co-curricular activities including ICT, Robotics & Coding, Music, Scout, Language, Sports and cultural activities.",
        clubs: ["ICT · Robotics · Coding", "Music", "Scout", "Language", "Sports", "Cultural Activities"],
        campusKicker: "CAMPUS",
        campusTitle: "The rooftop gardens are part of campus life.",
        campusBody: "The school has rooftop gardens on four ten-storied buildings, with students taking part in planting and caring for trees.",
        campusLink: "View campus & facilities",
        finalKicker: "KCMSC",
        finalTitle: "The school day does not end with the last class.",
        finalBody: "Lessons, friends, sport, culture and school events all become part of the everyday experience of being a student.",
        admissions: "Admission information",
      };

  const activities = [
    { title: copy.culture, body: copy.cultureBody, image: photos.culture, alt: bn ? "সাংস্কৃতিক কার্যক্রমে কেসিএমএসসি শিক্ষার্থীরা" : "KCMSC students taking part in a cultural activity" },
    { title: copy.reading, body: copy.readingBody, image: photos.reading, alt: bn ? "লাইব্রেরিতে শিক্ষার্থীরা" : "Students reading in the KCMSC library" },
    { title: copy.sport, body: copy.sportBody, image: photos.sport, alt: bn ? "কেসিএমএসসির ক্রীড়া দল" : "KCMSC students representing their school in sport" },
    { title: copy.trip, body: copy.tripBody, image: photos.trip, alt: bn ? "শিক্ষা সফরে শিক্ষার্থীরা" : "KCMSC students on an educational trip" },
  ];

  return (
    <div className="kc-homepage kc-home2" data-no-reveal>
      <SubHero
        image="/kcmsc/media/vibrant_student_culture.jpg"
        imageAlt={bn ? "রঙের উৎসবে কেসিএমএসসি শিক্ষার্থীরা" : "KCMSC students celebrating together"}
        kicker={copy.kicker}
        title={copy.title}
        body={copy.body}
        actions={
          <>
            <a href="#activities" className="h2-pill is-light">{bn ? "কার্যক্রম দেখুন" : "Explore activities"}</a>
            <Link href={`/${locale}/about`} className="h2-pill is-outline">{copy.explore}</Link>
          </>
        }
      />

      <section id="activities" className="h2-section h2-anchor">
        <div className="h2-wrap">
          <div className="h2-head">
            <div>
              <p className="h2-kicker">{copy.introKicker}</p>
              <h2 className="h2-title">{copy.introTitle}</h2>
            </div>
            <p>{copy.introBody}</p>
          </div>
          <div className="h2-cards is-flush">
            {activities.map((activity, index) => (
              <div key={activity.title} className="h2-card h2-photo-card">
                <div className="h2-media">
                  <Image src={activity.image} alt={activity.alt} fill sizes="(min-width: 640px) 560px, 100vw" />
                </div>
                <span className="h2-num">{String(index + 1).padStart(2, "0")}</span>
                <h3>{activity.title}</h3>
                <p>{activity.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="clubs" className="h2-section is-tint h2-anchor">
        <div className="h2-wrap">
          <div className="h2-head">
            <div>
              <p className="h2-kicker">{copy.activitiesKicker}</p>
              <h2 className="h2-title">{copy.activitiesTitle}</h2>
            </div>
            <p>{copy.activitiesBody}</p>
          </div>
          <div className="h2-cards is-three is-flush">
            {clubEntries.map((club, index) => (
              <div key={`${club.name}-${index}`} className="h2-card">
                <span className="h2-num">{String(index + 1).padStart(2, "0")}</span>
                <h3>{club.name}</h3>
                {club.description ? <p>{club.description}</p> : null}
              </div>
            ))}
          </div>
        </div>
      </section>

      {events.length > 0 ? (
        <section id="events" className="h2-section h2-anchor">
          <div className="h2-wrap">
            <div className="h2-head">
              <div>
                <p className="h2-kicker">{bn ? "স্কুলের আয়োজন" : "What's happening at KCMSC"}</p>
                <h2 className="h2-title">{bn ? "অনুষ্ঠান, স্মৃতি ও একসঙ্গে থাকার মুহূর্ত" : "Events, shared moments and school memories."}</h2>
              </div>
              <Link href={`/${locale}/events`} className="h2-link">{bn ? "সব অনুষ্ঠান" : "All events"} ↗</Link>
            </div>
            <ul className="h2-notice-grid">
              {events.map((event) => {
                let gallery: string[] = [];
                try { gallery = JSON.parse(event.photoUrls || "[]").filter((url: unknown): url is string => typeof url === "string"); } catch { gallery = []; }
                const image = event.coverImage || gallery[0];
                return (
                  <li key={event.id}>
                    <Link href={`/${locale}/events`} className="h2-notice">
                      {image ? <span className="h2-notice-media"><img src={image} alt="" loading="lazy" /></span> : null}
                      <span className="h2-notice-body">
                        <time dateTime={event.startAt.toISOString()}>{new Intl.DateTimeFormat(bn ? "bn-BD" : "en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Dhaka" }).format(event.startAt)}</time>
                        <h3>{bn ? event.titleBn : event.titleEn}</h3>
                        <p>{bn ? event.summaryBn : event.summaryEn}</p>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      ) : null}

      <section className="h2-section is-dark">
        <div className="h2-wrap h2-split is-middle">
          <div>
            <p className="h2-kicker">{copy.campusKicker}</p>
            <h2 className="h2-title">{copy.campusTitle}</h2>
            <p className="h2-muted">{copy.campusBody}</p>
            <Link href={`/${locale}/facilities`} className="h2-pill is-light">{copy.campusLink}</Link>
          </div>
          <div className="h2-media h2-portrait">
            <Image src={photos.garden} alt={bn ? "ছাদবাগানে শিক্ষার্থীরা" : "KCMSC students in the rooftop garden"} fill sizes="(min-width: 900px) 40vw, 100vw" />
          </div>
        </div>
      </section>

      <section className="h2-section">
        <div className="h2-wrap h2-split is-middle">
          <div>
            <p className="h2-kicker">{copy.finalKicker}</p>
            <h2 className="h2-title">{copy.finalTitle}</h2>
          </div>
          <div>
            <p className="h2-closing">{copy.finalBody}</p>
            <div className="h2-buttons">
              <Link href={`/${locale}/admissions`} className="h2-pill">{copy.admissions}</Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
