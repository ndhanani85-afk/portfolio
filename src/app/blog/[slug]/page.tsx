import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cookies } from "next/headers";
import { getAllPublishedPosts, getPostBySlug } from "@/lib/blogStore";
import BlogPostClient from "@/components/blog/BlogPostClient";

export const dynamic = "force-dynamic";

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

      <BlogPostClient
        post={post}
        related={related}
        initialLiked={initialLiked}
      />
    </div>
  );
}
