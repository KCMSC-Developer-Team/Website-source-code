import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { isLocale, type Locale } from "@/i18n/config";
import { publicPageMetadata } from "@/lib/seo";
import { SubHero } from "@/components/home/SubHero";
import "@/components/home/home.css";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const rawLocale = (await params).locale;
  const locale = rawLocale === "bn" ? "bn" as const : "en" as const;
  return publicPageMetadata({
    locale,
    path: "downloads",
    title: "Downloads",
    titleBn: "ডাউনলোড",
    description: "Download forms, documents and useful resources from K C Model School & College.",
    descriptionBn: "কে সি মডেল স্কুল অ্যান্ড কলেজের ফরম, নথি ও প্রয়োজনীয় রিসোর্স ডাউনলোড করুন।",
  });
}

function formatSize(bytes: number) {
  const value = bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return value;
}

function fileType(filename: string) {
  const extension = filename.split(".").pop()?.toUpperCase() ?? "FILE";
  return extension;
}

export default async function DownloadsPage({ params }: { params: Promise<{ locale: string }> }) {
  const rawLocale = (await params).locale;
  if (!isLocale(rawLocale)) notFound();
  const locale: Locale = rawLocale;
  const isBn = locale === "bn";
  const downloads = await prisma.download.findMany({
    where: { isPublished: true },
    orderBy: [{ categoryEn: "asc" }, { createdAt: "desc" }],
  });

  return (
    <div className="kc-homepage kc-home2" data-no-reveal>
      <SubHero
        image="/kcmsc/media/team1.jpg"
        imageAlt={isBn ? "মাঠে বিদ্যালয়ের ফুটবল দল" : "School football players together on the pitch"}
        position="50% 62%"
        kicker={isBn ? "স্কুল রিসোর্স" : "School resources"}
        title={isBn ? "ডাউনলোড" : "Downloads"}
        body={isBn ? "প্রয়োজনীয় ফরম, নথি ও শিক্ষাপ্রতিষ্ঠানের রিসোর্স এক জায়গা থেকে ডাউনলোড করুন।" : "Find and download official forms, documents and useful resources from the school."}
      />

      <section className="h2-section">
        <div className="h2-wrap">
          <div className="h2-head">
            <div>
              <p className="h2-kicker">01 / {isBn ? "রিসোর্স লাইব্রেরি" : "Resource library"}</p>
              <h2 className="h2-title">{isBn ? "প্রকাশিত ফাইল" : "Available files"}</h2>
            </div>
            <p>{downloads.length} {isBn ? "টি ফাইল" : downloads.length === 1 ? "file" : "files"}</p>
          </div>

          {downloads.length === 0 ? (
            <div className="h2-empty">
              <h3>{isBn ? "এখনো কোনো ফাইল প্রকাশ করা হয়নি" : "No files published yet"}</h3>
              <p>{isBn ? "নতুন ফাইল প্রকাশিত হলে এখানে পাওয়া যাবে।" : "New school resources will appear here when they are published."}</p>
            </div>
          ) : (
            <ul className="h2-jobs">
              {downloads.map((item) => {
                const title = isBn ? item.titleBn : item.titleEn;
                const description = (isBn ? item.descriptionBn : item.descriptionEn) || "";
                const category = (isBn ? item.categoryBn : item.categoryEn) || (isBn ? "সাধারণ" : "General");
                return (
                  <li key={item.id} className="h2-job">
                    <p className="h2-kicker">{category}</p>
                    <h3>{title}</h3>
                    {description ? <p>{description}</p> : null}
                    <div className="h2-file-foot">
                      <span>{fileType(item.originalName)} · {formatSize(item.sizeBytes)}</span>
                      <a href={`/api/downloads/${item.id}`} className="h2-pill">
                        {isBn ? "ডাউনলোড করুন" : "Download"} <span aria-hidden="true">↓</span>
                      </a>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
