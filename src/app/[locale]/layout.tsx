import type { Metadata } from "next";
import {
  isLocale,
  defaultLocale,
  getDictionary,
  type Locale,
} from "@/i18n/config";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { notFound } from "next/navigation";
import { KnowledgeQuiz } from "@/components/engagement/KnowledgeQuiz";
import { SitePopup } from "@/components/layout/SitePopup";
import { ScrollEffects } from "@/components/motion/ScrollEffects";
import { GoogleAnalytics } from "@/components/analytics/GoogleAnalytics";
import { SpeedInsights } from "@vercel/speed-insights/next";

// Database-backed public pages must render at request time. The Dokploy/Nixpacks
// build container does not have access to the runtime PostgreSQL service.
export const dynamic = "force-dynamic";

// Knowledge quiz is hidden for now. Set to true to show it again.
const SHOW_KNOWLEDGE_QUIZ = false;

export function generateStaticParams() {
  return [{ locale: "en" }, { locale: "bn" }];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale = isLocale(rawLocale) ? rawLocale : defaultLocale;
  const dict = getDictionary(locale);

  return {
    title: dict.site.name,
    description: dict.about.body,
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;

  if (!isLocale(rawLocale)) notFound();

  const locale: Locale = rawLocale;

  return (
    <div
      lang={locale}
      className={`kc-public ${locale === "bn" ? "font-bangla" : "font-sans"}`}
    >
      <ScrollEffects progress />
      <Navbar locale={locale} />
      <main className="kc-public-layout">{children}</main>
      <Footer locale={locale} />
      {SHOW_KNOWLEDGE_QUIZ && <KnowledgeQuiz locale={locale} />}
      <SitePopup locale={locale} />
      {/* The script only exists on Vercel; elsewhere it is a 404 on every page. */}
      {process.env.VERCEL ? <SpeedInsights /> : null}
      <GoogleAnalytics />
    </div>
  );
}
