import Script from "next/script";

// Loads GA4 only when GA_MEASUREMENT_ID is set on the server, e.g. G-XXXXXXXXXX.
export function GoogleAnalytics() {
  const id = process.env.GA_MEASUREMENT_ID?.trim();
  if (!id || !/^G-[A-Z0-9]+$/.test(id)) return null;

  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${id}`} strategy="afterInteractive" />
      <Script id="ga4" strategy="afterInteractive">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag("js",new Date());gtag("config","${id}");`}
      </Script>
    </>
  );
}
