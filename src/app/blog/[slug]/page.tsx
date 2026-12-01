import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cookies } from "next/headers";
import {
  ArrowLeft,
  Calendar,
  Clock,
  Lightbulb,
  HelpCircle,
  PhoneCall,
  ArrowRight,
  TrendingUp,
} from "lucide-react";
import { getAllPublishedPosts, getPostBySlug } from "@/lib/blogStore";
import LiveReaderBar from "@/components/blog/LiveReaderBar";
import BlogInteractions from "@/components/blog/BlogInteractions";

export const dynamic = "force-dynamic";

function formatLongDate(dateStr: string): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(dt);
}

export async function generateMetadata(context: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await context.params;
  const post = await getPostBySlug(slug);
  if (!post) {
    return { title: "Article Not Found" };
  }
  const url = `https://www.nikunjdhanani.com/blog/${post.slug}`;
  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: url },
    openGraph: {
      title: post.title,
      description: post.excerpt,
      type: "article",
      publishedTime: post.publishedAt,
      authors: ["Nikunj Dhanani"],
      url,
      images: [`/api/blog/image/${post.slug}`],
    },
  };
}

export default async function BlogPostPage(context: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await context.params;
  const post = await getPostBySlug(slug);
  if (!post) {
    notFound();
  }

  const cookieStore = await cookies();
  const likedCookie = cookieStore.get("nd_blog_liked")?.value || "";
  const likedSlugs = decodeURIComponent(likedCookie).split(",").filter(Boolean);
  const initialLiked = likedSlugs.includes(post.slug);

  const allPosts = await getAllPublishedPosts();
  const related = allPosts
    .filter((p) => p.slug !== post.slug)
    .sort((a, b) => (a.categorySlug === post.categorySlug ? -1 : 1) - (b.categorySlug === post.categorySlug ? -1 : 1))
    .slice(0, 3);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    datePublished: post.publishedDate,
    dateModified: post.publishedDate,
    author: {
      "@type": "Person",
      name: "Nikunj Dhanani",
      url: "https://www.nikunjdhanani.com/about",
    },
    publisher: {
      "@type": "Organization",
      name: "Nikunj Dhanani Counseling",
      url: "https://www.nikunjdhanani.com",
    },
    mainEntityOfPage: `https://www.nikunjdhanani.com/blog/${post.slug}`,
  };

  return (
    <div className="bg-[#F8F4EE] min-h-screen py-10 md:py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex items-center justify-between gap-4 flex-wrap">
          <Link
            href="/blog"
            className="inline-flex items-center min-h-[44px] text-sm font-semibold text-[#0B3C2D] hover:text-[#D98A2B] transition-colors"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            All Daily Insights
          </Link>

          <LiveReaderBar
            slug={post.slug}
            initialViews={post.views}
            initialLikes={post.likes}
          />
        </nav>

        {/* Main Article Card */}
        <article className="bg-white rounded-3xl border border-[#0B3C2D]/10 shadow-md overflow-hidden">
          <div className="aspect-[1200/630] bg-[#0B3C2D] w-full overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`/api/blog/image/${post.slug}`}
              alt={post.title}
              width={1200}
              height={630}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="p-6 sm:p-10 lg:p-12 space-y-8">
            <header className="space-y-4 border-b border-[#0B3C2D]/10 pb-7">
              <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-ink-muted">
                <span className="px-3 py-1 rounded-full bg-[#e4eee9] text-[#0B3C2D] font-bold">
                  {post.category}
                </span>
                <span className="inline-flex items-center">
                  <Calendar className="w-3.5 h-3.5 mr-1.5 text-[#D98A2B]" />
                  {formatLongDate(post.publishedDate)}
                </span>
                <span className="inline-flex items-center">
                  <Clock className="w-3.5 h-3.5 mr-1.5 text-[#D98A2B]" />
                  {post.readingMinutes} min read
                </span>
                {post.trendSource === "google_news_rss" && (
                  <span className="inline-flex items-center text-[#0B3C2D] font-semibold">
                    <TrendingUp className="w-3.5 h-3.5 mr-1 text-[#D98A2B]" />
                    Trending Topic
                  </span>
                )}
              </div>

              <h1 className="text-3xl sm:text-4xl font-serif-display font-bold text-[#0B3C2D] leading-tight">
                {post.title}
              </h1>

              <p className="text-base sm:text-lg text-ink-muted leading-relaxed">
                {post.excerpt}
              </p>

              <div className="text-xs font-semibold text-[#0B3C2D]">
                Written by{" "}
                <Link href="/about" className="underline decoration-[#D98A2B] underline-offset-4">
                  Nikunj Dhanani
                </Link>{" "}
                · Family Counselor, Parenting Coach &amp; Keynote Speaker
              </div>
            </header>

            {/* Structured Sections */}
            <div className="space-y-7 text-[#13221C] leading-relaxed">
              {post.sections.map((section, idx) => (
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
                  Key Takeaway
                </div>
                <p className="text-sm text-[#13221C] leading-relaxed font-medium">
                  {post.takeaway}
                </p>
              </div>

              <div className="rounded-2xl bg-[#e4eee9]/60 border border-[#0B3C2D]/10 p-5 space-y-2">
                <div className="flex items-center text-xs font-bold uppercase tracking-wider text-[#0B3C2D]">
                  <HelpCircle className="w-4 h-4 mr-2 text-[#D98A2B]" />
                  Tonight&apos;s Reflection
                </div>
                <p className="text-sm text-[#13221C] leading-relaxed font-medium">
                  {post.reflectionPrompt}
                </p>
              </div>
            </div>

            {/* Like & Share */}
            <BlogInteractions
              slug={post.slug}
              title={post.title}
              initialLikes={post.likes}
              initialLiked={initialLiked}
            />
          </div>
        </article>

        {/* Counseling CTA */}
        <section className="rounded-3xl bg-[#0B3C2D] text-white p-7 sm:p-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6 shadow-md">
          <div className="space-y-2 max-w-xl">
            <span className="text-xs font-bold uppercase tracking-widest text-[#D98A2B]">
              100% Confidential Counseling
            </span>
            <h2 className="text-2xl font-serif-display font-bold">
              Would you like practical, personal guidance on this with Nikunj Dhanani?
            </h2>
            <p className="text-sm text-[#E4EEE9]/90 leading-relaxed">
              Every session is conducted directly by Nikunj Dhanani—in-person at Mota Varachha,
              Surat, or privately via Zoom/Google Meet worldwide.
            </p>
          </div>
          <Link
            href="/contact#booking"
            className="inline-flex items-center justify-center min-h-[44px] px-6 py-3.5 rounded-full bg-[#D98A2B] hover:bg-[#bd7522] text-[#13221C] text-sm font-bold shrink-0 transition-colors"
          >
            <PhoneCall className="w-4 h-4 mr-2" />
            Book a Private Session
          </Link>
        </section>

        {/* Related Reads */}
        {related.length > 0 && (
          <section className="space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-serif-display font-bold text-[#0B3C2D]">
                Read Next
              </h2>
              <Link
                href="/blog"
                className="inline-flex items-center text-sm font-semibold text-[#0B3C2D] hover:text-[#D98A2B]"
              >
                View all <ArrowRight className="w-4 h-4 ml-1" />
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {related.map((item) => (
                <Link
                  key={item.slug}
                  href={`/blog/${item.slug}`}
                  className="bg-white rounded-2xl border border-[#0B3C2D]/10 p-5 hover:shadow-md transition-all space-y-2"
                >
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#D98A2B]">
                    {item.category}
                  </span>
                  <h3 className="text-base font-serif-display font-bold text-[#0B3C2D] leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-xs text-ink-muted line-clamp-2">{item.excerpt}</p>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
