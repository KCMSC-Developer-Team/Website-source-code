import { publicPageMetadata } from "@/lib/seo";
import Image from "next/image";
import Link from "next/link";
import { SubHero } from "@/components/home/SubHero";
import "@/components/home/home.css";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { prisma } from "@/lib/db";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale === "bn" ? "bn" as const : "en" as const;
  return publicPageMetadata({ locale, path: "events", title: "Events", titleBn: "অনুষ্ঠান", description: "Browse upcoming and recent KCMSC events and celebrations.", descriptionBn: "কেসিএমএসসির আসন্ন ও সাম্প্রতিক অনুষ্ঠান দেখুন।" });
}

export default async function EventsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const bn = locale === "bn";
  let events: Awaited<ReturnType<typeof prisma.event.findMany>> = [];
  try {
    events = await prisma.event.findMany({
      where: { isPublished: true },
      orderBy: [{ startAt: "asc" }, { isFeatured: "desc" }],
      take: 100,
    });
  } catch {
    events = [];
  }

  const now = new Date();
  const upcoming = events.filter((event) => (event.endAt ?? event.startAt) >= now);
  const past = events.filter((event) => (event.endAt ?? event.startAt) < now).reverse();
  const date = (value: Date) => new Intl.DateTimeFormat(bn ? "bn-BD" : "en-GB", {
    day: "numeric", month: "long", year: "numeric",
  }).format(value);

  const EventCard = ({ event }: { event: (typeof events)[number] }) => {
    let gallery: string[] = [];
    try {
      const parsed: unknown = JSON.parse(event.photoUrls || "[]");
      if (Array.isArray(parsed)) gallery = parsed.filter((url): url is string => typeof url === "string");
    } catch { gallery = []; }
    const title = bn ? event.titleBn : event.titleEn;
    const summary = bn ? event.summaryBn : event.summaryEn;
    const description = bn ? event.descriptionBn : event.descriptionEn;
    const venue = bn ? (event.venueBn || event.venueEn) : (event.venueEn || event.venueBn);
    const image = event.coverImage || gallery[0];
    const lastDay = event.endAt && event.endAt.toDateString() !== event.startAt.toDateString() ? event.endAt : null;
    return (
      <article className={image ? "h2-event" : "h2-event is-text"}>
        {image ? (
          <div className="h2-event-media">
            <Image src={image} alt={title} fill unoptimized sizes="(min-width: 900px) 45vw, 100vw" />
          </div>
        ) : null}
        <div className="h2-event-body">
          {event.isFeatured ? <p className="h2-tag">{bn ? "বিশেষ আয়োজন" : "Featured event"}</p> : null}
          <time dateTime={event.startAt.toISOString()}>{date(event.startAt)}{lastDay ? ` – ${date(lastDay)}` : ""}</time>
          <h3>{title}</h3>
          {summary ? <p className="h2-event-summary">{summary}</p> : null}
          {description ? <p className="h2-event-text">{description}</p> : null}
          {venue ? <p className="h2-event-venue">{bn ? "স্থান" : "Venue"} · {venue}</p> : null}
          {gallery.length > 1 ? (
            <div className="h2-event-thumbs">
              {gallery.slice(0, 3).map((url, index) => (
                <div key={`${url}-${index}`}><Image src={url} alt={`${title} ${index + 1}`} fill unoptimized sizes="160px" /></div>
              ))}
            </div>
          ) : null}
        </div>
      </article>
    );
  };

  return (
    <div className="kc-homepage kc-home2" data-no-reveal>
      <SubHero
        image="/kcmsc/media/IMG-20260113-WA0005.jpg"
        imageAlt={bn ? "পুরস্কারসহ কেসিএমএসসি শিক্ষার্থী ও শিক্ষকরা" : "KCMSC students and teachers with their trophies"}
        kicker={bn ? "স্কুলের আয়োজন ও উদ্‌যাপন" : "School events & celebrations"}
        title={bn ? "ক্যাম্পাসের স্মরণীয় মুহূর্ত" : "Moments that bring us together."}
        body={bn ? "আসন্ন অনুষ্ঠান, স্কুলের উদ্‌যাপন এবং আমাদের শিক্ষার্থী ও কমিউনিটির স্মরণীয় মুহূর্তগুলো এখানে দেখুন।" : "Discover upcoming events, school celebrations and memorable moments from across the KCMSC community."}
        actions={
          <>
            <a href="#upcoming" className="h2-pill is-light">{bn ? "আসন্ন অনুষ্ঠান" : "Upcoming events"}</a>
            <Link href={`/${locale}/gallery`} className="h2-pill is-outline">{bn ? "গ্যালারি" : "Gallery"}</Link>
          </>
        }
      />

      <section id="upcoming" className="h2-section h2-anchor">
        <div className="h2-wrap">
          <div className="h2-head">
            <div>
              <p className="h2-kicker">{bn ? "ক্যালেন্ডার" : "The calendar"}</p>
              <h2 className="h2-title">{bn ? "আসন্ন অনুষ্ঠান" : "Upcoming events"}</h2>
            </div>
            <p>{upcoming.length} {bn ? "টি অনুষ্ঠান" : upcoming.length === 1 ? "event" : "events"}</p>
          </div>
          {upcoming.length ? (
            <div className="h2-events">{upcoming.map((event) => <EventCard key={event.id} event={event} />)}</div>
          ) : (
            <div className="h2-empty">
              <h3>{bn ? "এখনো কোনো আসন্ন অনুষ্ঠান নেই" : "Nothing scheduled just yet."}</h3>
              <p>{bn ? "নতুন অনুষ্ঠানের তথ্য প্রকাশিত হলে এখানে দেখা যাবে।" : "Newly published school events will appear here."}</p>
            </div>
          )}
        </div>
      </section>

      {past.length > 0 ? (
        <section className="h2-section is-tint">
          <div className="h2-wrap">
            <div className="h2-head">
              <div>
                <p className="h2-kicker">{bn ? "স্মৃতিচারণ" : "From the archive"}</p>
                <h2 className="h2-title">{bn ? "আগের অনুষ্ঠান" : "Past events"}</h2>
              </div>
            </div>
            <div className="h2-events">{past.map((event) => <EventCard key={event.id} event={event} />)}</div>
          </div>
        </section>
      ) : null}
    </div>
  );
}
