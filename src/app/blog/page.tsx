import type { Metadata } from "next";
import { BLOG_CATEGORIES } from "@/lib/blogEngine";
import { getAllPublishedPosts, getTodayIST } from "@/lib/blogStore";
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
  const posts = await getAllPublishedPosts();
  const todayDate = getTodayIST();

  // Strip full article body sections for listing page to keep SSR payload light;
  // live active reader counts hydrate immediately via BlogDirectoryClient polling.
  const lightweightPosts = posts.map((post) => ({
    ...post,
    sections: [],
    gu: post.gu
      ? {
          ...post.gu,
          sections: [],
        }
      : undefined,
    activeReaders: 0,
  }));

  return (
    <BlogDirectoryClient
      initialPosts={lightweightPosts}
      todayDate={todayDate}
      initialTotalActive={0}
      categories={BLOG_CATEGORIES.map(({ slug, label, labelGu }) => ({ slug, label, labelGu }))}
    />
  );
}
