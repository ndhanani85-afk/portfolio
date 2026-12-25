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
  const ogImage = `https://www.nikunjdhanani.com/api/blog/image/${post.slug}`;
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
      images: [{ url: ogImage, width: 1200, height: 630, alt: post.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.excerpt,
      images: [ogImage],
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

  const canonicalUrl = `https://www.nikunjdhanani.com/blog/${post.slug}`;
  const imageUrl = `https://www.nikunjdhanani.com/api/blog/image/${post.slug}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    image: [imageUrl],
    inLanguage: post.gu ? ["en-IN", "gu-IN"] : "en-IN",
    articleSection: post.category,
    datePublished: post.publishedDate,
    dateModified: post.publishedDate,
    speakable: {
      "@type": "SpeakableSpecification",
      cssSelector: ["h1", "article p:first-of-type"],
    },
    author: {
      "@type": "Person",
      name: "Nikunj Dhanani",
      url: "https://www.nikunjdhanani.com/about",
    },
    publisher: {
      "@type": "Organization",
      name: "Nikunj Dhanani Counseling",
      url: "https://www.nikunjdhanani.com",
      logo: {
        "@type": "ImageObject",
        url: "https://www.nikunjdhanani.com/logo.png",
      },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": canonicalUrl,
    },
    url: canonicalUrl,
  };

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://www.nikunjdhanani.com" },
      { "@type": "ListItem", position: 2, name: "Blog", item: "https://www.nikunjdhanani.com/blog" },
      { "@type": "ListItem", position: 3, name: post.title, item: canonicalUrl },
    ],
  };

  return (
    <div className="bg-[#F8F4EE] min-h-screen py-10 md:py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />

      <BlogPostClient
        post={post}
        related={related}
        initialLiked={initialLiked}
      />
    </div>
  );
}
