import { publicPageMetadata } from "@/lib/seo";
import Link from "next/link";
import { SubHero } from "@/components/home/SubHero";
import "@/components/home/home.css";
import { prisma } from "@/lib/db";
import { isLocale } from "@/i18n/config";
import { notFound } from "next/navigation";
import BloggerAvatar from "@/components/blog/BloggerAvatar";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale === "bn" ? "bn" as const : "en" as const;
  return publicPageMetadata({ locale, path: "blog", title: "KCMSC Journal", titleBn: "কেসিএমএসসি জার্নাল", description: "Read articles and perspectives from KCMSC students and teachers.", descriptionBn: "কেসিএমএসসি শিক্ষার্থী ও শিক্ষকদের নিবন্ধ ও মতামত পড়ুন।" });
}

export const revalidate = 300;

export default async function BlogPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  if (!isLocale((await params).locale)) notFound();

  const locale = (await params).locale;
  const bn = locale === "bn";
  const posts = await prisma.blogArticle
    .findMany({
      where: { status: "PUBLISHED" },
      orderBy: { publishedAt: "desc" },
      take: 30,
      include: {
        author: { select: { displayName: true, type: true, photoUrl: true } },
      },
    })
    .catch(() => []);

  const copy = bn
    ? {
        eyebrow: "কে সি মডেল স্কুল অ্যান্ড কলেজের সাময়িকী",
        title: "ভাবনার শুরু এখানেই।",
        intro: "শিক্ষার্থী ও শিক্ষকদের লেখা, কবিতা, অভিজ্ঞতা এবং নতুন ভাবনার জন্য একটি জায়গা।",
        apply: "লেখক হতে আবেদন করুন",
        noteLabel: "আমাদের বিশ্বাস",
        noteTitle: "প্রতিটি কৌতূহলী মনেরই বলার মতো গল্প আছে।",
        noteBody: "শিক্ষার্থীদের কণ্ঠ, সৃজনশীলতা ও নতুন কিছু আবিষ্কারের একটি পরিসর।",
        sectionEyebrow: "আমাদের কমিউনিটি থেকে",
        latest: "সাম্প্রতিক লেখা",
        sectionIntro: "KCMSC-এর অনুমোদিত লেখকদের গল্প, ভাবনা ও আবিষ্কার।",
        published: "প্রকাশিত লেখা",
        student: "শিক্ষার্থীর লেখা",
        teacher: "শিক্ষকের লেখা",
        read: "লেখাটি পড়ুন",
        emptyTitle: "এখানেই শুরু হোক নতুন অধ্যায়।",
        emptyBody: "অনুমোদিত লেখকদের লেখা প্রকাশিত হলে এখানে দেখা যাবে। আপনিও আপনার ভাবনা ভাগ করে নিতে পারেন।",
        emptyCta: "লেখক হতে আবেদন করুন",
        ctaTitle: "আপনারও কি কিছু বলার আছে?",
        ctaBody: "KCMSC সাময়িকীর অংশ হোন।",
        ctaButton: "লেখা জমা দিন",
      }
    : {
        eyebrow: "THE KCMSC JOURNAL",
        title: "Ideas begin here.",
        intro: "A home for student and teacher writing, poetry, discoveries and thoughtful perspectives.",
        apply: "Become a contributor",
        noteLabel: "OUR BELIEF",
        noteTitle: "Every curious mind has a story worth sharing.",
        noteBody: "A space for student voice, creativity and thoughtful discovery.",
        sectionEyebrow: "FROM OUR COMMUNITY",
        latest: "Latest articles",
        sectionIntro: "Stories, ideas and discoveries published by approved KCMSC contributors.",
        published: "published articles",
        student: "STUDENT VOICE",
        teacher: "FACULTY PERSPECTIVE",
        read: "Read article",
        emptyTitle: "Every journal starts with a first page.",
        emptyBody: "Published work from approved KCMSC contributors will appear here. Have an idea to share? We would love to hear your perspective.",
        emptyCta: "Become a contributor",
        ctaTitle: "Have something worth sharing?",
        ctaBody: "Become part of the KCMSC journal.",
        ctaButton: "Contribute to the journal",
      };

  return (
    <div className="kc-homepage kc-home2" data-no-reveal>
      <SubHero
        image="/kcmsc/student-life/student_trip3.jpg"
        imageAlt={bn ? "শিক্ষা সফরে গাছের নিচে শিক্ষার্থীরা" : "Students together under the trees on a school trip"}
        position="50% 90%"
        kicker={copy.eyebrow}
        title={copy.title}
        body={copy.intro}
        actions={
          <Link href={`/${locale}/blog/apply`} className="h2-pill is-light">
            {copy.apply} <span aria-hidden="true">↗</span>
          </Link>
        }
      />

      <section className="h2-section">
        <div className="h2-wrap">
          <div className="h2-head">
            <div>
              <p className="h2-kicker">01 / {copy.sectionEyebrow}</p>
              <h2 className="h2-title">{copy.latest}</h2>
              <p className="h2-muted">{copy.sectionIntro}</p>
            </div>
            <p>{posts.length} {copy.published}</p>
          </div>

          {posts.length > 0 ? (
            <ul className="h2-notice-grid">
              {posts.map((post) => {
                const date = post.publishedAt?.toLocaleDateString(bn ? "bn-BD" : "en-GB", { day: "numeric", month: "short", year: "numeric" });
                return (
                  <li key={post.id}>
                    <Link href={`/${locale}/blog/${post.slug}`} className="h2-notice">
                      {post.featuredImage ? (
                        <span className="h2-notice-media">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={post.featuredImage} alt="" loading="lazy" decoding="async" />
                        </span>
                      ) : null}
                      <span className="h2-notice-body">
                        <span className="h2-kicker">{post.author.type === "STUDENT" ? copy.student : copy.teacher}</span>
                        <time>{date || "KCMSC Journal"}</time>
                        <h3>{post.title}</h3>
                        <p>{post.excerpt || copy.noteBody}</p>
                        <span className="h2-byline">
                          <BloggerAvatar
                            name={post.author.displayName}
                            photoUrl={post.author.photoUrl}
                            className="h2-byline-photo"
                          />
                          {post.author.displayName}
                        </span>
                        <span className="h2-notice-more">{copy.read} <span aria-hidden="true">→</span></span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="h2-empty">
              <h3>{copy.emptyTitle}</h3>
              <p>{copy.emptyBody}</p>
              <Link href={`/${locale}/blog/apply`} className="h2-pill">{copy.emptyCta} <span aria-hidden="true">↗</span></Link>
            </div>
          )}
        </div>
      </section>

      <section className="h2-section is-dark">
        <div className="h2-wrap">
          <p className="h2-kicker">{copy.noteLabel}</p>
          <h2 className="h2-title">{copy.noteTitle}</h2>
          <p className="h2-muted">{copy.noteBody} {copy.ctaTitle} {copy.ctaBody}</p>
          <Link href={`/${locale}/blog/apply`} className="h2-pill is-light">{copy.ctaButton} <span aria-hidden="true">↗</span></Link>
        </div>
      </section>
    </div>
  );
}
