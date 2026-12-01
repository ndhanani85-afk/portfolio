import type { Metadata } from "next";
import { BLOG_CATEGORIES } from "@/lib/blogEngine";
import { getAllPublishedPosts, getLiveStatsMap } from "@/lib/blogStore";
import BlogDirectoryClient from "@/components/blog/BlogDirectoryClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Daily Blog — Family Calm, Parenting & Relationship Insights",
  description:
    "Read daily practical insights on parenting, couples communication, stress recovery, and executive resilience by Family Counselor & Life Coach Nikunj Dhanani.",
  alternates: {
    canonical: "https://www.nikunjdhanani.com/blog",
  },
};

export default async function BlogPage() {
  const [posts, stats] = await Promise.all([
    getAllPublishedPosts(),
    getLiveStatsMap(),
  ]);

  const enriched = posts.map((post) => ({
    ...post,
    views: stats.bySlug[post.slug]?.views ?? post.views,
    likes: stats.bySlug[post.slug]?.likes ?? post.likes,
    activeReaders: stats.bySlug[post.slug]?.activeReaders ?? 0,
  }));

  return (
    <BlogDirectoryClient
      initialPosts={enriched}
      todayDate={stats.todayDate}
      initialTotalActive={stats.totalActiveReaders}
      categories={BLOG_CATEGORIES.map(({ slug, label }) => ({ slug, label }))}
    />
  );
}
