import { publicPageMetadata } from "@/lib/seo";
import { isLocale, type Locale } from "@/i18n/config";
import { notFound } from "next/navigation";
import { ComplaintSubmissionForm } from "./ComplaintSubmissionForm";
import "@/components/home/home.css";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale === "bn" ? "bn" as const : "en" as const;
  return publicPageMetadata({ locale, path: "complaints", title: "Submit an Anonymous Complaint", titleBn: "নামবিহীন অভিযোগ দিন", description: "Submit a private concern for administrative review without creating an account.", descriptionBn: "অ্যাকাউন্ট ছাড়াই প্রশাসনিক পর্যালোচনার জন্য গোপনীয় অভিযোগ দিন।" });
}

export default async function ComplaintPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const rawLocale = (await params).locale;
  if (!isLocale(rawLocale)) notFound();
  const locale: Locale = rawLocale;

  return (
    <div className="kc-homepage kc-home2" data-no-reveal>
      {/* No photo here on purpose: people should not appear beside a misconduct report. */}
      <section className="h2-section is-dark h2-band">
        <div className="h2-wrap h2-band-inner">
          <div>
            <p className="h2-kicker">Confidential reporting</p>
            <h1>Submit an Anonymous Complaint</h1>
          </div>
          <div>
            <p>
              Your voice matters. If you have experienced or witnessed harassment,
              misconduct, unfair treatment, issues involving teachers or staff,
              service-related problems, or any other concern, you can report it here.
            </p>
            <p>
              This reporting system is designed to protect your privacy. You are not
              required to provide your name, phone number, email address, account
              information, or other personal identification.
            </p>
          </div>
        </div>
      </section>

      <section className="h2-section">
        <div className="h2-wrap h2-report">
          <div id="complaint-form" className="h2-report-main">
            <p className="h2-tag">Complaint Form</p>
            <p className="h2-caption">
              Review the reporting rules and terms first. The complaint form will
              open only after you choose to continue.
            </p>
            <div className="h2-report-body">
              <ComplaintSubmissionForm locale={locale} />
            </div>
          </div>

          <aside className="h2-report-aside">
            <section className="h2-note is-green">
              <h2>Anonymous Reporting</h2>
              <ul className="h2-checks">
                <li>No name required.</li>
                <li>No phone number required.</li>
                <li>No email address required.</li>
                <li>No student or registration ID required.</li>
                <li>No account identity attached to complaints.</li>
              </ul>
            </section>

            <section className="h2-note">
              <h2>How to Submit a Clear and Helpful Complaint</h2>
              <ul>
                <li>Describe what happened clearly and factually.</li>
                <li>Mention when and where it happened, if known.</li>
                <li>Identify relevant roles or positions, if appropriate.</li>
                <li>Explain the impact, if relevant.</li>
                <li>Distinguish personal experiences from information heard from others.</li>
                <li>Avoid unsupported accusations, insults, offensive language, and unnecessary personal information.</li>
              </ul>
              <p>
                Formal language and supporting evidence are not required. Please
                provide the most accurate information you can.
              </p>
            </section>

            <section className="h2-note is-amber">
              <h2>Privacy notice</h2>
              <p>
                We do not request or associate an account identity with this form.
                Standard hosting and security systems may process technical request
                data to protect the service; this information is not added to the
                complaint record. Absolute anonymity cannot be guaranteed across
                every external network or device.
              </p>
            </section>
          </aside>
        </div>
      </section>
    </div>
  );
}
