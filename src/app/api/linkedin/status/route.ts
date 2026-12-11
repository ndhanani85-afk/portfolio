import { NextRequest, NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/session";
import { getLinkedInStatusSummary } from "@/lib/linkedin";

export async function GET(request: NextRequest) {
  try {
    if (!(await isAdminRequest(request))) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const summary = await getLinkedInStatusSummary();
    return NextResponse.json(
      { success: true, ...summary },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    console.error("[LinkedIn Status] Error:", err);
    return NextResponse.json(
      { success: false, error: "Unable to load LinkedIn status." },
      { status: 500 }
    );
  }
}
