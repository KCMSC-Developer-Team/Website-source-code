import { publicPageMetadata } from "@/lib/seo";
import { getDictionary, isLocale, type Locale } from "@/i18n/config";
import { notFound } from "next/navigation";
import { SubHero } from "@/components/home/SubHero";
import "@/components/home/home.css";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale === "bn" ? "bn" as const : "en" as const;
  return publicPageMetadata({ locale, path: "contact", title: "Contact KCMSC", titleBn: "কেসিএমএসসির সঙ্গে যোগাযোগ", description: "Find KCMSC contact information and campus location.", descriptionBn: "কেসিএমএসসির যোগাযোগ তথ্য ও ক্যাম্পাসের অবস্থান জানুন।" });
}

export default async function ContactPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  if (!isLocale((await params).locale)) notFound();

  const locale: Locale = (await params).locale as Locale;
  const dict = getDictionary(locale);
  const page = dict.contactPage;

  const bn = locale === "bn";
  const details = [
    { label: bn ? "ঠিকানা" : "Address", value: dict.footer.address },
    { label: bn ? "ফোন" : "Phone", value: dict.footer.phone },
    { label: bn ? "মোবাইল" : "Mobile", value: dict.footer.mobile },
    { label: bn ? "ইমেইল" : "Email", value: dict.footer.email, href: `mailto:${dict.footer.email}` },
    { label: bn ? "ওয়েবসাইট" : "Website", value: dict.footer.website },
  ].filter((item) => item.value);

  return (
    <div className="kc-homepage kc-home2" data-no-reveal>
      <SubHero
        image="/kcmsc/kc/kcmsc2.JPG"
        imageAlt={bn ? "ক্যাম্পাস ভবনের ভেতরের দৃশ্য" : "Inside the campus building"}
        position="50% 25%"
        kicker={bn ? "কেসিএমএসসি" : "K C Model School & College"}
        title={page.heading}
        body={page.intro}
      />

      <section className="h2-section">
        <div className="h2-wrap h2-contact">
          <address>
            <p className="h2-kicker">01 / {bn ? "যোগাযোগের তথ্য" : "Get in touch"}</p>
            <dl>
              {details.map((item) => (
                <div key={item.label}>
                  <dt>{item.label}</dt>
                  <dd>{item.href ? <a href={item.href}>{item.value}</a> : item.value}</dd>
                </div>
              ))}
            </dl>
          </address>

          <div className="h2-map">
            <p>
              {bn
                ? "উত্তরার কাছে দক্ষিণখানে অবস্থিত ক্যাম্পাসটির অবস্থান গুগল ম্যাপে দেখুন।"
                : "See the campus location — near Uttara, Dakshinkhan — on Google Maps."}
            </p>
            <iframe
              src="https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d7297.776086443836!2d90.41308!3d23.858109!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3755c5c555555555%3A0x89fc3a22dc626e58!2sK%20C%20MODEL%20SCHOOL%20%26%20COLLEGE!5e0!3m2!1sen!2sbd!4v1791212644537!5m2!1sen!2sbd"
              width="600"
              height="450"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
              title="K C Model School & College location"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
