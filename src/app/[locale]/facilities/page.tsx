import { publicPageMetadata } from "@/lib/seo";
import Image from "next/image";
import Link from "next/link";
import { isLocale, type Locale } from "@/i18n/config";
import { SubHero } from "@/components/home/SubHero";
import "@/components/home/home.css";
import { notFound } from "next/navigation";

const copy = {
  en: {
    eyebrow: "THE KCMSC CAMPUS",
    title: "A campus built around school life.",
    intro:
      "K C Model School & College brings teaching, student activities and everyday school services together on a ten-storied campus in Dakshinkhan, Dhaka.",
    location: "275 Prembagan · Dakshinkhan · Dhaka",
    campusKicker: "THE CAMPUS",
    campusTitle: "A school campus should feel lived in.",
    campusBody:
      "From the central interior spaces to classrooms, libraries, laboratories and rooftop gardens, the campus is designed around the ordinary rhythm of school: arriving, learning, meeting friends, reading, practising and going home.",
    learningKicker: "01 · LEARNING",
    learningTitle: "Rooms made for teaching.",
    learningBody:
      "Classrooms have natural light and ventilation, with projector- and laptop-supported teaching. Dedicated science laboratories support Physics, Chemistry and Biology, while computer laboratories provide 50+ PCs and high-speed internet.",
    libraryKicker: "02 · READING",
    libraryTitle: "A place to read, study and stay curious.",
    libraryBody:
      "KCMSC maintains library facilities for primary and secondary students, with more than 10,000 books and digital resources listed for the institution.",
    gardenKicker: "03 · ROOFTOP GARDENS",
    gardenTitle: "Green space above the classroom.",
    gardenBody:
      "Rooftop gardens are maintained across four ten-storied buildings. Students plant and care for trees, including fruit-bearing trees, vegetables and flowering plants.",
    factsKicker: "AT A GLANCE",
    factsTitle: "What is here.",
    facts: [
      ["10", "stories across the main campus buildings"],
      ["50+", "PCs in the air-conditioned computer laboratories"],
      ["10,000+", "books and digital resources"],
      ["4", "rooftop gardens maintained by the school"],
    ],
    supportKicker: "EVERYDAY SERVICES",
    supportTitle: "The details that keep a school running.",
    supportBody:
      "The campus also provides transportation, residential facilities, childcare and day-care support, water purification, backup power, ventilation and CCTV-supported security.",
    services: [
      "Transportation",
      "Residential facilities",
      "Childcare and day care",
      "Water purification",
      "Backup generator",
      "CCTV-supported security",
    ],
    closingKicker: "VISIT KCMSC",
    closingTitle: "See the school as it is used every day.",
    closingBody:
      "For admissions, school notices or office enquiries, continue to the relevant section of the site.",
    admissions: "Admissions",
    contact: "Contact the school",
  },
  bn: {
    eyebrow: "কেসিএমএসসি ক্যাম্পাস",
    title: "স্কুলজীবনের প্রয়োজনকে সামনে রেখে গড়ে ওঠা একটি ক্যাম্পাস।",
    intro:
      "কে সি মডেল স্কুল অ্যান্ড কলেজের দশতলা ক্যাম্পাসে পাঠদান, শিক্ষার্থীদের কার্যক্রম ও দৈনন্দিন স্কুলসেবা পরিচালিত হয়।",
    location: "২৭৫ প্রেমবাগান · দক্ষিণখান · ঢাকা",
    campusKicker: "ক্যাম্পাস",
    campusTitle: "একটি স্কুলের ক্যাম্পাসে পড়াশোনার পাশাপাশি স্কুলজীবনেরও ছাপ থাকা দরকার।",
    campusBody:
      "শ্রেণিকক্ষ, লাইব্রেরি, ল্যাবরেটরি ও ছাদবাগানসহ পুরো ক্যাম্পাসটি শিক্ষার্থীদের প্রতিদিনের স্কুলজীবনের প্রয়োজনকে ঘিরে সাজানো। এখানে তারা আসে, শেখে, বন্ধুদের সঙ্গে সময় কাটায়, অনুশীলন করে এবং দিনের শেষে বাড়ি ফেরে।",
    learningKicker: "০১ · শিক্ষা",
    learningTitle: "পাঠদানের উপযোগী শ্রেণিকক্ষ।",
    learningBody:
      "শ্রেণিকক্ষে পর্যাপ্ত আলো ও বায়ু চলাচলের ব্যবস্থা রয়েছে। প্রজেক্টর ও ল্যাপটপের সহায়তায় পাঠদান করা হয়। পাশাপাশি পদার্থবিজ্ঞান, রসায়ন ও জীববিজ্ঞানের ল্যাবরেটরি এবং ৫০টির বেশি কম্পিউটার ও উচ্চগতির ইন্টারনেটসহ কম্পিউটার ল্যাব রয়েছে।",
    libraryKicker: "০২ · পাঠাভ্যাস",
    libraryTitle: "পড়াশোনা ও পাঠাভ্যাসের জন্য আলাদা ব্যবস্থা।",
    libraryBody:
      "প্রাইমারি ও সেকেন্ডারি শিক্ষার্থীদের জন্য লাইব্রেরি সুবিধা রয়েছে। প্রতিষ্ঠানে ১০,০০০-এর বেশি বই ও বিভিন্ন ডিজিটাল রিসোর্স রয়েছে।",
    gardenKicker: "০৩ · ছাদবাগান",
    gardenTitle: "ক্যাম্পাসের ওপরে সবুজের এক টুকরো জায়গা।",
    gardenBody:
      "চারটি দশতলা ভবনের ছাদে বাগান রয়েছে। শিক্ষার্থীরা ফলের গাছ, সবজি ও ফুলের গাছ লাগানো ও পরিচর্যার কাজে অংশ নেয়।",
    factsKicker: "এক নজরে",
    factsTitle: "ক্যাম্পাসে যা রয়েছে।",
    facts: [
      ["১০", "মূল ক্যাম্পাস ভবনের তলা"],
      ["৫০+", "কম্পিউটার ল্যাবের কম্পিউটার"],
      ["১০,০০০+", "বই ও ডিজিটাল রিসোর্স"],
      ["৪", "ছাদবাগান"],
    ],
    supportKicker: "দৈনন্দিন সেবা",
    supportTitle: "প্রতিদিনের প্রয়োজনীয় সেবাগুলোও এখানে রয়েছে।",
    supportBody:
      "পরিবহন, আবাসিক সুবিধা, চাইল্ডকেয়ার ও ডে-কেয়ার, পানি বিশুদ্ধকরণ, ব্যাকআপ বিদ্যুৎ এবং সিসিটিভি নিরাপত্তার ব্যবস্থাও রয়েছে।",
    services: ["পরিবহন", "আবাসিক সুবিধা", "চাইল্ডকেয়ার ও ডে-কেয়ার", "পানি বিশুদ্ধকরণ", "ব্যাকআপ জেনারেটর", "সিসিটিভি নিরাপত্তা"],
    closingKicker: "কেসিএমএসসি",
    closingTitle: "একটি স্কুলকে তার প্রতিদিনের কাজের মধ্যেই সবচেয়ে ভালোভাবে চেনা যায়।",
    closingBody: "ভর্তি, নোটিশ ও অফিস-সংক্রান্ত তথ্যের জন্য ওয়েবসাইটের সংশ্লিষ্ট বিভাগগুলো দেখুন।",
    admissions: "ভর্তি",
    contact: "যোগাযোগ",
  },
} as const;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale === "bn" ? "bn" as const : "en" as const;
  return publicPageMetadata({ locale, path: "facilities", title: "Campus Facilities", titleBn: "ক্যাম্পাস সুবিধা", description: "Explore facilities and learning spaces at KCMSC.", descriptionBn: "কেসিএমএসসির সুবিধা ও শিক্ষার পরিবেশ দেখুন।" });
}

