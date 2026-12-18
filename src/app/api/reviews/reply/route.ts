import { NextResponse } from "next/server";
import { validateSession, getSessionCookieName } from "@/lib/session";
import {
  cleanOwnerReplyName,
  generateOwnerReply,
  getRandomReplyWaitWindow,
  normalizeReviewLanguage,
  type ReviewLanguage,
} from "@/lib/reviewGenerator";

const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX = 40;
const ipHistory = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (ipHistory.get(ip) || []).filter((t) => now - t < RATE_WINDOW_MS);
  if (recent.length >= RATE_MAX) {
    ipHistory.set(ip, recent);
    return true;
  }
  recent.push(now);
  ipHistory.set(ip, recent);
  return false;
}

function getSessionToken(req: Request): string | null {
  const cookieHeader = req.headers.get("cookie");
  if (!cookieHeader) return null;
  const cookieName = getSessionCookieName();
  const cookies = cookieHeader.split(";").map((c) => c.trim());
  for (const cookie of cookies) {
    if (cookie.startsWith(`${cookieName}=`)) {
      return cookie.substring(cookieName.length + 1);
    }
  }
  return null;
}

function sanitizeText(val: unknown, maxLen: number): string {
  if (typeof val !== "string") return "";
  return val.trim().slice(0, maxLen).replace(/[<>]/g, "");
}

const STYLE_CUES = [
  "Thank the reviewer warmly by exact name first, referencing their counseling work in Surat.",
  "Express genuine gratitude on behalf of Nikunj Dhanani's practice and highlight their personal courage/progress.",
  "Open warmly, acknowledge any focus area or snippet they mentioned without inventing facts, and close respectfully.",
  "Concise, calm, grounded owner response suitable for Google Maps or website testimonial replies.",
];

export async function POST(req: Request) {
  try {
    const token = getSessionToken(req);
    const authorized = await validateSession(token);
    if (!authorized) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
      req.headers.get("x-real-ip") ||
      "127.0.0.1";
    if (isRateLimited(ip)) {
      return NextResponse.json(
        { error: "Too many requests. Please wait a moment." },
        { status: 429 }
      );
    }

    const body = await req.json().catch(() => ({}));
    const reviewerName = cleanOwnerReplyName(body.reviewerName);
    if (!reviewerName) {
      return NextResponse.json(
        { error: "Please enter the reviewer's name (e.g. Avadh)." },
        { status: 400 }
      );
    }

    const category = sanitizeText(body.category, 80);
    const reviewSnippet = sanitizeText(body.reviewSnippet, 400);
    const language: ReviewLanguage = normalizeReviewLanguage(body.language);
    const waitSuggestion = getRandomReplyWaitWindow();

    const groqKey = process.env.GROQ_API_KEY || "";
    if (!groqKey) {
      return NextResponse.json({
        reply: generateOwnerReply({ reviewerName, category, reviewSnippet, language }),
        waitSuggestion,
        source: "fallback",
      });
    }

    const cue = STYLE_CUES[Math.floor(Math.random() * STYLE_CUES.length)];
    const langInstruction =
      language === "gu"
        ? `Write the ENTIRE reply in native Gujarati script (ગુજરાતી Unicode). Keep "Nikunj Dhanani" natural where appropriate, and address "${reviewerName}" warmly.`
        : language === "hi"
          ? `Write the ENTIRE reply in native Hindi Devanagari script (हिन्दी Unicode). Keep "Nikunj Dhanani" natural where appropriate, and address "${reviewerName}" warmly.`
          : "Write the reply in warm, calm, grounded English.";

    const systemPrompt = `You write owner replies on behalf of "Nikunj Dhanani" (Family Counselor, Marriage & Relationship Coach, and Life Coach in Surat, Gujarat, India).

Requirements:
- Address the reviewer directly by exact name ("${reviewerName}"), e.g. thanking ${reviewerName} personally in the opening.
- Vary opening phrasing across calls so consecutive replies never look identical or automated.
- Reference the counseling topic or snippet accurately if provided, without exaggerating or inventing details.
- ${langInstruction}
- Length: 28 to 48 words (2 to 3 natural sentences).
- Style cue: ${cue}

STRICTLY FORBIDDEN:
- Corporate clichés ("Your feedback is valuable", "exceeded expectations", "strive to serve"), hashtags, bullet points, surrounding quotes, or em-dashes (—).
- Output ONLY the final reply text.`;

    const lines = [
      `Reviewer Name: ${reviewerName}`,
      `Language: ${language === "gu" ? "Gujarati (ગુજરાતી)" : language === "hi" ? "Hindi (हिन्दी)" : "English"}`,
    ];
    if (category) lines.push(`Focus Area / Topic: ${category}`);
    if (reviewSnippet) lines.push(`Review Snippet: "${reviewSnippet}"`);

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 6000);

    try {
      const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${groqKey}`,
        },
        body: JSON.stringify({
          model: "llama-3.3-70b-versatile",
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: lines.join("\n") },
          ],
          temperature: 0.9,
          max_tokens: 210,
        }),
        signal: controller.signal,
      });
      clearTimeout(timeout);

      if (!res.ok) throw new Error(`Status ${res.status}`);
      const data = await res.json();
      const raw = (data.choices?.[0]?.message?.content || "")
        .replace(/^["'“”]+|["'“”]+$/g, "")
        .trim();

      const finalReply =
        raw && raw.toLowerCase().includes(reviewerName.toLowerCase())
          ? raw
          : generateOwnerReply({ reviewerName, category, reviewSnippet, language });

      return NextResponse.json({
        reply: finalReply,
        waitSuggestion,
        source: "ai",
      });
    } catch {
      clearTimeout(timeout);
      return NextResponse.json({
        reply: generateOwnerReply({ reviewerName, category, reviewSnippet, language }),
        waitSuggestion,
        source: "fallback",
      });
    }
  } catch {
    return NextResponse.json(
      { error: "Unable to generate owner reply right now." },
      { status: 500 }
    );
  }
}
