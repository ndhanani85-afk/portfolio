import { NextRequest, NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/session";
import {
  buildAuthorizationUrl,
  createSignedOAuthStateCookie,
  getLinkedInConfig,
} from "@/lib/linkedin";

const OAUTH_STATE_COOKIE = "linkedin_oauth_state";

function getReturnUrl(request: NextRequest): string {
  const proto =
    request.headers.get("x-forwarded-proto") ||
    request.nextUrl.protocol.replace(":", "") ||
    "https";
  const rawHost = request.headers.get("host") || request.nextUrl.host;
  return `${proto}://${rawHost}/admin?tab=linkedin`;
}

export async function POST(request: NextRequest) {
  try {
    if (!(await isAdminRequest(request))) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const cfg = getLinkedInConfig();
    if (!cfg.isConfigured) {
      return NextResponse.json(
        { error: "LinkedIn environment variables are missing on the server." },
        { status: 400 }
      );
    }

    const bytes = new Uint8Array(32);
    crypto.getRandomValues(bytes);
    const rawState = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
    const returnUrl = getReturnUrl(request);
    const signedCookieValue = await createSignedOAuthStateCookie(rawState, returnUrl);
    const authUrl = buildAuthorizationUrl(rawState);

    const response = NextResponse.json({ success: true, authUrl });

    const hostName = (request.headers.get("host") || request.nextUrl.host || "")
      .split(":")[0]
      .toLowerCase();
    const isProdDomain = hostName === "nikunjdhanani.com" || hostName.endsWith(".nikunjdhanani.com");
    const isSecure =
      request.headers.get("x-forwarded-proto") === "https" ||
      request.nextUrl.protocol === "https:" ||
      process.env.NODE_ENV === "production";

    response.cookies.set(OAUTH_STATE_COOKIE, signedCookieValue, {
      path: "/",
      httpOnly: true,
      secure: isSecure,
      sameSite: "lax",
      maxAge: 600,
      ...(isProdDomain ? { domain: ".nikunjdhanani.com" } : {}),
    });

    return response;
  } catch (err) {
    console.error("[LinkedIn Connect] Error:", err);
    return NextResponse.json(
      { error: "Unable to initiate LinkedIn authorization." },
      { status: 500 }
    );
  }
}
