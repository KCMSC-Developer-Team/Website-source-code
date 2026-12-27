import { publicPageMetadata } from "@/lib/seo";
import { notFound } from "next/navigation";
import Link from "next/link";
import { isLocale } from "@/i18n/config";
import { prisma } from "@/lib/db";
import { SubHero } from "@/components/home/SubHero";
import "@/components/home/home.css";

export async function generateMetadata({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const { locale: rawLocale, id } = await params;
  const locale = rawLocale === "bn" ? "bn" as const : "en" as const;
  const teacher = await prisma.teacherProfile.findFirst({
    where: { id, isActive: true, isPublished: true },
    select: { name: true, designation: true, biography: true },
  });
  return publicPageMetadata({
    locale,
    path: `teachers/${id}`,
    title: teacher ? `${teacher.name} | KCMSC Faculty` : "KCMSC Faculty Profile",
    titleBn: teacher ? `${teacher.name} | কেসিএমএসসি শিক্ষক` : "কেসিএমএসসি শিক্ষক পরিচিতি",
    description: teacher?.biography?.slice(0, 160) || "View a KCMSC faculty member's profile and experience.",
    descriptionBn: teacher?.biography?.slice(0, 160) || "কেসিএমএসসি শিক্ষকের পরিচিতি ও অভিজ্ঞতা দেখুন।",
  });
}

export const revalidate = 300;

type Props = { params: Promise<{ locale: string; id: string }> };

function initials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0] ?? "").join("").toUpperCase();
}

export default async function TeacherDetail({ params }: Props) {
  if (!isLocale((await params).locale)) notFound();
  const teacher = await prisma.teacherProfile.findFirst({
    where: { id: (await params).id, isActive: true, isPublished: true },
  });
  if (!teacher) notFound();

  const { locale } = await params;
  const bn = locale === "bn";
  const qualifications = (teacher.qualifications || "").split("\n").map((item) => item.trim()).filter(Boolean);
  const hasAcademicDetails = Boolean(teacher.highestDegree || teacher.university || qualifications.length);
  const facts = [
    [bn ? "পদবি" : "Designation", teacher.designation],
    [bn ? "শাখা" : "Wing", teacher.wing],
    [bn ? "বিষয়" : "Subject areas", teacher.subjects.join(", ")],
    [bn ? "প্রতিষ্ঠান" : "Institution", teacher.university],
  ].filter((fact): fact is [string, string] => Boolean(fact[1]));

  return (
    <div className="kc-homepage kc-home2" data-no-reveal>
      <SubHero
        image="/kcmsc/student-life/students_under_proper_guideline.jpg"
        imageAlt={bn ? "শ্রেণিকক্ষে শিক্ষার্থীরা" : "Students at work in a classroom"}
        kicker={bn ? "শিক্ষক পরিচিতি" : "Faculty profile"}
        title={teacher.name}
        body={teacher.designation}
        actions={<Link href={`/${locale}/teachers`} className="h2-pill is-light">← {bn ? "শিক্ষক তালিকায় ফিরুন" : "Back to all teachers"}</Link>}
      />

      <section className="h2-section">
        <div className="h2-wrap h2-message">
          <div className="h2-message-portrait">
            <div className="h2-media h2-tall h2-profile-photo">
              {teacher.photoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={teacher.photoUrl} alt={teacher.name} />
              ) : (
                <span aria-hidden="true">{initials(teacher.name)}</span>
              )}
            </div>
            <dl className="h2-identity is-text">
              {facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
            </dl>
          </div>

          <div className="h2-min">
            <p className="h2-kicker">{bn ? "শিক্ষা ও অনুপ্রেরণা" : "Education · Guidance · Inspiration"}</p>
            <h2 className="h2-title">{bn ? "আমার সম্পর্কে" : "About the educator"}</h2>
            {teacher.quote ? <blockquote>“{teacher.quote}”</blockquote> : null}
            {teacher.biography ? <p className="h2-letter h2-pre">{teacher.biography}</p> : null}

            {hasAcademicDetails ? (
              <div className="h2-block">
                <p className="h2-kicker">{bn ? "শিক্ষা ও প্রশিক্ষণ" : "Education & training"}</p>
                <ul className="h2-records">
                  {teacher.highestDegree || teacher.university ? (
                    <li>
                      <strong>{teacher.highestDegree || (bn ? "শিক্ষাগত যোগ্যতা" : "Academic qualification")}</strong>
                      {teacher.university ? <p>{teacher.university}</p> : null}
                    </li>
                  ) : null}
                  {qualifications.map((qualification, index) => <li key={`${qualification}-${index}`}><p>{qualification}</p></li>)}
                </ul>
              </div>
            ) : null}

            {teacher.studentMessage ? (
              <div className="h2-concern">
                <div>
                  <h3>{bn ? "শিক্ষার্থীদের প্রতি বার্তা" : "A message to students"}</h3>
                  <p className="h2-pre">{teacher.studentMessage}</p>
                </div>
              </div>
            ) : null}

            <p className="h2-signoff">{bn ? "এই পরিচিতির তথ্য শিক্ষক ও স্কুল প্রশাসনের অনুমোদিত তথ্যের ভিত্তিতে প্রকাশিত।" : "Profile information is published in accordance with school-approved records."}</p>
          </div>
        </div>
      </section>
    </div>
  );
}