export default async function FacilitiesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const lang: Locale = locale;
  const bn = lang === "bn";
  const c = copy[lang];

  const places = [
    { kicker: c.learningKicker, title: c.learningTitle, body: c.learningBody, image: "/kcmsc/student-life/students_under_proper_guideline.jpg", alt: bn ? "শ্রেণিকক্ষে কেসিএমএসসি শিক্ষার্থীরা" : "Students working in a KCMSC classroom" },
    { kicker: c.libraryKicker, title: c.libraryTitle, body: c.libraryBody, image: "/kcmsc/media/students_at_library.jpg", alt: bn ? "লাইব্রেরিতে শিক্ষার্থীরা" : "Students at the KCMSC library" },
    { kicker: c.gardenKicker, title: c.gardenTitle, body: c.gardenBody, image: "/kcmsc/media/rooftop_garden.jpg", alt: bn ? "কেসিএমএসসির ছাদবাগান" : "KCMSC rooftop garden" },
  ];

  return (
    <div className="kc-homepage kc-home2" data-no-reveal>
      <SubHero
        image="/kcmsc/media/kcmsc3.jpg"
        imageAlt={bn ? "বিদ্যালয় ভবনের ভেতরের দৃশ্য" : "Interior of K C Model School & College"}
        kicker={c.eyebrow}
        title={c.title}
        body={c.intro}
        actions={
          <>
            <a href="#spaces" className="h2-pill is-light">{bn ? "ক্যাম্পাস ঘুরে দেখুন" : "Explore the campus"}</a>
            <Link href={`/${locale}/contact`} className="h2-pill is-outline">{c.contact}</Link>
          </>
        }
      />

      <section className="h2-section">
        <div className="h2-wrap">
          <div className="h2-head">
            <div>
              <p className="h2-kicker">{c.campusKicker}</p>
              <h2 className="h2-title">{c.campusTitle}</h2>
            </div>
            <p>{c.campusBody}</p>
          </div>
          <div className="h2-media h2-banner">
            <Image src="/kcmsc/media/kcmsc1.jpg" alt={bn ? "কে সি মডেল স্কুল অ্যান্ড কলেজ ভবন" : "K C Model School & College campus building"} fill sizes="(min-width: 1180px) 1140px, 100vw" />
          </div>
          <p className="h2-caption">{c.location}</p>
          <p className="h2-kicker">{c.factsKicker} · {c.factsTitle}</p>
          <dl className="h2-stats is-four">
            {c.facts.map(([number, label]) => (
              <div key={label}><dt>{label}</dt><dd>{number}</dd></div>
            ))}
          </dl>
        </div>
      </section>

      <section id="spaces" className="h2-section is-tint h2-anchor">
        <div className="h2-wrap">
          <div className="h2-cards is-three is-flush">
            {places.map((place) => (
              <div key={place.title} className="h2-card h2-photo-card">
                <div className="h2-media">
                  <Image src={place.image} alt={place.alt} fill sizes="(min-width: 640px) 360px, 100vw" />
                </div>
                <p className="h2-tag">{place.kicker}</p>
                <h3>{place.title}</h3>
                <p>{place.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="h2-section">
        <div className="h2-wrap h2-split">
          <div>
            <p className="h2-kicker">{c.supportKicker}</p>
            <h2 className="h2-title">{c.supportTitle}</h2>
            <p className="h2-muted">{c.supportBody}</p>
          </div>
          <ol className="h2-ladder">
            {c.services.map((item, index) => (
              <li key={item}>
                <span className="h2-num">{String(index + 1).padStart(2, "0")}</span>
                <strong>{item}</strong>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="h2-section is-dark">
        <div className="h2-wrap">
          <p className="h2-kicker">{c.closingKicker}</p>
          <h2 className="h2-title">{c.closingTitle}</h2>
          <p className="h2-muted">{c.closingBody}</p>
          <div className="h2-buttons">
            <Link href={`/${locale}/admissions`} className="h2-pill is-light">{c.admissions}</Link>
            <Link href={`/${locale}/contact`} className="h2-pill is-outline">{c.contact}</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
