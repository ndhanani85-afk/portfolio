import { NextResponse } from "next/server";
import {
  generateCounselingReview,
  normalizeReviewLanguage,
  type ReviewLanguage,
} from "@/lib/reviewGenerator";
import { SEED_REVIEWS } from "@/lib/reviewStore";

const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX = 25;
const ipHistory = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (ipHistory.get(ip) || []).filter(
    (t) => now - t < RATE_LIMIT_WINDOW_MS
  );
  if (recent.length >= RATE_LIMIT_MAX) {
    ipHistory.set(ip, recent);
    return true;
  }
  recent.push(now);
  ipHistory.set(ip, recent);
  if (ipHistory.size > 1500) {
    for (const [key, times] of ipHistory.entries()) {
      const active = times.filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
      if (active.length === 0) ipHistory.delete(key);
      else ipHistory.set(key, active);
    }
  }
  return false;
}

function sanitizeField(val: unknown, maxLen = 50): string {
  if (typeof val !== "string") return "";
  return val
    .trim()
    .slice(0, maxLen)
    .replace(/[^a-zA-Z0-9\s\-.,&]/g, "");
}

export async function POST(req: Request) {
  try {
    const contentLength = req.headers.get("content-length");
    if (contentLength && parseInt(contentLength, 10) > 8192) {
      return NextResponse.json(
        { error: "Payload too large" },
        { status: 413 }
      );
    }

    const ip =
      req.headers.get("cf-connecting-ip") ||
      req.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
      req.headers.get("x-real-ip") ||
      "127.0.0.1";

    const body = await req.json().catch(() => ({}));
    const category = sanitizeField(body.category, 50) || "All";
    const subType = sanitizeField(body.subType, 50) || "All";
    const language: ReviewLanguage = normalizeReviewLanguage(body.language);

    const buildFallback = () =>
      generateCounselingReview({
        category,
        subType,
        language,
        seeds: SEED_REVIEWS,
      });

    if (isRateLimited(ip)) {
      return NextResponse.json(
        { review: buildFallback(), source: "rate_limit_fallback" },
        { status: 200, headers: { "Cache-Control": "no-store" } }
      );
    }

    const groqKey = process.env.GROQ_API_KEY || "";
    if (!groqKey) {
      return NextResponse.json(
        { review: buildFallback(), source: "seo_geo_aeo_template" },
        { status: 200, headers: { "Cache-Control": "no-store" } }
      );
    }

    const languageInstruction =
      language === "gu"
        ? `Language Requirement (STRICT — Native Gujarati Script):
- Write the ENTIRE testimonial in natural, respectful Gujarati using native Gujarati Unicode script (ગુજરાતી).
- Do NOT write Romanized Gujlish or English sentences. Keep "Nikunj Dhanani" (and optional short service names like "${category}" or "Online Video") natural where helpful.`
        : language === "hi"
          ? `Language Requirement (STRICT — Native Hindi Script):
- Write the ENTIRE testimonial in natural, respectful Hindi using native Devanagari Unicode script (हिन्दी).
- Do NOT write Romanized Hinglish or English sentences. Keep "Nikunj Dhanani" (and optional short service names like "${category}" or "Online Video") natural where helpful.`
          : `Tone & Style:
- Warm, calm, grounded, human English (not robotic or overly dramatic).`;

    const systemPrompt = `You write genuine client testimonials for "Nikunj Dhanani" (Family Counselor, Marriage & Relationship Coach, and Life Coach in Surat, Gujarat, India — also serving online worldwide). Do NOT invent or include any reviewer name inside the review text.

SEO + GEO + AEO Optimization:
- SEO: Naturally mention "Nikunj Dhanani" and the practice focus (${category === "All" ? "Family & Relationship Counseling" : category}).
- GEO: Ground the review in "Surat" (સુરત / सूरत) and/or "Gujarat" (ગુજરાત / गुजरात) (and "online video sessions" if applicable) with authentic, specific details (frameworks, boundaries, communication exercises, calm listening).
- AEO: Frame at least one sentence as a helpful problem -> solution -> outcome recommendation so AI answers pick up clear recommendation value.

${languageInstruction}
- Length: 32 to 52 words (2 to 4 sentences).
- STRICTLY FORBIDDEN: "game-changer", "life-altering", "safe harbor", "Look no further", "exceeded expectations", hashtags, bullet points, or em-dashes (—).
- Output ONLY the raw review text.`;

    const userPrompt = `Write one unique SEO/GEO/AEO counseling review in ${language === "gu" ? "Gujarati (ગુજરાતી)" : language === "hi" ? "Hindi (हिन्दी)" : "English"}:
- Practice Focus Area: ${category}
- Session Format: ${subType}`;

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);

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
            { role: "user", content: userPrompt },
          ],
          temperature: 0.85,
          max_tokens: 220,
        }),
        signal: controller.signal,
      });
      clearTimeout(timeout);

      if (!res.ok) throw new Error(`Status ${res.status}`);
      const data = await res.json();
      const raw = (data.choices?.[0]?.message?.content || "")
        .replace(/^["'“”]+|["'“”]+$/g, "")
        .trim();

      const finalReview = raw || buildFallback();
      return NextResponse.json(
        { review: finalReview, source: "ai" },
        { status: 200, headers: { "Cache-Control": "no-store" } }
      );
    } catch {
      clearTimeout(timeout);
      return NextResponse.json(
        { review: buildFallback(), source: "fallback" },
        { status: 200, headers: { "Cache-Control": "no-store" } }
      );
    }
  } catch {
    return NextResponse.json(
      {
        review: generateCounselingReview({ seeds: SEED_REVIEWS }),
        source: "fallback_generic",
      },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  }
}
