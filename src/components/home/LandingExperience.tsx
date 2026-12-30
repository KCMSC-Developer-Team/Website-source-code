import Image from "next/image";
import Link from "next/link";
import type { Locale } from "@/i18n/config";
import type { AlumniMessage, Notice } from "@prisma/client";
import { FacultyShowcase, type FacultyCard } from "./FacultyShowcase";
import { Reveal } from "./Reveal";
import { NoticeNewsSection } from "./NoticeNewsSection";
import { NoticeSubscribeForm } from "@/components/notices/NoticeSubscribeForm";
import "./home.css";

const copy = {
  en: {
    students: "Students",
    range: "Range",
    versions: "Versions",
    hours: "School day",
    studentsValue: "2,336",
    rangeValue: "Play Group – XII",
    versionsValue: "Bangla + English",
    hoursValue: "Sun–Thu · 7:45–2:30",
    glanceKicker: "At a glance",
    foundedLabel: "Founded",
    foundedValue: "2014",
    openedLabel: "Opened",
    openedValue: "1 January 2015",
    storyKicker: "THE SCHOOL",
    storyTitle: "A clear purpose, from the first classroom to higher secondary.",
    storyBody:
      "Founded in 2014 and opened on 1 January 2015, K C Model School & College was established to help students develop their academic ability alongside discipline, values and responsibility.",
    storyLink: "Our story",
    leadershipKicker: "LEADERSHIP",
    leadershipTitle: "Guided by experience. Driven by a belief in education.",
    leadershipBody: "A few words from the people shaping the values, direction and future of K C Model School & College.",
    readMessage: "Read the full message",
    allMessages: "All leadership messages",
    facultyKicker: "FACULTY",
    facultyTitle: "Meet the people behind learning.",
    facultyBody: "Get to know the educators who guide our students, share their expertise and bring learning to life.",
    facultyLink: "Faculty directory",
    focusKicker: "EXPLORE",
    focusTitle: "Three parts of school life, one shared direction.",
    academics: "Academics",
    academicsBody:
      "Junior and Senior Wings follow the Bangla and English Versions of the National Curriculum from the early years through Grade XII.",
    life: "Student life",
    lifeBody:
      "Culture, reading, sport, trips and school events give students ways to learn and participate beyond regular lessons.",
    campus: "Campus",
    campusBody:
      "Libraries, science and computer labs, sports spaces and rooftop gardens support learning throughout the school day.",
    academicsLink: "Explore academics",
    lifeLink: "See student life",
    campusLink: "View facilities",
    resultsKicker: "ACADEMIC RESULTS",
    resultsTitle: "Recent results, without the clutter.",
    resultsBody: "The 2024 board-examination results are summarised below.",
    ssc: "SSC 2024",
    hsc: "HSC 2024",
    candidates: "candidates",
    passed: "passed",
    gpa5: "GPA 5",
    resultsLink: "Results & achievements",
    admissionKicker: "ADMISSIONS",
    admissionTitle: "Information for families starts here.",
    admissionBody: "Find admission information, notices and contact details in one place.",
    admissionLink: "Admissions",
    contactLink: "Contact",
    complaintKicker: "CONFIDENTIAL REPORTING",
    complaintTitle: "Need to raise a concern privately?",
    complaintBody:
      "Submit an anonymous complaint for administrative review without providing your name, email, phone number, account, or student ID.",
    complaintLink: "Submit an anonymous complaint",
    alumniKicker: "ALUMNI",
    alumniTitle: "A few words from former students.",
    alumniLink: "Meet our alumni",
  },
  bn: {
    students: "শিক্ষার্থী",
    range: "শিক্ষার পরিসর",
    versions: "ভার্সন",
    hours: "স্কুলের সময়",
    studentsValue: "২,৩৩৬",
    rangeValue: "প্লে গ্রুপ – দ্বাদশ",
    versionsValue: "বাংলা + ইংরেজি",
    hoursValue: "রবি–বৃহস্পতি · ৭:৪৫–২:৩০",
    glanceKicker: "এক নজরে",
    foundedLabel: "প্রতিষ্ঠিত",
    foundedValue: "২০১৪",
    openedLabel: "যাত্রা শুরু",
    openedValue: "১ জানুয়ারি ২০১৫",
    storyKicker: "স্কুল",
    storyTitle: "প্রথম শ্রেণিকক্ষ থেকে উচ্চমাধ্যমিক পর্যন্ত একটি স্পষ্ট শিক্ষাপথ।",
    storyBody:
      "২০১৪ সালে প্রতিষ্ঠিত এবং ১ জানুয়ারি ২০১৫-তে যাত্রা শুরু করা K C Model School & College একাডেমিক শিক্ষার পাশাপাশি শৃঙ্খলা, মূল্যবোধ ও দায়িত্ববোধ গড়ে তোলার লক্ষ্য নিয়ে এগিয়ে চলে।",
    storyLink: "আমাদের গল্প",
    leadershipKicker: "নেতৃত্ব",
    leadershipTitle: "অভিজ্ঞতার দিকনির্দেশনা, শিক্ষার প্রতি অঙ্গীকার।",
    leadershipBody: "কে সি মডেল স্কুল অ্যান্ড কলেজের মূল্যবোধ, অগ্রযাত্রা ও ভবিষ্যৎ নির্মাণে যাঁরা ভূমিকা রাখছেন, তাঁদের কিছু কথা।",
    readMessage: "সম্পূর্ণ বার্তা পড়ুন",
    allMessages: "সব নেতৃত্বের বার্তা",
    facultyKicker: "শিক্ষকবৃন্দ",
    facultyTitle: "শিক্ষার পেছনের মানুষগুলো।",
    facultyBody: "আমাদের শিক্ষকবৃন্দের পরিচিতি ও বিষয়ভিত্তিক দক্ষতা খুঁজে দেখুন।",
    facultyLink: "শিক্ষকদের তালিকা",
    focusKicker: "দেখুন",
    focusTitle: "স্কুলজীবনের তিনটি দিক, একটি অভিন্ন লক্ষ্য।",
    academics: "একাডেমিক",
    academicsBody:
      "জুনিয়র ও সিনিয়র উইং বাংলা ও ইংরেজি ভার্সনে প্রাথমিক পর্যায় থেকে দ্বাদশ শ্রেণি পর্যন্ত জাতীয় শিক্ষাক্রম অনুসরণ করে।",
    life: "শিক্ষাজীবন",
    lifeBody:
      "সংস্কৃতি, বই পড়া, খেলাধুলা, শিক্ষা সফর ও বিভিন্ন আয়োজনে নিয়মিত ক্লাসের বাইরেও শেখার সুযোগ থাকে।",
    campus: "ক্যাম্পাস",
    campusBody:
      "লাইব্রেরি, বিজ্ঞান ও কম্পিউটার ল্যাব, খেলাধুলার স্থান এবং ছাদবাগান দৈনন্দিন শিক্ষাকে সহায়তা করে।",
    academicsLink: "একাডেমিক দেখুন",
    lifeLink: "শিক্ষাজীবন দেখুন",
    campusLink: "সুবিধা দেখুন",
    resultsKicker: "একাডেমিক ফলাফল",
    resultsTitle: "ফলাফল, অপ্রয়োজনীয় জটিলতা ছাড়া।",
    resultsBody: "২০২৪ সালের বোর্ড পরীক্ষার ফলাফল সংক্ষেপে নিচে দেখানো হয়েছে।",
    ssc: "SSC ২০২৪",
    hsc: "HSC ২০২৪",
    candidates: "পরীক্ষার্থী",
    passed: "উত্তীর্ণ",
    gpa5: "GPA 5",
    resultsLink: "ফলাফল ও অর্জন",
    admissionKicker: "ভর্তি",
    admissionTitle: "পরিবারের জন্য প্রয়োজনীয় তথ্য এক জায়গায়।",
    admissionBody: "ভর্তি, নোটিশ ও যোগাযোগের তথ্য সহজে খুঁজে নিন।",
    admissionLink: "ভর্তি",
    contactLink: "যোগাযোগ",
    complaintKicker: "গোপনীয় অভিযোগ",
    complaintTitle: "গোপনে কোনো উদ্বেগ জানাতে চান?",
    complaintBody:
      "নাম, ইমেইল, ফোন নম্বর, অ্যাকাউন্ট বা শিক্ষার্থী আইডি না দিয়েও প্রশাসনিক পর্যালোচনার জন্য নামবিহীন অভিযোগ দিন।",
    complaintLink: "নামবিহীন অভিযোগ দিন",
    alumniKicker: "প্রাক্তন শিক্ষার্থী",
    alumniTitle: "প্রাক্তন শিক্ষার্থীদের কিছু কথা।",
    alumniLink: "প্রাক্তন শিক্ষার্থীদের দেখুন",
  },
} as const;

