import { getAllPublishedPosts } from "@/lib/blogStore";

export const dynamic = "force-dynamic";

const SITE = "https://www.nikunjdhanani.com";

function escapeXml(str: string): string {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function toRfc822(dateInput?: string | null): string {
  if (!dateInput) return new Date().toUTCString();
  const parsed = new Date(dateInput);
  return isNaN(parsed.getTime()) ? new Date().toUTCString() : parsed.toUTCString();
}

export async function GET() {
  let posts: Awaited<ReturnType<typeof getAllPublishedPosts>> = [];
  try {
    posts = (await getAllPublishedPosts()).slice(0, 50);
  } catch (err) {
    console.error("[RSS] Failed to fetch blog posts:", err);
  }

  const lastBuildDate =
    posts.length > 0 ? toRfc822(posts[0].publishedAt) : new Date().toUTCString();

  const itemsXml = posts
    .map(
      (post) => `    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${SITE}/blog/${escapeXml(post.slug)}</link>
      <guid isPermaLink="true">${SITE}/blog/${escapeXml(post.slug)}</guid>
      <description>${escapeXml(post.excerpt || "")}</description>
      <category>${escapeXml(post.category || "Counseling")}</category>
      <pubDate>${toRfc822(post.publishedAt)}</pubDate>
    </item>`
    )
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Nikunj Dhanani Blog — Parenting, Relationship &amp; Life Counseling</title>
    <link>${SITE}/blog</link>
    <description>Evidence-based guides on parenting, marriage repair, stress management, and personal clarity by Nikunj Dhanani (Surat &amp; Online).</description>
    <language>en-in</language>
    <lastBuildDate>${lastBuildDate}</lastBuildDate>
    <atom:link href="${SITE}/rss.xml" rel="self" type="application/rss+xml" />
${itemsXml}
  </channel>
</rss>\n`;

  return new Response(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=1800, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
