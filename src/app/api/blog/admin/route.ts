import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { validateSession, getSessionCookieName } from "@/lib/session";
import { BLOG_CATEGORIES, BlogCategorySlug } from "@/lib/blogEngine";
import {
  createManualBlogPost,
  deleteBlogPost,
  getAllPostsAdmin,
  updateBlogPost,
} from "@/lib/blogStore";

export const dynamic = "force-dynamic";

async function isAdmin(req: NextRequest): Promise<boolean> {
  const token = req.cookies.get(getSessionCookieName())?.value;
  return validateSession(token);
}

function isValidCategorySlug(val: unknown): val is BlogCategorySlug {
  return BLOG_CATEGORIES.some((c) => c.slug === val);
}

export async function GET(req: NextRequest) {
  if (!(await isAdmin(req))) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const posts = await getAllPostsAdmin();
    return NextResponse.json({
      success: true,
      posts,
      categories: BLOG_CATEGORIES.map(({ slug, label }) => ({ slug, label })),
    });
  } catch (err) {
    console.error("[API /blog/admin GET] Error:", err);
    return NextResponse.json(
      { success: false, error: "Unable to load blog posts." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  if (!(await isAdmin(req))) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ success: false, error: "Invalid JSON body." }, { status: 400 });
    }

    const title = typeof body.title === "string" ? body.title.trim() : "";
    const excerpt = typeof body.excerpt === "string" ? body.excerpt.trim() : "";
    const content = typeof body.content === "string" ? body.content.trim() : "";
    const categorySlug = isValidCategorySlug(body.categorySlug)
      ? body.categorySlug
      : "parenting-youth";
    const takeaway = typeof body.takeaway === "string" ? body.takeaway.trim() : "";
    const reflectionPrompt =
      typeof body.reflectionPrompt === "string" ? body.reflectionPrompt.trim() : "";
    const publishedDate =
      typeof body.publishedDate === "string" ? body.publishedDate.trim() : "";
    const shareToLinkedIn = Boolean(body.shareToLinkedIn);
    const titleGu = typeof body.titleGu === "string" ? body.titleGu.trim() : "";
    const excerptGu = typeof body.excerptGu === "string" ? body.excerptGu.trim() : "";
    const contentGu = typeof body.contentGu === "string" ? body.contentGu.trim() : "";
    const takeawayGu = typeof body.takeawayGu === "string" ? body.takeawayGu.trim() : "";
    const reflectionPromptGu =
      typeof body.reflectionPromptGu === "string" ? body.reflectionPromptGu.trim() : "";

    if (title.length < 5 || title.length > 180) {
      return NextResponse.json(
        { success: false, error: "Title must be between 5 and 180 characters." },
        { status: 400 }
      );
    }
    if (excerpt.length < 10 || excerpt.length > 420) {
      return NextResponse.json(
        { success: false, error: "Short description must be between 10 and 420 characters." },
        { status: 400 }
      );
    }
    if (content.length < 30 || content.length > 25000) {
      return NextResponse.json(
        { success: false, error: "Article content must be between 30 and 25,000 characters." },
        { status: 400 }
      );
    }

    const created = await createManualBlogPost({
      title,
      excerpt,
      categorySlug,
      content,
      takeaway,
      reflectionPrompt,
      publishedDate,
      shareToLinkedIn,
      gu:
        titleGu || excerptGu || contentGu || takeawayGu || reflectionPromptGu
          ? {
              title: titleGu,
              excerpt: excerptGu,
              content: contentGu,
              takeaway: takeawayGu,
              reflectionPrompt: reflectionPromptGu,
            }
          : undefined,
    });

    revalidatePath("/blog");
    revalidatePath(`/blog/${created.slug}`);
    revalidatePath("/sitemap.xml");

    return NextResponse.json({ success: true, post: created }, { status: 201 });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to create blog post.";
    console.error("[API /blog/admin POST] Error:", msg);
    return NextResponse.json({ success: false, error: msg }, { status: 400 });
  }
}

export async function PATCH(req: NextRequest) {
  if (!(await isAdmin(req))) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object" || typeof body.id !== "string") {
      return NextResponse.json({ success: false, error: "Post ID is required." }, { status: 400 });
    }

    const hasGuUpdate =
      typeof body.titleGu === "string" ||
      typeof body.excerptGu === "string" ||
      typeof body.contentGu === "string" ||
      typeof body.takeawayGu === "string" ||
      typeof body.reflectionPromptGu === "string";

    const updated = await updateBlogPost(body.id, {
      title: typeof body.title === "string" ? body.title : undefined,
      excerpt: typeof body.excerpt === "string" ? body.excerpt : undefined,
      categorySlug: isValidCategorySlug(body.categorySlug) ? body.categorySlug : undefined,
      content: typeof body.content === "string" ? body.content : undefined,
      takeaway: typeof body.takeaway === "string" ? body.takeaway : undefined,
      reflectionPrompt:
        typeof body.reflectionPrompt === "string" ? body.reflectionPrompt : undefined,
      publishedDate:
        typeof body.publishedDate === "string" ? body.publishedDate : undefined,
      gu: hasGuUpdate
        ? {
            title: typeof body.titleGu === "string" ? body.titleGu : undefined,
            excerpt: typeof body.excerptGu === "string" ? body.excerptGu : undefined,
            content: typeof body.contentGu === "string" ? body.contentGu : undefined,
            takeaway: typeof body.takeawayGu === "string" ? body.takeawayGu : undefined,
            reflectionPrompt:
              typeof body.reflectionPromptGu === "string" ? body.reflectionPromptGu : undefined,
          }
        : undefined,
    });

    if (!updated) {
      return NextResponse.json({ success: false, error: "Blog post not found." }, { status: 404 });
    }

    revalidatePath("/blog");
    revalidatePath(`/blog/${updated.slug}`);
    return NextResponse.json({ success: true, post: updated });
  } catch (err) {
    console.error("[API /blog/admin PATCH] Error:", err);
    return NextResponse.json(
      { success: false, error: "Failed to update blog post." },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  if (!(await isAdmin(req))) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const url = new URL(req.url);
    const id = url.searchParams.get("id")?.trim() || url.searchParams.get("slug")?.trim() || "";
    if (!id) {
      return NextResponse.json(
        { success: false, error: "Post id or slug is required." },
        { status: 400 }
      );
    }

    const deleted = await deleteBlogPost(id);
    if (!deleted) {
      return NextResponse.json({ success: false, error: "Blog post not found." }, { status: 404 });
    }

    revalidatePath("/blog");
    revalidatePath("/sitemap.xml");
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("[API /blog/admin DELETE] Error:", err);
    return NextResponse.json(
      { success: false, error: "Failed to delete blog post." },
      { status: 500 }
    );
  }
}
