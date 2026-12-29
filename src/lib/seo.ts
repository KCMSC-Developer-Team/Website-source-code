import type { Metadata } from "next";
import type { Locale } from "@/i18n/config";

const SITE_URL = "https://kcmsc.edu.bd";

/** The card shown when a link to the site is shared (1200×630). */
export const LINK_PREVIEW_IMAGE = {
  url: "/kcmsc/share/link-preview.jpg",
  width: 1200,
  height: 630,
  type: "image/jpeg",
  alt: "K C Model School & College website on a laptop and a phone",
};

export function adminPageMetadata(title: string, description: string): Metadata {
  return {
    title,
    description,
    robots: { index: false, follow: false },
  };
}

export function publicPageMetadata({
  locale,
  path,
  title,
  titleBn,
  description,
  descriptionBn,
}: {
  locale: Locale;
  path: string;
  title: string;
  titleBn: string;
  description: string;
  descriptionBn: string;
}): Metadata {
  const trimmed = path.replace(/^\/+/, "");
  const normalizedPath = trimmed ? `/${trimmed}` : "";
  const canonicalPath = `/${locale}${normalizedPath}`;

  return {
    title: locale === "bn" ? titleBn : title,
    description: locale === "bn" ? descriptionBn : description,
    alternates: {
      canonical: `${SITE_URL}${canonicalPath}`,
      languages: {
        en: `${SITE_URL}/en${normalizedPath}`,
        bn: `${SITE_URL}/bn${normalizedPath}`,
        "x-default": `${SITE_URL}/en${normalizedPath}`,
      },
    },
    openGraph: {
      title: locale === "bn" ? titleBn : title,
      description: locale === "bn" ? descriptionBn : description,
      // Relative on purpose: resolved against the address the site is opened on,
      // so social networks read the preview from the link that was shared.
      url: canonicalPath,
      siteName: "K C Model School & College",
      images: [LINK_PREVIEW_IMAGE],
      locale: locale === "bn" ? "bn_BD" : "en_US",
      alternateLocale: locale === "bn" ? ["en_US"] : ["bn_BD"],
      type: "website",
    },
  };
}
