"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Calendar,
  Clock,
  Lightbulb,
  HelpCircle,
  PhoneCall,
  ArrowRight,
  TrendingUp,
  Languages,
} from "lucide-react";
import { getPostLocalizedContent, type BlogPostRecord } from "@/lib/blogEngine";
import { useLanguage } from "@/context/LanguageContext";
import LiveReaderBar from "@/components/blog/LiveReaderBar";
import BlogInteractions from "@/components/blog/BlogInteractions";

interface BlogPostClientProps {
  post: BlogPostRecord;
  related: BlogPostRecord[];
  initialLiked: boolean;
}

function formatLongDate(dateStr: string, lang: "en" | "gu"): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return new Intl.DateTimeFormat(lang === "gu" ? "gu-IN" : "en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(dt);
}

export default function BlogPostClient({
  post,
  related,
  initialLiked,
}: BlogPostClientProps) {
  const { language, setLanguage } = useLanguage();
  const blogLang: "en" | "gu" = language === "gu" ? "gu" : "en";
  const isGu = blogLang === "gu";

  const localized = useMemo(() => getPostLocalizedContent(post, blogLang), [post, blogLang]);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
      {/* Breadcrumb + Language Switcher + Live Readers */}
      <nav aria-label="Breadcrumb" className="flex items-center justify-between gap-3 flex-wrap">
        <Link
          href="/blog"
          className="inline-flex items-center min-h-[44px] text-sm font-semibold text-[#0B3C2D] hover:text-[#D98A2B] transition-colors"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          {isGu ? "બધા દૈનિક લેખો" : "All Daily Insights"}
        </Link>

        <div className="flex items-center gap-3 flex-wrap">
          <div
            role="group"
            aria-label="Article language selector"
            className="inline-flex items-center gap-1 p-1 rounded-full bg-white border border-[#0B3C2D]/15 shadow-xs"
          >
            <span className="pl-2 pr-1 text-xs text-[#5E5852] inline-flex items-center">
              <Languages className="w-3.5 h-3.5 text-[#D98A2B]" />
            </span>
            <button
              type="button"
              onClick={() => setLanguage("en")}
              className={`min-h-[32px] px-3 py-1 rounded-full text-xs font-bold transition-all cursor-pointer ${
                !isGu
                  ? "bg-[#0B3C2D] text-white"
                  : "text-[#13221C] hover:bg-[#F8F4EE]"
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => setLanguage("gu")}
              className={`min-h-[32px] px-3 py-1 rounded-full text-xs font-bold transition-all cursor-pointer ${
                isGu
                  ? "bg-[#0B3C2D] text-white"
                  : "text-[#13221C] hover:bg-[#F8F4EE]"
              }`}
            >
              ગુજરાતી
            </button>
          </div>

          <LiveReaderBar
            slug={post.slug}
            initialViews={post.views}
            initialLikes={post.likes}
          />
        </div>
      </nav>

      {/* Main Article Card */}
      <article className="bg-white rounded-3xl border border-[#0B3C2D]/10 shadow-md overflow-hidden">
        <div className="aspect-[1200/630] bg-[#0B3C2D] w-full overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`/api/blog/image/${post.slug}`}
            alt={localized.title}
            width={1200}
            height={630}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="p-6 sm:p-10 lg:p-12 space-y-8">
          <header className="space-y-4 border-b border-[#0B3C2D]/10 pb-7">
            <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-ink-muted">
              <span className="px-3 py-1 rounded-full bg-[#e4eee9] text-[#0B3C2D] font-bold">
                {localized.category}
              </span>
              <span className="inline-flex items-center">
                <Calendar className="w-3.5 h-3.5 mr-1.5 text-[#D98A2B]" />
                {formatLongDate(post.publishedDate, blogLang)}
              </span>
              <span className="inline-flex items-center">
                <Clock className="w-3.5 h-3.5 mr-1.5 text-[#D98A2B]" />
                {post.readingMinutes} {isGu ? "મિનિટ વાંચન" : "min read"}
              </span>
              {post.trendSource === "google_news_rss" && (
                <span className="inline-flex items-center text-[#0B3C2D] font-semibold">
                  <TrendingUp className="w-3.5 h-3.5 mr-1 text-[#D98A2B]" />
                  {isGu ? "ચર્ચિત વિષય" : "Trending Topic"}
                </span>
              )}
            </div>

            <h1 className="text-3xl sm:text-4xl font-serif-display font-bold text-[#0B3C2D] leading-tight">
              {localized.title}
            </h1>

            <p className="text-base sm:text-lg text-ink-muted leading-relaxed">
              {localized.excerpt}
            </p>

            <div className="text-xs font-semibold text-[#0B3C2D]">
              {isGu ? "લેખક: " : "Written by "}
              <Link href="/about" className="underline decoration-[#D98A2B] underline-offset-4">
                {isGu ? "નિકુંજ ધનાણી" : "Nikunj Dhanani"}
              </Link>{" "}
              {isGu
                ? "· ફેમિલી કાઉન્સેલર અને પેરેન્ટિંગ કોચ"
                : "· Family Counselor, Parenting Coach & Keynote Speaker"}
            </div>
          </header>

          {/* Structured Sections */}
          <div className="space-y-7 text-[#13221C] leading-relaxed">
            {localized.sections.map((section, idx) => (
              <section key={idx} className="space-y-3">
                <h2 className="text-xl sm:text-2xl font-serif-display font-bold text-[#0B3C2D]">
                  {section.heading}
                </h2>
                {section.paragraphs.map((p, pIdx) => (
                  <p key={pIdx} className="text-base text-[#293832] leading-relaxed">
                    {p}
                  </p>
                ))}
                {section.bullets && section.bullets.length > 0 && (
                  <ul className="space-y-2.5 pl-1 pt-1">
                    {section.bullets.map((item, bIdx) => (
                      <li
                        key={bIdx}
                        className="flex items-start gap-3 text-base text-[#293832]"
                      >
                        <span className="mt-2 w-2 h-2 rounded-full bg-[#D98A2B] shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </div>

          {/* Takeaway & Reflection Boxes */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
            <div className="rounded-2xl bg-[#F8F4EE] border border-[#0B3C2D]/10 p-5 space-y-2">
              <div className="flex items-center text-xs font-bold uppercase tracking-wider text-[#0B3C2D]">
                <Lightbulb className="w-4 h-4 mr-2 text-[#D98A2B]" />
                {isGu ? "મુખ્ય બોધ" : "Key Takeaway"}
              </div>
              <p className="text-sm text-[#13221C] leading-relaxed font-medium">
                {localized.takeaway}
              </p>
            </div>

            <div className="rounded-2xl bg-[#e4eee9]/60 border border-[#0B3C2D]/10 p-5 space-y-2">
              <div className="flex items-center text-xs font-bold uppercase tracking-wider text-[#0B3C2D]">
                <HelpCircle className="w-4 h-4 mr-2 text-[#D98A2B]" />
                {isGu ? "આજની રાતનો વિચાર" : "Tonight's Reflection"}
              </div>
              <p className="text-sm text-[#13221C] leading-relaxed font-medium">
                {localized.reflectionPrompt}
              </p>
            </div>
          </div>

          {/* Like & Share */}
          <BlogInteractions
            slug={post.slug}
            title={localized.title}
            initialLikes={post.likes}
            initialLiked={initialLiked}
          />
        </div>
      </article>

      {/* Counseling CTA */}
      <section className="rounded-3xl bg-[#0B3C2D] text-white p-7 sm:p-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6 shadow-md">
        <div className="space-y-2 max-w-xl">
          <span className="text-xs font-bold uppercase tracking-widest text-[#D98A2B]">
            {isGu ? "૧૦૦% ખાનગી અને વિશ્વાસપાત્ર કાઉન્સેલિંગ" : "100% Confidential Counseling"}
          </span>
          <h2 className="text-2xl font-serif-display font-bold">
            {isGu
              ? "શું તમે પણ આ પરિસ્થિતિમાંથી પસાર થઈ રહ્યા છો? નિકુંજ ધનાણી સાથે ખુલ્લા દિલે વાત કરો."
              : "Feel like this story describes your home? Talk privately with Nikunj Dhanani."}
          </h2>
          <p className="text-sm text-[#E4EEE9]/90 leading-relaxed">
            {isGu
              ? "દરેક સત્ર સીધું નિકુંજ ધનાણી દ્વારા લેવામાં આવે છે—મોટા વરાછા, સુરતમાં રૂબરૂ અથવા દુનિયામાં ગમે ત્યાંથી Zoom / Google Meet પર."
              : "Articles can only cover the common side of a problem—real clarity starts when someone listens to your personal story. Sessions are available in Mota Varachha, Surat or privately on Zoom/Google Meet."}
          </p>
        </div>
        <Link
          href="/contact#booking"
          className="inline-flex items-center justify-center min-h-[44px] px-6 py-3.5 rounded-full bg-[#D98A2B] hover:bg-[#bd7522] text-[#13221C] text-sm font-bold shrink-0 transition-colors"
        >
          <PhoneCall className="w-4 h-4 mr-2" />
          {isGu ? "ખાનગી સત્ર બુક કરો" : "Book a Private Session"}
        </Link>
      </section>

      {/* Related Reads */}
      {related.length > 0 && (
        <section className="space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-serif-display font-bold text-[#0B3C2D]">
              {isGu ? "આગળ વાંચો" : "Read Next"}
            </h2>
            <Link
              href="/blog"
              className="inline-flex items-center text-sm font-semibold text-[#0B3C2D] hover:text-[#D98A2B]"
            >
              {isGu ? "બધા લેખ જુઓ" : "View all"} <ArrowRight className="w-4 h-4 ml-1" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {related.map((item) => {
              const relLoc = getPostLocalizedContent(item, blogLang);
              return (
                <Link
                  key={item.slug}
                  href={`/blog/${item.slug}`}
                  className="bg-white rounded-2xl border border-[#0B3C2D]/10 p-5 hover:shadow-md transition-all space-y-2"
                >
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#D98A2B]">
                    {relLoc.category}
                  </span>
                  <h3 className="text-base font-serif-display font-bold text-[#0B3C2D] leading-snug">
                    {relLoc.title}
                  </h3>
                  <p className="text-xs text-ink-muted line-clamp-2">{relLoc.excerpt}</p>
                </Link>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
