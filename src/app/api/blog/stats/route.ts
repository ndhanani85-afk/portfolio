import { NextResponse } from "next/server";
import { getLiveStatsMap } from "@/lib/blogStore";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const stats = await getLiveStatsMap();
    return NextResponse.json(
      {
        success: true,
        ...stats,
      },
      {
        headers: {
          "Cache-Control": "no-store, max-age=0",
        },
      }
    );
  } catch (err) {
    console.error("[API /blog/stats] Error:", err);
    return NextResponse.json(
      { success: false, error: "Unable to fetch live blog stats." },
      { status: 500 }
    );
  }
}
