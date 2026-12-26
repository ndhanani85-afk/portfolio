import { NextResponse } from "next/server";
import { ensureDailyBlogUpToDate, getTodayIST } from "@/lib/blogStore";
import { validateSession, getSessionCookieName } from "@/lib/session";

export const dynamic = "force-dynamic";

function extractCookie(cookieHeader: string | null, name: string): string | null {
  if (!cookieHeader) return null;
  for (const part of cookieHeader.split(";")) {
    const trimmed = part.trim();
    if (trimmed.startsWith(`${name}=`)) {
      return trimmed.slice(name.length + 1);
    }
  }
  return null;
}

async function isAuthorized(req: Request): Promise<boolean> {
  // 1. Native Cloudflare Worker scheduled() trigger (stripped on all external HTTP requests in worker.mjs)
  const internalToken = req.headers.get("x-internal-cron-token");
  const expectedInternalToken = (globalThis as { __ND_INTERNAL_CRON_TOKEN?: string }).__ND_INTERNAL_CRON_TOKEN;
  if (internalToken && expectedInternalToken && internalToken === expectedInternalToken) {
    return true;
  }

  // 2. Bearer CRON_SECRET (for manual API calls / external schedulers)
  const cronSecret = process.env.CRON_SECRET;
  const authHeader = req.headers.get("authorization");
  if (cronSecret && authHeader === `Bearer ${cronSecret}`) {
    return true;
  }
  const token = extractCookie(req.headers.get("cookie"), getSessionCookieName());
  if (await validateSession(token)) {
    return true;
  }
  // Allow keyless local dev verification only when no CRON_SECRET is configured in non-production
  if (!cronSecret && process.env.NODE_ENV !== "production") {
    return true;
  }
  return false;
}

async function handleSync(req: Request) {
  if (!(await isAuthorized(req))) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  const posts = await ensureDailyBlogUpToDate(true);
  const todayIST = getTodayIST();
  const todayPost = posts.find((p) => p.publishedDate === todayIST);

  return NextResponse.json({
    success: true,
    todayDate: todayIST,
    totalPosts: posts.length,
    todayPost: todayPost
      ? {
          id: todayPost.id,
          slug: todayPost.slug,
          title: todayPost.title,
          category: todayPost.category,
          trendSource: todayPost.trendSource,
          trendKeyword: todayPost.trendKeyword,
        }
      : null,
  });
}

export async function GET(req: Request) {
  return handleSync(req);
}

export async function POST(req: Request) {
  return handleSync(req);
}