const extra = {
  en: {
    heroLine: "Academic ability, discipline, values and responsibility, from Play Group to Grade XII in Dakshinkhan, Dhaka.",
    heroCta: "Explore admissions",
    pathKicker: "Wings and versions",
    pathTitle: "Learning paths for every stage",
    paths: [
      ["Junior Wing", "Pre-Primary and Primary. The foundation years focus on building confident learners."],
      ["Senior Wing", "Secondary and Higher Secondary, with a stronger focus on subject depth and examination readiness."],
      ["Bangla Version", "The National Curriculum taught in Bangla, from the early years through Grade XII."],
      ["English Version", "The National Curriculum taught in English, from the early years through Grade XII."],
    ],
    more: "Learn more",
    programIntro: "Junior and Senior Wings give each stage of school its own rhythm, while keeping the full journey connected.",
    tags: [["Play Group – XII", "Bangla Version", "English Version"], ["Culture", "Reading", "Sport", "Trips"], ["Libraries", "Science labs", "Computer labs", "Rooftop gardens"]],
    facilityKicker: "Campus facilities",
    facilityTitle: "Spaces for the whole school day",
    facilityIntro: "Teaching, student activities and everyday school services come together on a ten-storied campus.",
    facilities: [
      ["The campus", "275 Prembagan, Dakshinkhan"],
      ["Science labs", "Physics, Chemistry and Biology"],
      ["Libraries", "More than 10,000 books and digital resources"],
      ["Rooftop gardens", "Planted and cared for by students"],
    ],
    excellenceTitle: "Academic results",
    excellence: [
      ["SSC 2024: 98.48% passed", "128 of 130 candidates passed, with 67 achieving GPA 5."],
      ["HSC 2024: 100% passed", "All 47 candidates passed, with 13 achieving GPA 5."],
      ["Supported classrooms", "Teaching is supported by projectors and laptops, with dedicated science and computer laboratories."],
    ],
    lifeKicker: "Our community",
    lifeTitle: "School life at KCMSC",
    foundedStat: "Year founded",
    studentStat: "Students",
    bookStat: "Books and digital resources",
    faqKicker: "Questions",
    faqTitle: "Frequently asked questions",
    faqs: [
      ["Which classes does the school teach?", "Play Group to Grade XII, across the Junior and Senior Wings."],
      ["Which versions are available?", "Both the Bangla Version and the English Version of the National Curriculum."],
      ["What are the school hours?", "Sunday to Thursday, 7:45 to 2:30."],
      ["Where is the school?", "275, 191 Prembagan Road, Dakshinkhan, Dhaka 1230."],
      ["Can I raise a concern anonymously?", "Yes. Use the confidential complaint form. It does not ask for your name, email, phone number or student ID."],
    ],
  },
  bn: {
    heroLine: "ঢাকার দক্ষিণখানে প্লে গ্রুপ থেকে দ্বাদশ শ্রেণি পর্যন্ত একাডেমিক শিক্ষা, শৃঙ্খলা, মূল্যবোধ ও দায়িত্ববোধ।",
    heroCta: "ভর্তি তথ্য দেখুন",
    pathKicker: "উইং ও ভার্সন",
    pathTitle: "প্রতিটি ধাপের জন্য শিক্ষাপথ",
    paths: [
      ["জুনিয়র উইং", "প্রি-প্রাইমারি ও প্রাইমারি পর্যায়ে আত্মবিশ্বাসী ও কৌতূহলী শিক্ষার্থী গড়ে তোলার ভিত্তি।"],
      ["সিনিয়র উইং", "মাধ্যমিক ও উচ্চমাধ্যমিকে বিষয়ভিত্তিক জ্ঞান এবং পরীক্ষার প্রস্তুতি।"],
      ["বাংলা ভার্সন", "প্রাথমিক পর্যায় থেকে দ্বাদশ শ্রেণি পর্যন্ত বাংলায় জাতীয় শিক্ষাক্রম।"],
      ["ইংরেজি ভার্সন", "প্রাথমিক পর্যায় থেকে দ্বাদশ শ্রেণি পর্যন্ত ইংরেজিতে জাতীয় শিক্ষাক্রম।"],
    ],
    more: "আরও জানুন",
    programIntro: "জুনিয়র ও সিনিয়র উইং শিক্ষার প্রতিটি ধাপকে নিজস্ব কাঠামো দেয় এবং পুরো শিক্ষাযাত্রাকে ধারাবাহিক রাখে।",
    tags: [["প্লে গ্রুপ – দ্বাদশ", "বাংলা ভার্সন", "ইংরেজি ভার্সন"], ["সংস্কৃতি", "বই পড়া", "খেলাধুলা", "শিক্ষা সফর"], ["লাইব্রেরি", "বিজ্ঞান ল্যাব", "কম্পিউটার ল্যাব", "ছাদবাগান"]],
    facilityKicker: "ক্যাম্পাস সুবিধা",
    facilityTitle: "পুরো স্কুলদিনের জন্য পরিসর",
    facilityIntro: "দশতলা ক্যাম্পাসে পাঠদান, শিক্ষার্থী কার্যক্রম ও দৈনন্দিন সেবা একসঙ্গে।",
    facilities: [
      ["ক্যাম্পাস", "২৭৫ প্রেমবাগান, দক্ষিণখান"],
      ["বিজ্ঞান ল্যাব", "পদার্থ, রসায়ন ও জীববিজ্ঞান"],
      ["লাইব্রেরি", "১০,০০০-এর বেশি বই ও ডিজিটাল রিসোর্স"],
      ["ছাদবাগান", "শিক্ষার্থীদের রোপণ ও পরিচর্যায়"],
    ],
    excellenceTitle: "একাডেমিক ফলাফল",
    excellence: [
      ["SSC ২০২৪: পাসের হার ৯৮.৪৮%", "১৩০ জনের মধ্যে ১২৮ জন উত্তীর্ণ, ৬৭ জন GPA 5 পেয়েছে।"],
      ["HSC ২০২৪: পাসের হার ১০০%", "৪৭ জন পরীক্ষার্থীর সবাই উত্তীর্ণ, ১৩ জন GPA 5 পেয়েছে।"],
      ["সহায়ক শ্রেণিকক্ষ", "প্রজেক্টর ও ল্যাপটপ-সহায়ক পাঠদান এবং আলাদা বিজ্ঞান ও কম্পিউটার ল্যাব।"],
    ],
    lifeKicker: "আমাদের পরিবার",
    lifeTitle: "KCMSC-এর শিক্ষাজীবন",
    foundedStat: "প্রতিষ্ঠাকাল",
    studentStat: "শিক্ষার্থী",
    bookStat: "বই ও ডিজিটাল রিসোর্স",
    faqKicker: "প্রশ্নোত্তর",
    faqTitle: "সচরাচর জিজ্ঞাসা",
    faqs: [
      ["কোন কোন শ্রেণিতে পাঠদান করা হয়?", "জুনিয়র ও সিনিয়র উইংয়ে প্লে গ্রুপ থেকে দ্বাদশ শ্রেণি পর্যন্ত।"],
      ["কোন কোন ভার্সন আছে?", "জাতীয় শিক্ষাক্রমের বাংলা ও ইংরেজি উভয় ভার্সন।"],
      ["স্কুলের সময়সূচি কী?", "রবিবার থেকে বৃহস্পতিবার, ৭:৪৫ থেকে ২:৩০।"],
      ["স্কুলটি কোথায়?", "২৭৫, ১৯১ প্রেমবাগান রোড, দক্ষিণখান, ঢাকা ১২৩০।"],
      ["নাম প্রকাশ না করে কি অভিযোগ জানানো যায়?", "হ্যাঁ। গোপনীয় অভিযোগ ফর্মে নাম, ইমেইল, ফোন নম্বর বা শিক্ষার্থী আইডি চাওয়া হয় না।"],
    ],
  },
} as const;

