import { NextRequest, NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/session";
import { checkRateLimit } from "@/lib/rateLimit";
import { publishBlogIdToLinkedIn } from "@/lib/linkedin";

export async function POST(request: NextRequest) {
  try {
    if (!(await isAdminRequest(request))) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const rate = checkRateLimit(request);
    if (!rate.allowed) {
      return NextResponse.json(
        { success: false, error: "Too many requests. Please try again shortly." },
        { status: 429 }
      );
    }

    const body = await request.json().catch(() => ({}));
    const blogId = typeof body?.blogId === "string" ? body.blogId.trim() : "";
    if (!blogId || blogId.length > 120) {
      return NextResponse.json(
        { success: false, error: "Valid blogId is required." },
        { status: 400 }
      );
    }

    const result = await publishBlogIdToLinkedIn(blogId);
    if (!result.ok) {
      const status = result.reauthRequired ? 401 : result.notConnected ? 400 : 502;
      return NextResponse.json({ success: false, ...result }, { status });
    }

    return NextResponse.json({ success: true, ...result });
  } catch (err) {
    console.error("[LinkedIn Publish] Error:", err);
    return NextResponse.json(
      { success: false, error: "Failed to publish blog to LinkedIn." },
      { status: 500 }
    );
  }
}
