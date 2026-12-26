"use client";

import { useEffect, useState } from "react";
import { SubHero } from "@/components/home/SubHero";
import "@/components/home/home.css";

type CareerItem = {
  id: string;
  titleEn: string;
  titleBn: string;
  descriptionEn: string;
  descriptionBn: string;
  imageData: string | null;
  publishedAt: Date | string | null;
  createdAt: Date | string;
  deadline: Date | string | null;
  applyUrl: string | null;
};

type Props = {
  careers: CareerItem[] | null;
  locale: "en" | "bn";
  emptyMessage: string;
};

function formatDate(value: Date | string | null, locale: "en" | "bn") {
  if (!value) return null;
  return new Date(value).toLocaleDateString(locale === "bn" ? "bn-BD" : "en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function deadlineLabel(deadline: Date | string | null, locale: "en" | "bn") {
  if (!deadline) return locale === "bn" ? "পরবর্তী ঘোষণা পর্যন্ত" : "Until further notice";
  return formatDate(deadline, locale);
}

function hasDeadlinePassed(deadline: Date | string | null) {
  if (!deadline) return false;
  const end = new Date(deadline);
  end.setUTCHours(23, 59, 59, 999);
  return new Date() > end;
}

function plainText(html: string) {
  return html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

export default function CareerExplorer({ careers, locale, emptyMessage }: Props) {
  const isBn = locale === "bn";
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = careers?.find((career) => career.id === selectedId) ?? null;

  useEffect(() => {
    if (!selected) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelectedId(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [selected]);

  const publishedLabel = isBn ? "প্রকাশের তারিখ" : "Published";
  const deadlineText = isBn ? "শেষ তারিখ" : "Deadline";

  const count = String(careers?.length ?? 0).padStart(2, "0");

  return (
    <>
      <div className="kc-homepage kc-home2" data-no-reveal>
        <SubHero
          image="/kcmsc/media/farewell.jpeg"
          imageAlt={isBn ? "বিদ্যালয়ের শিক্ষক ও শিক্ষার্থীদের দলীয় ছবি" : "Group photo of teachers and students at the school"}
          position="50% 12%"
          kicker={isBn ? "কেসিএমএসসি · ক্যারিয়ার" : "K C Model School & College · Careers"}
          title={isBn ? "আপনার কাজের অর্থ থাকুক একটি পরিবর্তন।" : "Make your work mean something."}
          body={
            isBn
              ? "শিক্ষার্থীদের সম্ভাবনা, কৌতূহল ও ভবিষ্যৎ গড়ে তুলতে আমাদের সঙ্গে যুক্ত হোন।"
              : "Join a community shaping curious minds, opening doors and building the next generation. Bring your perspective. Help us move education forward."
          }
          actions={
            <a href="#opportunities" className="h2-pill is-light">
              {isBn ? "সুযোগগুলো দেখুন" : "Explore opportunities"} <span aria-hidden="true">↓</span>
            </a>
          }
        />

        <section id="opportunities" className="h2-section h2-anchor">
          <div className="h2-wrap">
            <div className="h2-head">
              <div>
                <p className="h2-kicker">01 / {isBn ? "আপনার পরবর্তী অধ্যায়" : "Find your place"}</p>
                <h2 className="h2-title">{isBn ? "বর্তমান সুযোগ" : "Open positions"}</h2>
              </div>
              <p>
                {count} {isBn ? "টি পদ" : "open opportunities"}
              </p>
            </div>

            {!careers || careers.length === 0 ? (
              <p className="h2-empty">{emptyMessage}</p>
            ) : (
              <ul className="h2-jobs">
                {careers.map((career, index) => {
                  const title = isBn ? career.titleBn : career.titleEn;
                  const description = plainText(isBn ? career.descriptionBn : career.descriptionEn);
                  const published = formatDate(career.publishedAt ?? career.createdAt, locale);
                  return (
                    <li key={career.id} className="h2-job">
                      <span className="h2-num">{String(index + 1).padStart(2, "0")}</span>
                      <h3>{title}</h3>
                      <p>{description}</p>
                      <dl>
                        <div>
                          <dt>{publishedLabel}</dt>
                          <dd>{published ?? "—"}</dd>
                        </div>
                        <div>
                          <dt>{deadlineText}</dt>
                          <dd>{deadlineLabel(career.deadline, locale)}</dd>
                        </div>
                      </dl>
                      <button
                        type="button"
                        onClick={() => setSelectedId(career.id)}
                        aria-label={`${isBn ? "বিস্তারিত দেখুন" : "View details for"} ${title}`}
                        className="h2-pill"
                      >
                        {isBn ? "বিস্তারিত" : "View role"} <span aria-hidden="true">↗</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </section>

        <section className="h2-section is-dark">
          <div className="h2-wrap">
            <p className="h2-kicker">{isBn ? "একসঙ্গে এগিয়ে চলি" : "Grow with us"}</p>
            <h2 className="h2-title">{isBn ? "শিক্ষার ভবিষ্যৎ মানুষই গড়ে।" : "Education moves forward because people do."}</h2>
            <p className="h2-muted">
              {isBn ? "শিক্ষা, প্রযুক্তি ও সহায়ক কাজে অবদান রাখুন।" : "Bring your ideas to teaching, technology and the work that keeps a school thriving."}
            </p>
            <a href="#opportunities" className="h2-pill is-light">
              {isBn ? "সব পদ দেখুন" : "Explore all positions"} <span aria-hidden="true">↑</span>
            </a>
          </div>
        </section>
      </div>

      {selected ? (
        <div className="kc-career-modal-layer" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedId(null); }}>
          <section role="dialog" aria-modal="true" aria-labelledby="kc-career-modal-title" className="kc-career-modal">
            {selected.imageData ? (
              <div className="kc-career-modal-cover">
                <img
                  src={selected.imageData}
                  alt={isBn ? `সম্পূর্ণ ${selected.titleBn} বিজ্ঞপ্তি` : `Full ${selected.titleEn} vacancy notice`}
                  className="block h-auto max-h-[70vh] w-full object-contain"
                />
              </div>
            ) : null}

            <button
              type="button"
              onClick={() => setSelectedId(null)}
              aria-label={isBn ? "বন্ধ করুন" : "Close details"}
              className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-[#d9d8cf] bg-white/90 text-xl text-[#124c36] shadow-sm backdrop-blur-sm transition hover:bg-[#124c36] hover:text-white"
            >
              ×
            </button>

            <div className="kc-career-modal-body">
              <h2 id="kc-career-modal-title" className="mb-6 font-heading text-3xl leading-tight text-[#124c36] sm:text-4xl">
                {isBn ? selected.titleBn : selected.titleEn}
              </h2>
              <dl className="grid grid-cols-2 gap-4 border-b border-[#e4e2d8] pb-6 text-sm">
                <div>
                  <dt className="text-[12px] font-semibold uppercase tracking-[0.15em] text-[#858a80]">{publishedLabel}</dt>
                  <dd className="mt-1 font-medium text-[#37483c]">{formatDate(selected.publishedAt ?? selected.createdAt, locale) ?? "—"}</dd>
                </div>
                <div>
                  <dt className="text-[12px] font-semibold uppercase tracking-[0.15em] text-[#858a80]">{deadlineText}</dt>
                  <dd className="mt-1 font-medium text-[#37483c]">{deadlineLabel(selected.deadline, locale)}</dd>
                </div>
              </dl>

              <div className="border-b border-[#e4e2d8] py-6">
                <div
                  className="kc-career-rich-content text-sm leading-7 text-[#5f6c62]"
                  dangerouslySetInnerHTML={{ __html: isBn ? selected.descriptionBn : selected.descriptionEn }}
                />
              </div>

              <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
                <button type="button" onClick={() => setSelectedId(null)} className="kc-classic-button kc-classic-button-outline">
                  {isBn ? "ফিরে যান" : "Back to positions"}
                </button>

                {hasDeadlinePassed(selected.deadline) ? (
                  <p className="rounded-xl border border-[#ead6c8] bg-[#fff6ef] px-4 py-3 text-sm text-[#9b4d28]">
                    {isBn ? "এই পদের আবেদনের সময়সীমা শেষ হয়েছে।" : "Applications for this position have closed."}
                  </p>
                ) : selected.applyUrl ? (
                  <a
                    href={selected.applyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-12 items-center justify-center gap-3 rounded-full bg-[#176b45] px-6 text-xs font-semibold text-white transition hover:bg-[#124c36]"
                  >
                    {isBn ? "এখনই আবেদন করুন" : "Apply now"}<span aria-hidden="true">↗</span>
                  </a>
                ) : (
                  <p className="text-sm text-[#7a817a]">
                    {isBn ? "আবেদনের লিংক শীঘ্রই প্রকাশ করা হবে।" : "The application link will be announced soon."}
                  </p>
                )}
              </div>
            </div>
          </section>
        </div>
      ) : null}
    </>
  );
}
