import { publicPageMetadata } from "@/lib/seo";
import Link from "next/link";
import { isLocale } from "@/i18n/config";
import { notFound } from "next/navigation";
import ApplicationForm from "./ApplicationForm";
import { SubHero } from "@/components/home/SubHero";
import "@/components/home/home.css";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale === "bn" ? "bn" as const : "en" as const;
  return publicPageMetadata({ locale, path: "blog/apply", title: "Apply to Write for the KCMSC Blog", titleBn: "কেসিএমএসসি ব্লগে লেখার আবেদন", description: "Apply to contribute articles to the KCMSC student and faculty blog.", descriptionBn: "কেসিএমএসসি শিক্ষার্থী ও শিক্ষক ব্লগে লেখার জন্য আবেদন করুন।" });
}

export default async function BlogApplyPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const bn = locale === "bn";

  return (
    <div className="kc-homepage kc-home2" data-no-reveal>
      <SubHero
        image="/kcmsc/student-life/student_trip3.jpg"
        imageAlt={bn ? "শিক্ষা সফরে গাছের নিচে শিক্ষার্থীরা" : "Students together under the trees on a school trip"}
        position="50% 90%"
        kicker={`KCMSC · ${bn ? "লেখক আবেদন" : "Contributor programme"}`}
        title={bn ? "ব্লগার হিসেবে আবেদন করুন" : "Apply to become a blogger"}
        body={bn ? "শিক্ষার্থী ও শিক্ষকরা আবেদন করতে পারবেন। সব আবেদন প্রশাসনিক পর্যালোচনার মধ্য দিয়ে যাবে।" : "Students and teachers are welcome to apply. Applications are reviewed by the school administration before accounts are activated."}
      />

      <section className="h2-section is-tint">
        <div className="h2-wrap h2-article">
          <Link href={`/${locale}/blog`} className="h2-link h2-apply-back">← {bn ? "ব্লগে ফিরে যান" : "Back to the blog"}</Link>
          <ApplicationForm locale={locale} />
        </div>
      </section>
    </div>
  );
}
