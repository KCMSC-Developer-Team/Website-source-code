import type { Metadata } from "next";
import { headers } from "next/headers";
import "./globals.css";
import "lenis/dist/lenis.css";
import "@fontsource-variable/inter";
import "@fontsource-variable/noto-serif-bengali";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { ScrollToTop } from "@/components/motion/ScrollToTop";
import { LINK_PREVIEW_IMAGE } from "@/lib/seo";

const FALLBACK_ORIGIN = "https://update.kcmsc.edu.bd";

// Link previews need absolute image addresses on the same host as the shared link.
function requestOrigin() {
  const list = headers();
  const forwarded = list.get("x-forwarded-host") ?? list.get("host") ?? "";
  const host = forwarded.replace(/,.*$/, "").trim();
  if (!/^[a-z0-9.-]+(:\d+)?$/i.test(host) || !host.includes(".")) {
    return FALLBACK_ORIGIN;
  }
  return `https://${host}`;
}

export function generateMetadata(): Metadata {
  return {
    metadataBase: new URL(requestOrigin()),
    title: "K C Model School & College",
    description:
      "Official website of K C Model School & College, Dakshinkhan, Dhaka.",
    openGraph: {
      siteName: "K C Model School & College",
      type: "website",
      images: [LINK_PREVIEW_IMAGE],
    },
    // Search Console ownership tag; omitted until the token is set.
    verification: { google: process.env.GOOGLE_SITE_VERIFICATION?.trim() || undefined },
    twitter: {
      card: "summary_large_image",
      images: [LINK_PREVIEW_IMAGE],
    },
  };
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const locale = headers().get("x-site-locale") === "bn" ? "bn" : "en";
  return (
    <html lang={locale}>
      <body>
        <SmoothScroll />
        <ScrollToTop />
        {children}
      </body>
    </html>
  );
}
