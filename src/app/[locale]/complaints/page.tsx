import { publicPageMetadata } from "@/lib/seo";
import { isLocale, type Locale } from "@/i18n/config";
import { notFound } from "next/navigation";
import { ComplaintSubmissionForm } from "./ComplaintSubmissionForm";
import { SubHero } from "@/components/home/SubHero";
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
      {/* The photo is mostly tree canopy, so no one is singled out beside a complaint form. */}
      <SubHero
        image="/kcmsc/media/IMG_20250920_215837_800.jpg"
        imageAlt="A school group gathered under large trees"
        position="50% 62%"
        kicker="Confidential reporting"
        title="Submit an Anonymous Complaint"
        body="Your voice matters. If you have experienced or witnessed harassment, misconduct, unfair treatment, issues involving teachers or staff, service-related problems, or any other concern, you can report it here."
        actions={
          <a href="#complaint-form" className="h2-pill is-light">
            Start a complaint <span aria-hidden="true">↓</span>
          </a>
        }
      />

      <section className="h2-section">
        <div className="h2-wrap h2-report">
          <div className="h2-report-intro">
            <p className="h2-kicker">Anonymous Reporting</p>
            <h2 className="h2-title">Complaint Form</h2>
            <p className="h2-muted">
              Review the reporting rules and terms first. The complaint form will
              open only after you choose to continue.
            </p>
            <p className="h2-muted">
              This reporting system is designed to protect your privacy. You are not
              required to provide your name, phone number, email address, account
              information, or other personal identification.
            </p>
            <ul className="h2-checks">
              <li>No name required.</li>
              <li>No phone number required.</li>
              <li>No email address required.</li>
              <li>No student or registration ID required.</li>
              <li>No account identity attached to complaints.</li>
            </ul>
          </div>
          <div id="complaint-form" className="h2-report-main">
            <ComplaintSubmissionForm locale={locale} />
          </div>
        </div>
      </section>

      <section className="h2-section is-tint">
        <div className="h2-wrap">
          <h2 className="h2-title">How to Submit a Clear and Helpful Complaint</h2>
          <div className="h2-cards is-three">
            {[
              ["Describe what happened clearly and factually.", "Mention when and where it happened, if known."],
              ["Identify relevant roles or positions, if appropriate.", "Explain the impact, if relevant."],
              ["Distinguish personal experiences from information heard from others.", "Avoid unsupported accusations, insults, offensive language, and unnecessary personal information."],
            ].map((group, index) => (
              <div key={group[0]} className="h2-card">
                <span className="h2-num">0{index + 1}</span>
                <ul className="h2-tips">
                  {group.map((tip) => (
                    <li key={tip}>{tip}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <p className="h2-muted">
            Formal language and supporting evidence are not required. Please
            provide the most accurate information you can.
          </p>
        </div>
      </section>

      <section className="h2-section is-dark">
        <div className="h2-wrap">
          <h2 className="h2-title">Privacy notice</h2>
          <p className="h2-muted">
            We do not request or associate an account identity with this form.
            Standard hosting and security systems may process technical request
            data to protect the service; this information is not added to the
            complaint record. Absolute anonymity cannot be guaranteed across
            every external network or device.
          </p>
        </div>
      </section>
    </div>
  );
}
