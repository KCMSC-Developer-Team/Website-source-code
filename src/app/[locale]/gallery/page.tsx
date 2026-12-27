import { publicPageMetadata } from "@/lib/seo";
import { notFound } from "next/navigation";
import { SubHero } from "@/components/home/SubHero";
import "@/components/home/home.css";
import { GalleryExplorer, type GalleryCollection } from "@/components/gallery/GalleryExplorer";
import { isLocale } from "@/i18n/config";
import { prisma } from "@/lib/db";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale === "bn" ? "bn" as const : "en" as const;
  return publicPageMetadata({ locale, path: "gallery", title: "Gallery", titleBn: "গ্যালারি", description: "View photos, videos, and highlights from life at KCMSC.", descriptionBn: "কেসিএমএসসি জীবনের ছবি, ভিডিও ও উল্লেখযোগ্য মুহূর্ত দেখুন।" });
}

export const revalidate = 300;

export default async function GalleryPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const bn = locale === "bn";

  const galleries = await prepare(bn ? "bn" : "en");

  return (
    <div className="kc-homepage kc-home2 kc-gallery-page" data-no-reveal>
      <SubHero
        image="/kcmsc/media/students_having_fun_after_sports.jpg"
        imageAlt={bn ? "খেলাধুলার পর কেসিএমএসসি শিক্ষার্থীরা" : "KCMSC students together after sports"}
        kicker={bn ? "স্কুলজীবনের মুহূর্ত" : "The gallery"}
        title={bn ? "স্মৃতির ছবি, ব্যানার ও ভিডিও।" : "Photos, banners and videos from school life."}
        body={
          bn
            ? "ক্লাস, খেলাধুলা, সাংস্কৃতিক অনুষ্ঠান ও শিক্ষা সফরের মুহূর্তগুলো এক জায়গায়।"
            : "Classes, sport, cultural programmes and educational trips, gathered in one place."
        }
      />

      <section className="h2-section">
        <div className="h2-wrap">
          <GalleryExplorer locale={bn ? "bn" : "en"} galleries={galleries} />
        </div>
      </section>
    </div>
  );
}

async function prepare(locale: "en" | "bn"): Promise<GalleryCollection[]> {
  try {
    const galleries = await prisma.gallery.findMany({
      where: { isPublished: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      include: { items: { orderBy: { sortOrder: "asc" } } },
    });
    return galleries
      .map((gallery) => ({
        id: gallery.id,
        title: locale === "bn" ? gallery.titleBn : gallery.titleEn,
        summary: (locale === "bn" ? gallery.summaryBn : gallery.summaryEn) || null,
        items: gallery.items.map((item) => ({
          id: item.id,
          kind: item.kind,
          src: item.imageUrl,
          youtubeId: item.youtubeId,
          caption: (locale === "bn" ? item.captionBn : item.captionEn) || null,
        })),
      }))
      .filter((gallery) => gallery.items.length > 0);
  } catch {
    return [];
  }
}
