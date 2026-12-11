"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import Link from "next/link";
import {
  Search,
  Eye,
  Heart,
  Clock,
  Sparkles,
  ArrowRight,
  Radio,
  Calendar,
  TrendingUp,
  Languages,
} from "lucide-react";
import {
  getPostLocalizedContent,
  type BlogCategorySlug,
  type BlogPostRecord,
} from "@/lib/blogEngine";
import { useLanguage } from "@/context/LanguageContext";

export interface BlogPostWithPresence extends BlogPostRecord {
  activeReaders: number;
}

interface BlogDirectoryClientProps {
  initialPosts: BlogPostWithPresence[];
  todayDate: string;
  initialTotalActive: number;
  categories: Array<{ slug: BlogCategorySlug; label: string; labelGu: string }>;
}

function formatReadableDate(dateStr: string, lang: "en" | "gu"): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return new Intl.DateTimeFormat(lang === "gu" ? "gu-IN" : "en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(dt);
}

export default function BlogDirectoryClient({
  initialPosts,
  todayDate,
  initialTotalActive,
  categories,
}: BlogDirectoryClientProps) {
  const { language, setLanguage } = useLanguage();
  const blogLang: "en" | "gu" = language === "gu" ? "gu" : "en";
  const isGu = blogLang === "gu";

  const [posts, setPosts] = useState<BlogPostWithPresence[]>(initialPosts);
  const [totalActiveReaders, setTotalActiveReaders] = useState<number>(initialTotalActive);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [rawSearch, setRawSearch] = useState<string>("");
  const [debouncedSearch, setDebouncedSearch] = useState<string>("");
  const abortRef = useRef<AbortController | null>(null);

  // Debounce search input (250ms)
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(rawSearch.trim().toLowerCase());
    }, 250);
    return () => clearTimeout(timer);
  }, [rawSearch]);

  // Real-time reader & view polling every 10s when tab is visible
  useEffect(() => {
    let active = true;

    const fetchLiveStats = async () => {
      if (typeof document !== "undefined" && document.visibilityState !== "visible") {
        return;
      }
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const res = await fetch("/api/blog/stats", {
          signal: controller.signal,
          cache: "no-store",
        });
        if (!res.ok || !active) return;
        const data = await res.json();
        if (!data?.success || !data?.bySlug || !active) return;

        setTotalActiveReaders(Number(data.totalActiveReaders) || 0);
        setPosts((prev) =>
          prev.map((post) => {
            const live = data.bySlug[post.slug];
            if (!live) return post;
            return {
              ...post,
              views: Number(live.views) || post.views,
              likes: Number(live.likes) || post.likes,
              activeReaders: Number(live.activeReaders) || 0,
            };
          })
        );
      } catch {
        // Ignore aborted or transient polling errors
      }
    };

    fetchLiveStats();
    const interval = setInterval(fetchLiveStats, 10_000);
    const onVisibility = () => {
      if (document.visibilityState === "visible") fetchLiveStats();
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      active = false;
      clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisibility);
      abortRef.current?.abort();
    };
  }, []);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: posts.length };
    for (const cat of categories) {
      counts[cat.slug] = posts.filter((p) => p.categorySlug === cat.slug).length;
    }
    return counts;
  }, [posts, categories]);

  const filteredPosts = useMemo(() => {
    return posts.filter((post) => {
      const catMatch = selectedCategory === "all" || post.categorySlug === selectedCategory;
      if (!catMatch) return false;
      if (!debouncedSearch) return true;
      const guLoc = getPostLocalizedContent(post, "gu");
      return (
        post.title.toLowerCase().includes(debouncedSearch) ||
        post.excerpt.toLowerCase().includes(debouncedSearch) ||
        post.category.toLowerCase().includes(debouncedSearch) ||
        guLoc.title.toLowerCase().includes(debouncedSearch) ||
        guLoc.excerpt.toLowerCase().includes(debouncedSearch) ||
        guLoc.category.toLowerCase().includes(debouncedSearch) ||
        (post.trendKeyword?.toLowerCase().includes(debouncedSearch) ?? false)
      );
    });
  }, [posts, selectedCategory, debouncedSearch]);

  const featuredTodayPost = useMemo(() => {
    if (selectedCategory !== "all" || debouncedSearch) return null;
    return filteredPosts[0] ?? null;
  }, [filteredPosts, selectedCategory, debouncedSearch]);

  const localizedFeatured = useMemo(
    () => (featuredTodayPost ? getPostLocalizedContent(featuredTodayPost, blogLang) : null),
    [featuredTodayPost, blogLang]
  );

  const gridPosts = useMemo(() => {
    if (featuredTodayPost) {
      return filteredPosts.slice(1);
    }
    return filteredPosts;
  }, [filteredPosts, featuredTodayPost]);

  return (
    <div className="bg-[#F8F4EE] min-h-screen py-12 md:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Hero Header */}
        <header className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex flex-wrap items-center justify-center gap-2.5">
            <span className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-[#0B3C2D]/10 text-[#0B3C2D] text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 mr-1.5 text-[#D98A2B]" />
              {isGu ? "નિકુંજ ધનાણી દ્વારા દૈનિક જીવન-ચિંતન" : "Daily Insights by Nikunj Dhanani"}
            </span>
            <span
              className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-white border border-[#0B3C2D]/15 text-xs font-semibold text-[#0B3C2D] shadow-xs"
              aria-live="polite"
            >
              <span className="relative flex h-2 w-2 mr-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-600" />
              </span>
              {totalActiveReaders > 0
                ? isGu
                  ? `અત્યારે ${totalActiveReaders} વાચકો ઓનલાઇન છે`
                  : `${totalActiveReaders} ${totalActiveReaders === 1 ? "reader" : "readers"} online now`
                : isGu
                  ? "લાઇવ વાચક ટ્રેકર ચાલુ છે"
                  : "Live reader tracker active"}
            </span>
          </div>

          <h1 className="text-4xl sm:text-5xl font-serif-display font-bold text-[#0B3C2D] leading-tight">
            {isGu
              ? "ઘરની શાંતિ, સંબંધો અને મનની હળવાશ પર રોજના સરળ લેખો"
              : "Daily Reflections on Family Calm, Relationships & Resilience"}
          </h1>
          <p className="text-base sm:text-lg text-ink-muted leading-relaxed">
            {isGu ? (
              <>
                <span className="font-semibold text-[#0B3C2D]">નિકુંજ ધનાણી</span> દ્વારા દરરોજ એક સરળ અને દિલને સ્પર્શતો લેખ—એવી રોજિંદી તકલીફો પર જે લોકો મનમાં દબાવીને જીવે છે.
              </>
            ) : (
              <>
                One fresh, simple everyday article published every day by{" "}
                <span className="font-semibold text-[#0B3C2D]">Nikunj Dhanani</span>—about real problems people quietly carry at home and work.
              </>
            )}
          </p>

          {/* English / Gujarati Language Switcher */}
          <div className="pt-1 flex justify-center">
            <div
              role="group"
              aria-label="Blog language selector"
              className="inline-flex items-center gap-1 p-1 rounded-full bg-white border border-[#0B3C2D]/15 shadow-xs"
            >
              <span className="pl-2.5 pr-1 text-xs font-semibold text-[#5E5852] inline-flex items-center">
                <Languages className="w-3.5 h-3.5 text-[#D98A2B]" />
              </span>
              <button
                type="button"
                onClick={() => setLanguage("en")}
                className={`min-h-[36px] px-4 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  !isGu
                    ? "bg-[#0B3C2D] text-white shadow-xs"
                    : "text-[#13221C] hover:bg-[#F8F4EE]"
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => setLanguage("gu")}
                className={`min-h-[36px] px-4 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  isGu
                    ? "bg-[#0B3C2D] text-white shadow-xs"
                    : "text-[#13221C] hover:bg-[#F8F4EE]"
                }`}
              >
                ગુજરાતી
              </button>
            </div>
          </div>
        </header>

        {/* Category Filters & Search */}
        <section
          aria-label="Filter blog articles"
          className="bg-white/85 backdrop-blur-md rounded-2xl border border-[#0B3C2D]/10 p-4 sm:p-5 shadow-sm flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4"
        >
          <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Blog categories">
            <button
              type="button"
              role="tab"
              aria-selected={selectedCategory === "all"}
              onClick={() => setSelectedCategory("all")}
              className={`min-h-[44px] px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                selectedCategory === "all"
                  ? "bg-[#0B3C2D] text-white shadow-sm"
                  : "bg-[#F8F4EE] text-[#13221C] hover:bg-[#e4eee9]"
              }`}
            >
              {isGu ? "બધા" : "All"} <span className="ml-1 opacity-75">{categoryCounts.all ?? 0}</span>
            </button>
            {categories.map((cat) => (
              <button
                key={cat.slug}
                type="button"
                role="tab"
                aria-selected={selectedCategory === cat.slug}
                onClick={() => setSelectedCategory(cat.slug)}
                className={`min-h-[44px] px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  selectedCategory === cat.slug
                    ? "bg-[#0B3C2D] text-white shadow-sm"
                    : "bg-[#F8F4EE] text-[#13221C] hover:bg-[#e4eee9]"
                }`}
              >
                {isGu ? cat.labelGu : cat.label}{" "}
                <span className="ml-1 opacity-75">{categoryCounts[cat.slug] ?? 0}</span>
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-72">
            <Search
              className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={rawSearch}
              onChange={(e) => setRawSearch(e.target.value)}
              placeholder={isGu ? "રોજિંદા વિષયો શોધો..." : "Search daily topics..."}
              aria-label="Search blog posts"
              className="w-full min-h-[44px] pl-10 pr-4 py-2 rounded-full bg-[#F8F4EE] border border-[#0B3C2D]/15 text-sm text-[#13221C] placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-[#0B3C2D]/40"
            />
          </div>
        </section>

        {/* Featured Today's Post */}
        {featuredTodayPost && localizedFeatured && (
          <article className="bg-white rounded-3xl border border-[#0B3C2D]/12 shadow-md overflow-hidden grid grid-cols-1 lg:grid-cols-12 hover:shadow-lg transition-shadow">
            <Link
              href={`/blog/${featuredTodayPost.slug}`}
              className="lg:col-span-6 relative block bg-[#0B3C2D] aspect-[1200/630] lg:aspect-auto"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`/api/blog/image/${featuredTodayPost.slug}`}
                alt={localizedFeatured.title}
                width={1200}
                height={630}
                className="w-full h-full object-cover"
              />
              <span className="absolute top-4 left-4 inline-flex items-center px-3 py-1 rounded-full bg-[#D98A2B] text-[#13221C] text-xs font-bold shadow">
                {featuredTodayPost.publishedDate === todayDate
                  ? isGu
                    ? "આજનો લેખ"
                    : "Today's Edition"
                  : isGu
                    ? "તાજો લેખ"
                    : "Latest Edition"}
              </span>
            </Link>

            <div className="lg:col-span-6 p-6 sm:p-8 lg:p-10 flex flex-col justify-between space-y-6">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-3 text-xs text-ink-muted font-medium">
                  <span className="px-2.5 py-1 rounded-full bg-[#e4eee9] text-[#0B3C2D] font-bold">
                    {localizedFeatured.category}
                  </span>
                  <span className="inline-flex items-center">
                    <Calendar className="w-3.5 h-3.5 mr-1 text-[#D98A2B]" />
                    {formatReadableDate(featuredTodayPost.publishedDate, blogLang)}
                  </span>
                  <span className="inline-flex items-center">
                    <Clock className="w-3.5 h-3.5 mr-1 text-[#D98A2B]" />
                    {featuredTodayPost.readingMinutes} {isGu ? "મિનિટ વાંચન" : "min read"}
                  </span>
                  {featuredTodayPost.trendSource === "google_news_rss" && (
                    <span className="inline-flex items-center text-[#0B3C2D] font-semibold">
                      <TrendingUp className="w-3.5 h-3.5 mr-1 text-[#D98A2B]" />
                      {isGu ? "ચર્ચિત વિષય" : "Trending Topic"}
                    </span>
                  )}
                </div>

                <h2 className="text-2xl sm:text-3xl font-serif-display font-bold text-[#0B3C2D] leading-snug">
                  <Link
                    href={`/blog/${featuredTodayPost.slug}`}
                    className="hover:text-[#D98A2B] transition-colors"
                  >
                    {localizedFeatured.title}
                  </Link>
                </h2>

                <p className="text-sm sm:text-base text-ink-muted leading-relaxed">
                  {localizedFeatured.excerpt}
                </p>
              </div>

              <div className="pt-4 border-t border-[#0B3C2D]/10 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-4 text-xs font-semibold text-ink-muted">
                  <span className="text-[#0B3C2D] font-bold">
                    {isGu ? "લેખક: નિકુંજ ધનાણી" : `By ${featuredTodayPost.author}`}
                  </span>
                  <span className="inline-flex items-center" title="Total views">
                    <Eye className="w-4 h-4 mr-1 text-[#0B3C2D]" />
                    {featuredTodayPost.views}
                  </span>
                  <span className="inline-flex items-center" title="Likes">
                    <Heart className="w-4 h-4 mr-1 text-[#D98A2B]" />
                    {featuredTodayPost.likes}
                  </span>
                  {featuredTodayPost.activeReaders > 0 && (
                    <span className="inline-flex items-center text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full">
                      <Radio className="w-3.5 h-3.5 mr-1 animate-pulse" />
                      {featuredTodayPost.activeReaders} {isGu ? "વાંચે છે" : "reading"}
                    </span>
                  )}
                </div>

                <Link
                  href={`/blog/${featuredTodayPost.slug}`}
                  className="inline-flex items-center min-h-[44px] px-5 py-2.5 rounded-full bg-[#0B3C2D] hover:bg-[#07291f] text-white text-sm font-semibold transition-colors"
                >
                  {isGu ? "પૂરો લેખ વાંચો" : "Read Article"}
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Link>
              </div>
            </div>
          </article>
        )}

        {/* Articles Grid */}
        {gridPosts.length === 0 && !featuredTodayPost ? (
          <div className="bg-white rounded-2xl border border-[#0B3C2D]/10 p-12 text-center space-y-3">
            <p className="text-lg font-serif-display font-bold text-[#0B3C2D]">
              {isGu ? "કોઈ મેળ ખાતા લેખ મળ્યા નથી" : "No matching articles found"}
            </p>
            <p className="text-sm text-ink-muted">
              {isGu
                ? "સર્ચ શબ્દ બદલો અથવા ઉપરથી બીજી કેટેગરી પસંદ કરો."
                : "Try clearing your search or selecting a different category above."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {gridPosts.map((post) => {
              const loc = getPostLocalizedContent(post, blogLang);
              return (
                <article
                  key={post.slug}
                  className="bg-white rounded-2xl border border-[#0B3C2D]/10 shadow-sm hover:shadow-md transition-all flex flex-col overflow-hidden group"
                >
                  <Link
                    href={`/blog/${post.slug}`}
                    className="relative block aspect-[1200/630] bg-[#0B3C2D] overflow-hidden"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={`/api/blog/image/${post.slug}`}
                      alt={loc.title}
                      width={1200}
                      height={630}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                    />
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/95 text-[#0B3C2D] text-[11px] font-bold shadow-xs">
                      {loc.category}
                    </span>
                    {post.activeReaders > 0 && (
                      <span className="absolute top-3 right-3 inline-flex items-center px-2.5 py-1 rounded-full bg-emerald-950/85 text-emerald-200 text-[11px] font-semibold backdrop-blur-sm">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mr-1.5 animate-pulse" />
                        {post.activeReaders} live
                      </span>
                    )}
                  </Link>

                  <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-2.5">
                      <div className="flex items-center gap-2 text-xs text-ink-muted">
                        <span>{formatReadableDate(post.publishedDate, blogLang)}</span>
                        <span>·</span>
                        <span>
                          {post.readingMinutes} {isGu ? "મિનિટ વાંચન" : "min read"}
                        </span>
                      </div>
                      <h3 className="text-xl font-serif-display font-bold text-[#0B3C2D] leading-snug">
                        <Link
                          href={`/blog/${post.slug}`}
                          className="hover:text-[#D98A2B] transition-colors"
                        >
                          {loc.title}
                        </Link>
                      </h3>
                      <p className="text-sm text-ink-muted leading-relaxed line-clamp-3">
                        {loc.excerpt}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-[#0B3C2D]/10 flex items-center justify-between text-xs text-ink-muted font-medium">
                      <span className="font-semibold text-[#0B3C2D]">
                        {isGu ? "નિકુંજ ધનાણી" : post.author}
                      </span>
                      <div className="flex items-center gap-3.5">
                        <span className="inline-flex items-center" title="Total views">
                          <Eye className="w-3.5 h-3.5 mr-1 text-[#0B3C2D]" />
                          {post.views}
                        </span>
                        <span className="inline-flex items-center" title="Likes">
                          <Heart className="w-3.5 h-3.5 mr-1 text-[#D98A2B]" />
                          {post.likes}
                        </span>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
