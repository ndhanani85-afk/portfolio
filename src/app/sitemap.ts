import type { MetadataRoute } from "next";
import { getAllPublishedPosts } from "@/lib/blogStore";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = "https://www.nikunjdhanani.com";
  const lastModified = new Date();

  const routes: Array<{
    path: string;
    priority: number;
    changeFrequency: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
  }> = [
    { path: "", priority: 1.0, changeFrequency: "weekly" },
    { path: "/blog", priority: 0.95, changeFrequency: "daily" },
    { path: "/services", priority: 0.95, changeFrequency: "weekly" },
    { path: "/contact", priority: 0.95, changeFrequency: "monthly" },
    { path: "/about", priority: 0.9, changeFrequency: "monthly" },
    { path: "/faq", priority: 0.9, changeFrequency: "weekly" },
    { path: "/services/parenting-coaching", priority: 0.9, changeFrequency: "weekly" },
    { path: "/services/relationship-repair", priority: 0.9, changeFrequency: "weekly" },
    { path: "/services/counselling-life-coaching", priority: 0.9, changeFrequency: "weekly" },
    { path: "/resources", priority: 0.85, changeFrequency: "weekly" },
    { path: "/speaking", priority: 0.8, changeFrequency: "monthly" },
    { path: "/reviews", priority: 0.8, changeFrequency: "weekly" },
    { path: "/resources/family-guide", priority: 0.75, changeFrequency: "monthly" },
    { path: "/resources/parenting-book", priority: 0.75, changeFrequency: "monthly" },
    { path: "/resources/stress-toolkit", priority: 0.75, changeFrequency: "monthly" },
  ];

  const staticEntries: MetadataRoute.Sitemap = routes.map((route) => ({
    url: `${baseUrl}${route.path}`,
    lastModified,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));

  try {
    const posts = await getAllPublishedPosts();
    const blogEntries: MetadataRoute.Sitemap = posts.map((post) => ({
      url: `${baseUrl}/blog/${post.slug}`,
      lastModified: new Date(post.publishedAt),
      changeFrequency: "weekly",
      priority: 0.8,
    }));
    return [...staticEntries, ...blogEntries];
  } catch {
    return staticEntries;
  }
}
