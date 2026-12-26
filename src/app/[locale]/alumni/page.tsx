import { publicPageMetadata } from "@/lib/seo";

import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { prisma } from "@/lib/db";
import AlumniExperienceDialog from "./AlumniExperienceDialog";
import { SubHero } from "@/components/home/SubHero";
import "@/components/home/home.css";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale === "bn" ? "bn" as const : "en" as const;
  return publicPageMetadata({ locale, path: "alumni", title: "Alumni", titleBn: "প্রাক্তন শিক্ষার্থী", description: "Read alumni stories and connect with the KCMSC alumni community.", descriptionBn: "প্রাক্তন শিক্ষার্থীদের গল্প ও কেসিএমএসসি কমিউনিটি সম্পর্কে জানুন।" });
}

export const dynamic = "force-dynamic";

export default async function AlumniPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  if (!isLocale((await params).locale)) notFound();

  const locale: Locale = (await params).locale as Locale;
  const bn = locale === "bn";

  const messages = await prisma.alumniMessage.findMany({
    where: { isPublished: true },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });

  const copy = bn
    ? {
        kicker: "প্রাক্তন শিক্ষার্থী",
        title: "যাঁরা কেসিএমএসসি থেকে শুরু করেছিলেন, তাঁদের কিছু কথা।",
        intro:
          "বিদ্যালয়ের সঙ্গে সম্পর্ক শুধু একটি নির্দিষ্ট সময়ের মধ্যে সীমাবদ্ধ নয়। প্রাক্তন শিক্ষার্থীদের স্মৃতি, অভিজ্ঞতা ও শুভকামনাও এই প্রতিষ্ঠানের পথচলার অংশ।",
        empty: "প্রাক্তন শিক্ষার্থীদের বার্তা শিগগিরই এখানে প্রকাশ করা হবে।",
        back: "হোমে ফিরুন",
        readMore: "সম্পূর্ণ অভিজ্ঞতা পড়ুন",
      }
    : {
        kicker: "Alumni",
        title: "A few words from those who started here.",
        intro:
          "A school relationship does not end with the last day of class. Alumni memories, experiences and good wishes remain part of the institution's story.",
        empty: "Alumni messages will be published here soon.",
        back: "Back home",
        readMore: "Read full experience",
      };

  return (
    <div className="kc-homepage kc-home2" data-no-reveal>
      <SubHero
        image="/kcmsc/student-life/vibrant_student_life.jpg"
        imageAlt={bn ? "শ্রেণিকক্ষে উৎসবে একসঙ্গে শিক্ষার্থীরা" : "Students together at a classroom celebration"}
        position="50% 88%"
        kicker={copy.kicker}
        title={copy.title}
        body={copy.intro}
      />

      <section className="h2-section">
        <div className="h2-wrap">
          <div className="h2-head">
            <div>
              <p className="h2-kicker">01 / {bn ? "প্রাক্তনদের কণ্ঠে" : "Alumni voices"}</p>
              <h2 className="h2-title">{bn ? "স্মৃতি ও অভিজ্ঞতা" : "Memories and experiences"}</h2>
            </div>
          </div>

          {messages.length === 0 ? (
            <p className="h2-empty">{copy.empty}</p>
          ) : (
            <div className="h2-voices">
              {messages.map((message) => {
                const name = bn ? message.nameBn : message.nameEn;
                const text = bn
                  ? message.previewBn || message.messageBn
                  : message.previewEn || message.messageEn;
                const fullText = bn ? message.messageBn : message.messageEn;
                const position = bn
                  ? message.roleBn || message.roleEn
                  : message.roleEn || message.roleBn;

                const batches = [
                  message.sscBatch ? `SSC ${message.sscBatch}` : null,
                  message.hscBatch ? `HSC ${message.hscBatch}` : null,
                ]
                  .filter(Boolean)
                  .join(" · ");

                return (
                  <article key={message.id} className="h2-voice">
                    <div className="h2-voice-person">
                      <div className="h2-voice-photo">
                        {message.photoUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={message.photoUrl} alt={name} loading="lazy" decoding="async" />
                        ) : (
                          name.trim().charAt(0)
                        )}
                      </div>
                      <div>
                        <h3>{name}</h3>
                        {batches ? <p className="h2-voice-batch">{batches}</p> : null}
                        {position ? <p className="h2-voice-role">{position}</p> : null}
                      </div>
                    </div>
                    <div className="h2-voice-words">
                      <blockquote>{text}</blockquote>
                      <AlumniExperienceDialog
                        name={name}
                        message={fullText}
                        label={copy.readMore}
                        locale={locale}
                      />
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          <Link href={`/${locale}`} className="h2-link h2-voice-back">
            ← {copy.back}
          </Link>
        </div>
      </section>
    </div>
  );
}
