"use client";

import { useMemo, useState } from "react";
import {
  FiArrowRight, FiArrowUpRight, FiBookOpen, FiChevronDown, FiCreditCard, FiFileText, FiSearch,
  FiUsers, FiClock, FiBriefcase, FiShield, FiAward, FiX,
} from "react-icons/fi";
import { SubHero } from "@/components/home/SubHero";
import "@/components/home/home.css";

type Article = {
  id: string; slug: string; questionEn: string; questionBn: string;
  answerEn: string; answerBn: string; categoryEn: string; categoryBn: string;
  isFeatured: boolean;
};

const PAGE_SIZE = 6;
const iconFor = (name: string) => {
  const n = name.toLowerCase();
  if (n.includes("admission")) return FiBookOpen;
  if (n.includes("fee") || n.includes("financial")) return FiCreditCard;
  if (n.includes("school time") || n.includes("shift")) return FiClock;
  if (n.includes("student") || n.includes("class")) return FiUsers;
  if (n.includes("teacher") || n.includes("recruit")) return FiBriefcase;
  if (n.includes("result") || n.includes("academic")) return FiAward;
  if (n.includes("rule") || n.includes("general")) return FiShield;
  return FiFileText;
};

export default function HelpCenterExplorer({ articles, locale }: { articles: Article[]; locale: "en" | "bn" }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [open, setOpen] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const bn = locale === "bn";
  const categories = useMemo(() => Array.from(new Set(articles.map((a) => bn ? a.categoryBn : a.categoryEn))).sort((a,b) => a.localeCompare(b, bn ? "bn" : "en")), [articles, bn]);
  const featured = useMemo(() => articles.filter((a) => a.isFeatured).slice(0, 3), [articles]);
  const filtered = useMemo(() => {
    const q = query.trim().toLocaleLowerCase();
    return articles.filter((a) => {
      const name = bn ? a.categoryBn : a.categoryEn;
      const text = [a.questionEn, a.questionBn, a.answerEn, a.answerBn, a.categoryEn, a.categoryBn].join(" ").toLocaleLowerCase();
      return (category === "all" || name === category) && (!q || text.includes(q));
    });
  }, [articles, bn, category, query]);
  const hasFilter = Boolean(query.trim()) || category !== "all";
  const visible = filtered.slice(0, page * PAGE_SIZE);
  const setTopic = (value: string) => { setCategory(value); setPage(1); setOpen(null); };
  const clearFilters = () => { setQuery(""); setTopic("all"); };

  const categoryOf = (a: Article) => (bn ? a.categoryBn : a.categoryEn);
  const question = (a: Article) => (bn ? a.questionBn : a.questionEn);

  return (
    <div className="kc-homepage kc-home2" data-no-reveal>
      <SubHero
        image="/kcmsc/media/team2.jpg"
        imageAlt={bn ? "মাঠে বিদ্যালয়ের ফুটবল দল" : "A school football team on the field"}
        position="50% 55%"
        kicker={bn ? "সহায়তা কেন্দ্র" : "K C Model School & College · Help center"}
        title={bn ? "কীভাবে সাহায্য করতে পারি?" : "How can we help you?"}
        body={bn ? "ভর্তি, ফি, একাডেমিক তথ্য এবং স্কুলের বিভিন্ন সেবা সম্পর্কে উত্তর খুঁজুন।" : "Find clear answers about admissions, fees, academics and school services."}
      />

      <section className="h2-section">
        <div className="h2-wrap">
          <label className="h2-search">
            <FiSearch aria-hidden="true" />
            <input
              value={query}
              onChange={(e) => { setQuery(e.target.value); setPage(1); }}
              aria-label={bn ? "প্রশ্ন খুঁজুন" : "Search questions"}
              placeholder={bn ? "আপনার প্রশ্ন লিখুন..." : "Search for a question or topic..."}
            />
            {query ? (
              <button type="button" aria-label={bn ? "মুছুন" : "Clear search"} onClick={() => { setQuery(""); setPage(1); }}><FiX /></button>
            ) : null}
            <span>{articles.length} {bn ? "টি উত্তর" : "answers"}</span>
          </label>

          {!hasFilter ? (
            <>
              {featured.length > 0 ? (
                <div className="h2-block">
                  <div className="h2-head">
                    <div>
                      <p className="h2-kicker">01 / {bn ? "দ্রুত উত্তর" : "Quick answers"}</p>
                      <h2 className="h2-title">{bn ? "জনপ্রিয় প্রশ্ন" : "Popular questions"}</h2>
                    </div>
                  </div>
                  <div className="h2-topics">
                    {featured.map((a) => (
                      <button key={a.id} type="button" onClick={() => { setTopic(categoryOf(a)); setOpen(a.id); }}>
                        <i aria-hidden="true"><FiBookOpen /></i>
                        <b>{question(a)}</b>
                        <FiArrowUpRight aria-hidden="true" />
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}

              {categories.length > 0 ? (
                <div className="h2-block">
                  <div className="h2-head">
                    <div>
                      <p className="h2-kicker">{featured.length > 0 ? "02" : "01"} / {bn ? "বিষয় অনুযায়ী খুঁজুন" : "Browse by topic"}</p>
                      <h2 className="h2-title">{bn ? "আপনার প্রয়োজনীয় বিষয় বেছে নিন" : "What do you need help with?"}</h2>
                    </div>
                  </div>
                  <div className="h2-topics">
                    {categories.map((c) => {
                      const Icon = iconFor(c);
                      const count = articles.filter((a) => categoryOf(a) === c).length;
                      return (
                        <button key={c} type="button" onClick={() => setTopic(c)}>
                          <i aria-hidden="true"><Icon /></i>
                          <b>{c}<small>{count} {bn ? "টি প্রশ্ন" : count === 1 ? "article" : "articles"}</small></b>
                          <FiArrowRight aria-hidden="true" />
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : null}
            </>
          ) : (
            <div className="h2-block">
              <div className="h2-chips">
                <button type="button" className={category === "all" ? "is-active" : undefined} onClick={() => setTopic("all")}>{bn ? "সব প্রশ্ন" : "All questions"}</button>
                {categories.map((c) => (
                  <button key={c} type="button" className={category === c ? "is-active" : undefined} onClick={() => setTopic(c)}>{c}</button>
                ))}
                <button type="button" onClick={clearFilters}>{bn ? "মুছুন" : "Clear"}</button>
              </div>

              <div className="h2-head">
                <div>
                  <p className="h2-kicker">{category === "all" ? (bn ? "সার্চের ফলাফল" : "Search results") : category}</p>
                  <h2 className="h2-title">{bn ? "প্রশ্ন ও উত্তর" : "Questions & answers"}</h2>
                </div>
                <p>{filtered.length} {bn ? "টি পাওয়া গেছে" : filtered.length === 1 ? "result" : "results"}</p>
              </div>

              {filtered.length ? (
                <div className="h2-faqs">
                  {visible.map((a) => {
                    const expanded = open === a.id;
                    return (
                      <article id={`article-${a.id}`} key={a.id} className={expanded ? "is-open" : undefined}>
                        <button type="button" aria-expanded={expanded} onClick={() => setOpen(expanded ? null : a.id)}>
                          <span><small>{categoryOf(a)}</small>{question(a)}</span>
                          <FiChevronDown aria-hidden="true" />
                        </button>
                        {expanded ? <p>{bn ? a.answerBn : a.answerEn}</p> : null}
                      </article>
                    );
                  })}
                  {visible.length < filtered.length ? (
                    <button type="button" className="h2-pill" onClick={() => setPage((p) => p + 1)}>{bn ? "আরও প্রশ্ন দেখুন" : "Load more questions"}</button>
                  ) : null}
                </div>
              ) : (
                <div className="h2-empty">
                  <h3>{bn ? "কোনো ফলাফল পাওয়া যায়নি" : "No matching answers"}</h3>
                  <p>{bn ? "অন্য শব্দ দিয়ে খুঁজুন অথবা অন্য বিষয় নির্বাচন করুন।" : "Try another search term or browse a different topic."}</p>
                  <button type="button" className="h2-pill" onClick={clearFilters}>{bn ? "সব বিষয় দেখুন" : "Browse all topics"}</button>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      <section className="h2-section is-dark">
        <div className="h2-wrap">
          <p className="h2-kicker">{bn ? "কেসিএমএসসি সহায়তা" : "KCMSC support"}</p>
          <h2 className="h2-title">{bn ? "আরও তথ্য প্রয়োজন?" : "Need information specific to your situation?"}</h2>
          <p className="h2-muted">{bn ? "ফি, ভর্তি বা প্রশাসনিক বিষয়ে নিশ্চিত তথ্যের জন্য স্কুল অফিসের সাথে যোগাযোগ করুন।" : "For current fees, admission decisions or administrative matters, contact the school directly."}</p>
          <a href={`/${locale}/contact`} className="h2-pill is-light">{bn ? "স্কুলে যোগাযোগ করুন" : "Contact the school"} <span aria-hidden="true">↗</span></a>
        </div>
      </section>
    </div>
  );
}
