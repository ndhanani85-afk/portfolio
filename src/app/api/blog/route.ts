import { NextResponse } from "next/server";
import { BLOG_CATEGORIES } from "@/lib/blogEngine";
import { getAllPublishedPosts, getLiveStatsMap } from "@/lib/blogStore";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const categoryFilter = url.searchParams.get("category")?.trim() || "all";
    const searchQuery = url.searchParams.get("q")?.trim().toLowerCase() || "";

    const [allPosts, stats] = await Promise.all([
      getAllPublishedPosts(),
      getLiveStatsMap(),
    ]);

    const categoryCounts: Record<string, number> = { all: allPosts.length };
    for (const cat of BLOG_CATEGORIES) {
      categoryCounts[cat.slug] = allPosts.filter((p) => p.categorySlug === cat.slug).length;
    }

    const filtered = allPosts.filter((post) => {
      const matchesCat = categoryFilter === "all" || post.categorySlug === categoryFilter;
      if (!matchesCat) return false;
      if (!searchQuery) return true;
      return (
        post.title.toLowerCase().includes(searchQuery) ||
        post.excerpt.toLowerCase().includes(searchQuery) ||
        post.category.toLowerCase().includes(searchQuery)
      );
    });

    const enriched = filtered.map((post) => ({
      ...post,
      views: stats.bySlug[post.slug]?.views ?? post.views,
      likes: stats.bySlug[post.slug]?.likes ?? post.likes,
      activeReaders: stats.bySlug[post.slug]?.activeReaders ?? 0,
    }));

    return NextResponse.json({
      success: true,
      todayDate: stats.todayDate,
      totalActiveReaders: stats.totalActiveReaders,
      categoryCounts,
      posts: enriched,
    });
  } catch (err) {
    console.error("[API /blog] Error:", err);
    return NextResponse.json(
      { success: false, error: "Unable to load blog posts right now." },
      { status: 500 }
    );
  }
}
