import { NextRequest, NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/session";
import { disconnectLinkedInAccount } from "@/lib/linkedin";

export async function POST(request: NextRequest) {
  try {
    if (!(await isAdminRequest(request))) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    await disconnectLinkedInAccount();
    return NextResponse.json({ success: true, message: "LinkedIn account disconnected." });
  } catch (err) {
    console.error("[LinkedIn Disconnect] Error:", err);
    return NextResponse.json(
      { success: false, error: "Failed to disconnect LinkedIn." },
      { status: 500 }
    );
  }
}