export function LandingExperience({
  locale,
  alumni = [],
  faculty = [],
  notices = [],
  noticesUnavailable = false,
}: {
  locale: Locale;
  alumni?: AlumniMessage[];
  faculty?: FacultyCard[];
  notices?: Notice[];
  noticesUnavailable?: boolean;
}) {
  const t = copy[locale];
  const x = extra[locale];
  const bn = locale === "bn";

  const leaders = [
    {
      number: "01",
      name: "মোঃ খসরু চৌধুরী",
      role: locale === "bn" ? "চেয়ারম্যান" : "Chairman",
      image: "/kcmsc/leadership/chairman.jpg",
      excerpt:
        locale === "bn"
          ? "উন্নত ও আধুনিক শিক্ষার সুযোগ নিয়ে শিক্ষার্থীরা নিশ্চিত সাফল্য অর্জন করবে এবং বিশ্ব নাগরিক হিসেবে গড়ে উঠবে, এটাই আমার একান্ত চাওয়া।"
          : "My hope is that access to modern, forward-looking education will help students achieve success and grow into responsible global citizens.",
    },
    {
      number: "02",
      name: "নীপা চৌধুরী",
      role: locale === "bn" ? "ভাইস চেয়ারম্যান" : "Vice Chairman",
      image: "/kcmsc/leadership/vice-chairman.jpg",
      excerpt:
        locale === "bn"
          ? "শিক্ষা মানে শুধু পুঁথিগত বিদ্যা নয়; জ্ঞানকে জীবনে কাজে লাগানো এবং নিজের সুকুমার বৃত্তি সবার মাঝে ছড়িয়ে দেওয়ার মানসিকতা।"
          : "Education is more than knowledge from books. It is the ability to apply what we learn and share our better qualities with others.",
    },
    {
      number: "03",
      name: "ব্রিঃ জেঃ এ এস এম মুশফিকুর রহমান (অব.)",
      role: locale === "bn" ? "প্রধান উপদেষ্টা" : "Chief Advisor",
      image: "/kcmsc/leadership/chief-advisor.jpg",
      excerpt:
        locale === "bn"
          ? "বর্তমান সময়ের শিক্ষা হতে হবে শিক্ষার্থীবান্ধব, জীবনঘনিষ্ঠ, মানবিক, বিজ্ঞানমুখী ও সর্বাঙ্গীন।"
          : "Education today must be student-centred, relevant to life, humane, science-minded and holistic.",
    },
    {
      number: "04",
      name: "প্রফেসর মোঃ আবদুল বাতেন",
      role: locale === "bn" ? "অধ্যক্ষ" : "Principal",
      image: "/kcmsc/leadership/principal.jpg",
      excerpt:
        locale === "bn"
          ? "শিক্ষা মানুষের সুপ্ত প্রতিভা বিকাশে সহায়তা করে এবং একটি সুন্দর সমাজ ও বিশ্ব গঠনে অনন্য ভূমিকা রাখে।"
          : "Education unlocks human potential and plays a defining role in building a better society and a better world.",
    },
  ];

  const programs = [
    { title: t.academics, body: t.academicsBody, image: "/kcmsc/student-life/students_under_proper_guideline.jpg", alt: bn ? "শ্রেণিকক্ষে বসে লিখছে শিক্ষার্থীরা" : "Students writing at their desks in a classroom", href: `/${locale}/academics` },
    { title: t.life, body: t.lifeBody, image: "/kcmsc/student-life/vibrant_student_culture.jpg", alt: bn ? "রঙ মেখে দলবদ্ধভাবে দাঁড়ানো শিক্ষার্থীরা" : "Students covered in coloured powder posing as a group", href: `/${locale}/student-life` },
    { title: t.campus, body: t.campusBody, image: "/kcmsc/kc/kcmsc1.jpg", alt: bn ? "রাস্তা থেকে দেখা কে সি মডেল স্কুল অ্যান্ড কলেজ ভবন" : "The K C Model School & College building seen from the street", href: `/${locale}/facilities` },
  ];
  const facilityImages = [
    { src: "/kcmsc/kc/kcmsc3.jpg", alt: bn ? "বিদ্যালয় ভবনের ভেতরের উঁচু প্রাঙ্গণ ঘিরে বারান্দাগুলো" : "Galleries around the tall inner courtyard of the school building" },
    { src: "/kcmsc/facilities/chemistry-lab.png", alt: bn ? "রসায়ন ল্যাবে ফ্লাস্ক পর্যবেক্ষণ করছে এক শিক্ষার্থী" : "A student examining a flask in the chemistry laboratory" },
    { src: "/kcmsc/facilities/students_at_library.jpg", alt: bn ? "লাইব্রেরির তাকের পাশে বই পড়ছে শিক্ষার্থীরা" : "Students reading books beside the library shelves" },
    { src: "/kcmsc/facilities/rooftop_garden.jpg", alt: bn ? "ছাদবাগানের গাছের মাঝে একজন বক্তাকে ঘিরে শিক্ষার্থীরা" : "Students gathered around a speaker among the plants of the rooftop garden" },
  ];
  const stats = [
    { value: t.studentsValue, label: x.studentStat },
    { value: t.foundedValue, label: x.foundedStat },
    { value: bn ? "১০,০০০+" : "10,000+", label: x.bookStat },
  ];
  const [featured, ...others] = alumni;
  const alumniText = (m: AlumniMessage) => ({
    name: bn ? m.nameBn : m.nameEn,
    quote: bn ? m.previewBn || m.messageBn : m.previewEn || m.messageEn,
    role: [bn ? m.roleBn : m.roleEn, bn ? m.organizationBn : m.organizationEn].filter(Boolean).join(" · "),
  });

  return (
    <div className="kc-homepage kc-home2" data-no-reveal>
      <section className="h2-hero">
        <Image src="/kcmsc/hero/kcmsc-building.jpg" alt="K C Model School & College campus building" fill priority sizes="100vw" />
        <div className="h2-wrap h2-hero-inner">
          <h1>{bn ? "কে সি মডেল স্কুল অ্যান্ড কলেজ" : "K C Model School & College"}</h1>
          <div className="h2-hero-side">
            <p>{x.heroLine}</p>
            <Link href={`/${locale}/admissions`} className="h2-pill is-light">{x.heroCta} <span aria-hidden="true">→</span></Link>
          </div>
        </div>
      </section>

      <section className="h2-section">
        <Reveal className="h2-wrap h2-split">
          <div>
            <p className="h2-tag">{t.storyKicker}</p>
            <h2 className="h2-big">{t.storyTitle}</h2>
            <p className="h2-muted">{t.storyBody}</p>
            <Link href={`/${locale}/about`} className="h2-link">{t.storyLink} →</Link>
          </div>
          <div>
            <div className="h2-media h2-story">
              <Image src="/kcmsc/media/20250722_090917.jpg" alt="Students gathered in the campus courtyard" fill sizes="(min-width: 900px) 40vw, 100vw" />
            </div>
            <p className="h2-caption">{t.lifeBody}</p>
            <Link href={`/${locale}/student-life`} className="h2-link">{t.lifeLink} →</Link>
          </div>
        </Reveal>
      </section>

      <section className="h2-section is-tint">
        <div className="h2-wrap">
          <p className="h2-kicker">{x.pathKicker}</p>
          <h2 className="h2-title">{x.pathTitle}</h2>
          <div className="h2-cards">
            {x.paths.map(([title, body], index) => (
              <Reveal key={title} delay={index * 80} className="h2-card">
                <span className="h2-num">0{index + 1}</span>
                <h3>{title}</h3>
                <p>{body}</p>
                <Link href={`/${locale}/academics`} className="h2-link">{x.more}</Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="h2-section is-dark">
        <div className="h2-wrap">
          <div className="h2-head">
            <div>
              <p className="h2-kicker">{t.focusKicker}</p>
              <h2 className="h2-title">{t.focusTitle}</h2>
            </div>
            <p>{x.programIntro}</p>
          </div>
          <ol className="h2-programs">
            {programs.map((item, index) => (
              <li key={item.title}>
                <Reveal className="h2-program">
                  <div>
                    <h3><span>0{index + 1}</span><Link href={item.href}>{item.title}</Link></h3>
                    <p>{item.body}</p>
                    <ul>{x.tags[index]!.map((tag) => <li key={tag}>{tag}</li>)}</ul>
                  </div>
                  <div className="h2-media">
                    <Image src={item.image} alt={item.alt} fill sizes="(min-width: 900px) 280px, 100vw" />
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <NoticeNewsSection locale={locale} notices={notices} unavailable={noticesUnavailable} />

      <section className="h2-section">
        <div className="h2-wrap">
          <div className="h2-head">
            <div>
              <p className="h2-kicker">{x.facilityKicker}</p>
              <h2 className="h2-title">{x.facilityTitle}</h2>
            </div>
            <p>{x.facilityIntro}</p>
          </div>
          <div className="h2-bento">
            {x.facilities.map(([title, sub], index) => (
              <Link key={title} href={`/${locale}/facilities`} className="h2-media h2-tile">
                <Image src={facilityImages[index]!.src} alt={facilityImages[index]!.alt} fill sizes="(min-width: 900px) 33vw, 100vw" />
                <span><strong>{title}</strong><small>{sub}</small></span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="h2-section is-tint">
        <div className="h2-wrap">
          <div className="h2-excel-head">
            <Link href={`/${locale}/admissions`} className="h2-pill">{t.admissionLink}</Link>
            <p>{t.resultsBody}</p>
            <h2 className="h2-title">{x.excellenceTitle}</h2>
          </div>
          <div className="h2-excel">
            <div className="h2-media">
              <Image src="/kcmsc/media/IMG-20260113-WA0005.jpg" alt="Students and teachers with trophies on campus" fill sizes="(min-width: 900px) 45vw, 100vw" />
            </div>
            <ul>
              {x.excellence.map(([title, body]) => (
                <li key={title}><h3>{title}</h3><p>{body}</p></li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="h2-section">
        <div className="h2-wrap">
          <p className="h2-kicker">{featured ? t.alumniKicker : x.lifeKicker}</p>
          <h2 className="h2-title">{featured ? t.alumniTitle : x.lifeTitle}</h2>
          <div className="h2-media h2-banner">
            <Image src="/kcmsc/student-life/students_having_fun_after_sports.jpg" alt="Students and staff after a sports event" fill sizes="(min-width: 1200px) 1180px, 100vw" />
          </div>
          <div className={`h2-story-row${featured ? " has-quote" : ""}`}>
            {featured ? (
              <figure className="h2-quote">
                {featured.photoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={featured.photoUrl} alt={alumniText(featured).name} />
                ) : null}
                <blockquote>“{alumniText(featured).quote}”</blockquote>
                <figcaption><strong>{alumniText(featured).name}</strong><span>{alumniText(featured).role}</span></figcaption>
              </figure>
            ) : null}
            <dl className="h2-stats">
              {stats.map((s) => (
                <div key={s.label}><dt>{s.label}</dt><dd>{s.value}</dd></div>
              ))}
            </dl>
          </div>
          {others.length ? (
            <div className="h2-cards is-three">
              {others.map((m) => (
                <figure key={m.id} className="h2-card">
                  <blockquote>“{alumniText(m).quote}”</blockquote>
                  <figcaption><strong>{alumniText(m).name}</strong><span>{alumniText(m).role}</span></figcaption>
                </figure>
              ))}
            </div>
          ) : null}
          {featured ? <Link href={`/${locale}/alumni`} className="h2-link">{t.alumniLink} →</Link> : null}
        </div>
      </section>

      {faculty.length > 0 && (
        <section className="h2-section is-dark">
          <div className="h2-wrap h2-split is-middle">
            <div className="h2-min"><FacultyShowcase locale={locale} faculty={faculty} ariaLabel={t.facultyKicker} /></div>
            <div>
              <p className="h2-kicker">{t.facultyKicker}</p>
              <h2 className="h2-title">{t.facultyTitle}</h2>
              <p className="h2-muted">{t.facultyBody}</p>
              <Link href={`/${locale}/teachers`} className="h2-pill is-light">{t.facultyLink} →</Link>
            </div>
          </div>
        </section>
      )}

      <section className="h2-section is-tint">
        <div className="h2-wrap">
          <div className="h2-head">
            <div>
              <p className="h2-kicker">{t.leadershipKicker}</p>
              <h2 className="h2-title">{t.leadershipTitle}</h2>
            </div>
            <p>{t.leadershipBody}</p>
          </div>
          <div className="h2-leaders">
            {leaders.map((leader) => (
              <article key={leader.number} className="h2-card">
                <div className="h2-media">
                  <Image src={leader.image} alt={leader.name} fill sizes="(min-width: 900px) 25vw, 50vw" />
                </div>
                <small>{leader.role}</small>
                <h3 className="font-bangla" lang="bn">{leader.name}</h3>
                <p>“{leader.excerpt}”</p>
                <Link href={`/${locale}/leadership-messages#message-${leader.number}`} className="h2-link">{t.readMessage}</Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="h2-section">
        <div className="h2-wrap">
          <p className="h2-kicker">{x.faqKicker}</p>
          <h2 className="h2-title">{x.faqTitle}</h2>
          <div className="h2-faq">
            {x.faqs.map(([question, answer], index) => (
              <details key={question} open={index === 0}>
                <summary>{question}</summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
          <div className="h2-concern">
            <div>
              <h3>{t.complaintTitle}</h3>
              <p>{t.complaintBody}</p>
            </div>
            <Link href={`/${locale}/complaints`} className="h2-pill">{t.complaintLink}</Link>
          </div>
        </div>
      </section>

      <section className="h2-section is-dark">
        <div className="h2-wrap h2-split is-middle">
          <div>
            <p className="h2-kicker">{t.admissionKicker}</p>
            <h2 className="h2-title">{t.admissionTitle}</h2>
            <p className="h2-muted">{t.admissionBody}</p>
            <div className="h2-buttons">
              <Link href={`/${locale}/admissions`} className="h2-pill is-light">{t.admissionLink}</Link>
              <Link href={`/${locale}/contact`} className="h2-pill is-outline">{t.contactLink}</Link>
            </div>
          </div>
          <div className="h2-media h2-map">
            <iframe
              src="https://maps.google.com/maps?q=23.858109%2C90.41308&z=15&output=embed"
              title={bn ? "কে সি মডেল স্কুল অ্যান্ড কলেজের অবস্থান" : "K C Model School & College campus map"}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
        </div>
      </section>

      <section className="h2-section is-tint">
        <div className="h2-wrap"><NoticeSubscribeForm locale={locale} /></div>
      </section>
    </div>
  );
}
