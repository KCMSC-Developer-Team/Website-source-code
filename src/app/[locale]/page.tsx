import { publicPageMetadata } from "@/lib/seo";
import { isLocale, type Locale } from "@/i18n/config";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { LandingExperience } from "@/components/home/LandingExperience";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale === "bn" ? "bn" as const : "en" as const;
  return publicPageMetadata({ locale, path: "", title: "K C Model School & College", titleBn: "কে সি মডেল স্কুল অ্যান্ড কলেজ", description: "Official website of K C Model School & College in Dakshinkhan, Dhaka.", descriptionBn: "ঢাকার দক্ষিণখানের কে সি মডেল স্কুল অ্যান্ড কলেজের প্রাতিষ্ঠানিক ওয়েবসাইট।" });
}

export const revalidate = 300;

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  if (!isLocale((await params).locale)) notFound();
  const locale: Locale = (await params).locale as Locale;
  const [noticesResult, alumniResult, facultyResult] = await Promise.allSettled([
    prisma.notice.findMany({
      where: { isPublished: true, noticeAt: { not: null }, imageUrls: { isEmpty: false } },
      orderBy: [{ noticeAt: "desc" }, { publishedAt: "desc" }],
      take: 3,
    }),
    prisma.alumniMessage.findMany({
      where: { isPublished: true, isFeatured: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      take: 3,
    }),
    prisma.teacherProfile.findMany({
      where: { isActive: true, isPublished: true },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      select: { id: true, name: true, designation: true, wing: true, photoUrl: true, subjects: true },
      take: 30,
    }),
  ]);

  if (noticesResult.status === "rejected") {
    console.error("Failed to load homepage notices.", noticesResult.reason);
  }
  if (alumniResult.status === "rejected") {
    console.error("Failed to load homepage alumni messages.", alumniResult.reason);
  }
  if (facultyResult.status === "rejected") {
    console.error("Failed to load homepage faculty.", facultyResult.reason);
  }

  const organization = {
    "@context": "https://schema.org",
    "@type": "EducationalOrganization",
    name: "K C Model School & College",
    url: "https://update.kcmsc.edu.bd",
    logo: "https://update.kcmsc.edu.bd/kcmsc/kcmsc-logo.webp",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Dakshinkhan, Dhaka",
      addressCountry: "BD",
      ...(process.env.SCHOOL_STREET_ADDRESS ? { streetAddress: process.env.SCHOOL_STREET_ADDRESS } : {}),
    },
    ...(process.env.SCHOOL_PHONE ? { telephone: process.env.SCHOOL_PHONE } : {}),
    ...(process.env.SCHOOL_EIIN ? { identifier: { "@type": "PropertyValue", propertyID: "EIIN", value: process.env.SCHOOL_EIIN } } : {}),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organization).replace(/</g, "\\u003c") }} />
    <LandingExperience
      locale={locale}
      alumni={alumniResult.status === "fulfilled" ? alumniResult.value : []}
      faculty={facultyResult.status === "fulfilled" ? facultyResult.value : []}
      notices={noticesResult.status === "fulfilled" ? noticesResult.value : []}
      noticesUnavailable={noticesResult.status === "rejected"}
    />
    </>
  );
}
