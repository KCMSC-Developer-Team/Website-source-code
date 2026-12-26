import { publicPageMetadata } from "@/lib/seo";
import sanitizeHtml from "sanitize-html";
import { notFound } from "next/navigation";
import Link from "next/link";
import { SubHero } from "@/components/home/SubHero";
import "@/components/home/home.css";
import BloggerAvatar from "@/components/blog/BloggerAvatar";
import { isLocale } from "@/i18n/config";
import { prisma } from "@/lib/db";

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale: rawLocale, slug } = await params;
  const locale = rawLocale === "bn" ? "bn" as const : "en" as const;
  const article = await prisma.blogArticle.findFirst({
    where: { slug, status: "PUBLISHED" },
    select: { title: true, excerpt: true },
  });
  return publicPageMetadata({
    locale,
    path: `blog/${slug}`,
    title: article?.title || "KCMSC Journal Article",
    titleBn: article?.title || "কেসিএমএসসি জার্নাল নিবন্ধ",
    description: article?.excerpt || "Read stories, perspectives, and articles from the KCMSC community.",
    descriptionBn: article?.excerpt || "কেসিএমএসসি কমিউনিটির গল্প, মতামত ও নিবন্ধ পড়ুন।",
  });
}

export const dynamic = "force-dynamic";

export default async function BlogArticlePage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  if (!isLocale((await params).locale)) notFound();

  const article = await prisma.blogArticle.findFirst({
    where: { slug: (await params).slug, status: "PUBLISHED" },
    include: {
      author: {
        select: { displayName: true, type: true, photoUrl: true },
      },
    },
  });
  if (!article) notFound();

  await prisma.blogArticle
    .update({
      where: { id: article.id },
      data: { viewCount: { increment: 1 } },
    })
    .catch(() => {});

  const locale = (await params).locale;
  const bn = locale === "bn";
  const voice = article.author.type === "STUDENT" ? (bn ? "শিক্ষার্থীর লেখা" : "Student voice") : bn ? "শিক্ষকের লেখা" : "Faculty perspective";
  const date = article.publishedAt?.toLocaleDateString(bn ? "bn-BD" : "en-GB", { dateStyle: "long" });

  return (
    <div className="kc-homepage kc-home2" data-no-reveal>
      <SubHero
        image="/kcmsc/student-life/student_trip3.jpg"
        imageAlt={bn ? "শিক্ষা সফরে গাছের নিচে শিক্ষার্থীরা" : "Students together under the trees on a school trip"}
        position="50% 90%"
        kicker={`KCMSC Journal · ${voice}`}
        title={article.title}
      />

      <article className="h2-section">
        <div className="h2-wrap h2-article">
          <Link href={`/${locale}/blog`} className="h2-link">← {bn ? "ব্লগে ফিরে যান" : "Back to the blog"}</Link>
          <div className="h2-byline is-large">
            <BloggerAvatar name={article.author.displayName} photoUrl={article.author.photoUrl} className="h2-byline-photo" />
            <span>{article.author.displayName}<small>{date}</small></span>
          </div>
          {article.excerpt ? <p className="h2-lede">{article.excerpt}</p> : null}
          {article.featuredImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={article.featuredImage} alt="" className="h2-article-image" />
          ) : null}
      <div
        className="blog-article-content"
        dangerouslySetInnerHTML={{
          __html: sanitizeHtml(article.content, {
            allowedTags: [
              "p",
              "br",
              "strong",
              "b",
              "em",
              "i",
              "u",
              "h2",
              "h3",
              "ul",
              "ol",
              "li",
              "blockquote",
              "a",
              "img",
            ],
            allowedAttributes: {
              a: ["href", "target", "rel"],
              img: ["src", "alt", "title"],
            },
            allowedSchemes: ["http", "https", "mailto", "data"],
          }),
        }}
      />
      {/* Set as HTML so quotes in the CSS do not break hydration. */}
          <style dangerouslySetInnerHTML={{ __html: `.blog-article-content{font-size:17px;line-height:1.9;color:#333b34;overflow-wrap:anywhere}.blog-article-content h2{font-family:var(--font-heading),var(--font-bangla-heading),'Noto Serif Bengali',sans-serif;font-size:1.8rem;margin:2rem 0 .8rem}.blog-article-content h3{font-size:1.35rem;font-weight:700;margin:1.5rem 0 .6rem}.blog-article-content p{margin:1rem 0}.blog-article-content ul{list-style:disc;padding-left:1.5rem}.blog-article-content ol{list-style:decimal;padding-left:1.5rem}.blog-article-content img{max-width:100%;height:auto;border-radius:12px;margin:1.5rem auto}.blog-article-content blockquote{border-left:3px solid #b59a4a;padding-left:1rem;color:#59665b;font-style:italic}` }} />
        </div>
      </article>
    </div>
  );
}
