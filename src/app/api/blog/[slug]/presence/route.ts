import { NextResponse } from "next/server";
import {
  getPostBySlug,
  heartbeatReader,
  recordPostView,
  removeReader,
} from "@/lib/blogStore";

export const dynamic = "force-dynamic";

const VISITOR_COOKIE = "nd_blog_v";
const SESSION_COOKIE = "nd_blog_s";

function getCookieValue(cookieHeader: string | null, name: string): string | null {
  if (!cookieHeader) return null;
  for (const part of cookieHeader.split(";")) {
    const trimmed = part.trim();
    if (trimmed.startsWith(`${name}=`)) {
      return trimmed.slice(name.length + 1);
    }
  }
  return null;
}

function sanitizeId(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const cleaned = raw.trim().replace(/[^a-zA-Z0-9_-]/g, "");
  return cleaned.length >= 6 && cleaned.length <= 64 ? cleaned : null;
}

export async function POST(
  req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const post = await getPostBySlug(slug);
    if (!post) {
      return NextResponse.json({ success: false, error: "Post not found." }, { status: 404 });
    }

    let body: { readerId?: unknown; recordView?: unknown } = {};
    try {
      body = await req.json();
    } catch {
      body = {};
    }

    const cookieHeader = req.headers.get("cookie");
    let visitorId = getCookieValue(cookieHeader, VISITOR_COOKIE);
    let sessionId = getCookieValue(cookieHeader, SESSION_COOKIE);
    const needVisitorCookie = !visitorId;
    const needSessionCookie = !sessionId;

    if (!visitorId) visitorId = crypto.randomUUID();
    if (!sessionId) sessionId = crypto.randomUUID();

    const readerId = sanitizeId(body.readerId) || sessionId;
    const shouldRecordView = body.recordView === true;

    let views = post.views;
    if (shouldRecordView) {
      const viewResult = await recordPostView(slug, sessionId);
      views = viewResult.views;
    }

    const { activeReaders } = await heartbeatReader(slug, readerId);

    const response = NextResponse.json(
      {
        success: true,
        slug,
        activeReaders,
        views,
        likes: post.likes,
      },
      { headers: { "Cache-Control": "no-store, max-age=0" } }
    );

    const isProd = process.env.NODE_ENV === "production";
    const secureFlag = isProd ? "; Secure" : "";

    if (needVisitorCookie) {
      response.headers.append(
        "Set-Cookie",
        `${VISITOR_COOKIE}=${visitorId}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${60 * 60 * 24 * 365}${secureFlag}`
      );
    }
    if (needSessionCookie) {
      response.headers.append(
        "Set-Cookie",
        `${SESSION_COOKIE}=${sessionId}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${60 * 30}${secureFlag}`
      );
    }

    return response;
  } catch (err) {
    console.error("[API /blog/presence POST] Error:", err);
    return NextResponse.json(
      { success: false, error: "Unable to update reader presence." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    let body: { readerId?: unknown } = {};
    try {
      body = await req.json();
    } catch {
      body = {};
    }

    const sessionId = getCookieValue(req.headers.get("cookie"), SESSION_COOKIE);
    const readerId = sanitizeId(body.readerId) || sessionId;
    if (readerId) {
      await removeReader(slug, readerId);
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ success: true });
  }
}
