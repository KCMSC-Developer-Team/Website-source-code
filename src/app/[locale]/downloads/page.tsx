import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { isLocale, type Locale } from "@/i18n/config";
import { publicPageMetadata } from "@/lib/seo";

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

function formatSize(bytes: number, locale: Locale) {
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
    <main className="min-h-screen bg-[#f7f7f1]">
      <header className="relative overflow-hidden bg-[#0b5a40] text-white">
        <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-32 h-96 w-96 rounded-full bg-[#2c8a61]/30 blur-3xl" />
        <div className="relative mx-auto max-w-[1240px] px-6 pb-14 pt-28 sm:px-10 sm:pb-16 sm:pt-32 lg:px-12 lg:pb-20">
          <nav aria-label={isBn ? "ব্রেডক্রাম্ব" : "Breadcrumb"} className="text-sm text-white/65">
            <Link href={`/${locale}`} className="transition hover:text-white">{isBn ? "হোম" : "Home"}</Link>
            <span aria-hidden="true" className="mx-2">/</span>
            <span aria-current="page" className="text-white">{isBn ? "ডাউনলোড" : "Downloads"}</span>
          </nav>
          <div className="mt-8 max-w-3xl">
            <p className="text-xs font-bold uppercase tracking-[.2em] text-[#e6c77a]">{isBn ? "স্কুল রিসোর্স" : "SCHOOL RESOURCES"}</p>
            <h1 className="mt-4 font-heading text-[clamp(2.6rem,6vw,5.25rem)] leading-[.98] tracking-[-.04em]">{isBn ? "ডাউনলোড" : "Downloads"}</h1>
            <p className="mt-5 max-w-2xl text-sm leading-7 text-white/75 sm:text-base">
              {isBn ? "প্রয়োজনীয় ফরম, নথি ও শিক্ষাপ্রতিষ্ঠানের রিসোর্স এক জায়গা থেকে ডাউনলোড করুন।" : "Find and download official forms, documents and useful resources from the school."}
            </p>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-[1240px] px-6 py-12 sm:px-10 sm:py-16 lg:px-12 lg:py-20">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4 border-b border-[#d6ded6] pb-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-[.18em] text-[#176b45]">01 / {isBn ? "রিসোর্স লাইব্রেরি" : "RESOURCE LIBRARY"}</p>
            <h2 className="mt-2 font-heading text-3xl text-[#173c2e] sm:text-4xl">{isBn ? "প্রকাশিত ফাইল" : "Available files"}</h2>
          </div>
          <p className="text-sm text-[#647168]">{downloads.length} {isBn ? "টি ফাইল" : downloads.length === 1 ? "file" : "files"}</p>
        </div>

        {downloads.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#cbd8ce] bg-white/70 px-6 py-16 text-center">
            <p className="text-xs font-bold uppercase tracking-[.18em] text-[#176b45]">{isBn ? "রিসোর্স লাইব্রেরি" : "RESOURCE LIBRARY"}</p>
            <h2 className="mt-3 font-heading text-2xl text-[#173c2e] sm:text-3xl">{isBn ? "এখনো কোনো ফাইল প্রকাশ করা হয়নি" : "No files published yet"}</h2>
            <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-[#647168]">{isBn ? "নতুন ফাইল প্রকাশিত হলে এখানে পাওয়া যাবে।" : "New school resources will appear here when they are published."}</p>
          </div>
        ) : (
          <ul className="grid gap-4 md:grid-cols-2">
            {downloads.map((item) => {
              const title = isBn ? item.titleBn : item.titleEn;
              const description = (isBn ? item.descriptionBn : item.descriptionEn) || "";
              const category = (isBn ? item.categoryBn : item.categoryEn) || (isBn ? "সাধারণ" : "General");
              return (
                <li key={item.id} className="flex flex-col rounded-2xl border border-[#dce4dc] bg-white p-5 shadow-[0_12px_36px_-28px_rgba(18,76,54,.35)] sm:p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-xs font-bold uppercase tracking-[.14em] text-[#176b45]">{category}</p>
                      <h3 className="mt-2 break-words font-heading text-xl leading-snug text-[#173c2e]">{title}</h3>
                    </div>
                    <span className="shrink-0 rounded-lg bg-[#edf3ed] px-2.5 py-1.5 text-xs font-bold text-[#176b45]">{fileType(item.originalName)}</span>
                  </div>
                  {description ? <p className="mt-3 text-sm leading-6 text-[#647168]">{description}</p> : null}
                  <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-5">
                    <span className="text-xs text-[#778178]">{formatSize(item.sizeBytes, locale)}</span>
                    <a href={`/api/downloads/${item.id}`} className="inline-flex items-center gap-2 rounded-full bg-[#176b45] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#124c36] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#176b45]">
                      {isBn ? "ডাউনলোড করুন" : "Download"}
                      <span aria-hidden="true">↓</span>
                    </a>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </main>
  );
}
