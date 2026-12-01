import { NextResponse } from "next/server";
import { togglePostLike } from "@/lib/blogStore";

export const dynamic = "force-dynamic";

const LIKED_COOKIE = "nd_blog_liked";

function getLikedSlugs(cookieHeader: string | null): string[] {
  if (!cookieHeader) return [];
  for (const part of cookieHeader.split(";")) {
    const trimmed = part.trim();
    if (trimmed.startsWith(`${LIKED_COOKIE}=`)) {
      const raw = decodeURIComponent(trimmed.slice(LIKED_COOKIE.length + 1));
      return raw
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
    }
  }
  return [];
}

export async function POST(
  req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const likedList = getLikedSlugs(req.headers.get("cookie"));
    const currentlyLiked = likedList.includes(slug);

    const result = await togglePostLike(slug, currentlyLiked);
    if (!result) {
      return NextResponse.json({ success: false, error: "Post not found." }, { status: 404 });
    }

    const updatedSet = new Set(likedList);
    if (result.liked) {
      updatedSet.add(slug);
    } else {
      updatedSet.delete(slug);
    }

    const encoded = encodeURIComponent(Array.from(updatedSet).slice(-50).join(","));
    const secureFlag = process.env.NODE_ENV === "production" ? "; Secure" : "";

    const response = NextResponse.json({
      success: true,
      likes: result.likes,
      liked: result.liked,
    });
    response.headers.append(
      "Set-Cookie",
      `${LIKED_COOKIE}=${encoded}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${60 * 60 * 24 * 365}${secureFlag}`
    );

    return response;
  } catch (err) {
    console.error("[API /blog/like POST] Error:", err);
    return NextResponse.json(
      { success: false, error: "Unable to toggle like." },
      { status: 500 }
    );
  }
}
