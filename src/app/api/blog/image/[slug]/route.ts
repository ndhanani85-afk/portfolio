import { NextResponse } from "next/server";
import { getPostBySlug } from "@/lib/blogStore";

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function wrapLines(text: string, maxCharsPerLine = 32, maxLines = 3): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (next.length > maxCharsPerLine && current) {
      lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) break;
    } else {
      current = next;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  const usedCount = lines.join(" ").split(/\s+/).length;
  if (usedCount < words.length && lines.length > 0) {
    lines[lines.length - 1] = `${lines[lines.length - 1].slice(0, maxCharsPerLine - 3)}...`;
  }
  return lines;
}

const CATEGORY_ACCENTS: Record<string, { bg: string; accent: string; soft: string }> = {
  "parenting-youth": { bg: "#0B3C2D", accent: "#D98A2B", soft: "#8CA899" },
  "relationship-repair": { bg: "#13221C", accent: "#D98A2B", soft: "#A8C3B5" },
  "stress-burnout": { bg: "#0F342A", accent: "#E4A34A", soft: "#8CA899" },
  "corporate-resilience": { bg: "#092D22", accent: "#D98A2B", soft: "#9BB8A9" },
};

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const post = await getPostBySlug(slug);

  const title = post?.title || "Daily Counseling & Family Calm Insights";
  const category = post?.category || "Daily Insights";
  const palette =
    CATEGORY_ACCENTS[post?.categorySlug || "parenting-youth"] ||
    CATEGORY_ACCENTS["parenting-youth"];

  const lines = wrapLines(title, 30, 3);
  const titleTspans = lines
    .map(
      (line, idx) =>
        `<tspan x="88" dy="${idx === 0 ? 0 : 64}">${escapeXml(line)}</tspan>`
    )
    .join("");

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${palette.bg}" />
      <stop offset="100%" stop-color="#062119" />
    </linearGradient>
    <radialGradient id="glow" cx="82%" cy="22%" r="48%">
      <stop offset="0%" stop-color="${palette.accent}" stop-opacity="0.28" />
      <stop offset="100%" stop-color="${palette.accent}" stop-opacity="0" />
    </radialGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#bgGrad)" />
  <rect width="1200" height="630" fill="url(#glow)" />
  <circle cx="1050" cy="140" r="220" fill="none" stroke="${palette.soft}" stroke-opacity="0.16" stroke-width="2" />
  <circle cx="1050" cy="140" r="140" fill="none" stroke="${palette.accent}" stroke-opacity="0.28" stroke-width="2" />
  <rect x="88" y="84" width="290" height="44" rx="22" fill="${palette.accent}" fill-opacity="0.18" stroke="${palette.accent}" stroke-opacity="0.55" />
  <text x="112" y="112" fill="${palette.accent}" font-family="Georgia, serif" font-size="19" font-weight="700" letter-spacing="1.8">${escapeXml(category.toUpperCase())}</text>
  <text x="88" y="238" fill="#FFFDF9" font-family="Georgia, serif" font-size="48" font-weight="700">${titleTspans}</text>
  <line x1="88" y1="496" x2="1112" y2="496" stroke="#FFFFFF" stroke-opacity="0.14" stroke-width="1.5" />
  <text x="88" y="548" fill="#F8F4EE" font-family="Arial, sans-serif" font-size="23" font-weight="700">Nikunj Dhanani</text>
  <text x="88" y="578" fill="${palette.soft}" font-family="Arial, sans-serif" font-size="18">Family Counselor, Parenting Coach &amp; Keynote Speaker</text>
  <text x="1112" y="560" text-anchor="end" fill="${palette.accent}" font-family="Arial, sans-serif" font-size="18" font-weight="700">nikunjdhanani.com/blog</text>
</svg>`;

  return new NextResponse(svg, {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "public, max-age=86400",
    },
  });
}
