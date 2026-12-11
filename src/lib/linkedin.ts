/**
 * LinkedIn OAuth 2.0 + REST Posts API Integration for Nikunj Dhanani (nikunjdhanani.com)
 * Uses Web Crypto API & native fetch so it runs in Cloudflare Workers (OpenNext) and Node 22.
 */

import { isSupabaseConfigured, supabaseAdmin } from "@/lib/supabase";
import type { BlogPostRecord } from "@/lib/blogEngine";

export const LINKEDIN_API_VERSION = "202611";
export const LINKEDIN_SCOPES = ["openid", "profile", "w_member_social"] as const;
export const DEFAULT_SITE_URL = "https://www.nikunjdhanani.com";
export const DEFAULT_REDIRECT_URI = "https://www.nikunjdhanani.com/api/linkedin/callback";

const LINKEDIN_MAX_CHARS = 2900;
const TEXT_ENCODER = new TextEncoder();
const TEXT_DECODER = new TextDecoder();

export interface LinkedInShareResult {
  ok: boolean;
  skipped?: boolean;
  reason?: string;
  notConnected?: boolean;
  reauthRequired?: boolean;
  externalPostId?: string | null;
  postUrl?: string;
  error?: string;
}

export function getLinkedInConfig() {
  const clientId = (process.env.LINKEDIN_CLIENT_ID || "").trim();
  const clientSecret = (process.env.LINKEDIN_CLIENT_SECRET || "").trim();
  const redirectUri = (process.env.LINKEDIN_REDIRECT_URI || DEFAULT_REDIRECT_URI).trim();
  const encryptionKey = (process.env.LINKEDIN_TOKEN_ENCRYPTION_KEY || "").trim();
  const siteUrl = (
    process.env.PUBLIC_SITE_URL ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    DEFAULT_SITE_URL
  ).trim();

  return {
    clientId,
    clientSecret,
    redirectUri,
    encryptionKey,
    siteUrl,
    isConfigured: Boolean(clientId && clientSecret && encryptionKey),
  };
}

function toBase64(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function fromBase64(b64: string): Uint8Array<ArrayBuffer> {
  const binary = atob(b64);
  const buffer = new ArrayBuffer(binary.length);
  const bytes = new Uint8Array(buffer);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function importAesKey(secret: string): Promise<CryptoKey> {
  if (!secret || secret.trim().length < 16) {
    throw new Error("LINKEDIN_TOKEN_ENCRYPTION_KEY is missing or too short (min 16 chars).");
  }
  const trimmed = secret.trim();
  let rawKey: Uint8Array<ArrayBuffer>;
  if (/^[0-9a-fA-F]{64}$/.test(trimmed)) {
    const buffer = new ArrayBuffer(32);
    rawKey = new Uint8Array(buffer);
    for (let i = 0; i < 32; i++) {
      rawKey[i] = parseInt(trimmed.slice(i * 2, i * 2 + 2), 16);
    }
  } else {
    const digest = await globalThis.crypto.subtle.digest("SHA-256", TEXT_ENCODER.encode(trimmed));
    rawKey = new Uint8Array(digest);
  }
  return globalThis.crypto.subtle.importKey(
    "raw",
    rawKey,
    { name: "AES-GCM" },
    false,
    ["encrypt", "decrypt"]
  );
}

export async function encryptSecret(plaintext: string, encryptionKey: string): Promise<string> {
  const key = await importAesKey(encryptionKey);
  const iv = globalThis.crypto.getRandomValues(new Uint8Array(12));
  const encrypted = await globalThis.crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    TEXT_ENCODER.encode(plaintext)
  );
  return `v1.${toBase64(iv)}.${toBase64(new Uint8Array(encrypted))}`;
}

export async function decryptSecret(ciphertext: string, encryptionKey: string): Promise<string> {
  const parts = String(ciphertext || "").split(".");
  if (parts.length !== 3 || parts[0] !== "v1") {
    throw new Error("Unsupported encrypted token format.");
  }
  const key = await importAesKey(encryptionKey);
  const iv = fromBase64(parts[1]);
  const data = fromBase64(parts[2]);
  const decrypted = await globalThis.crypto.subtle.decrypt(
    { name: "AES-GCM", iv },
    key,
    data
  );
  return TEXT_DECODER.decode(decrypted);
}

async function signHmac(value: string, secret: string): Promise<string> {
  const key = await globalThis.crypto.subtle.importKey(
    "raw",
    TEXT_ENCODER.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await globalThis.crypto.subtle.sign("HMAC", key, TEXT_ENCODER.encode(value));
  return Array.from(new Uint8Array(sig), (b) => b.toString(16).padStart(2, "0")).join("");
}

function timingSafeHexEqual(a: string, b: string): boolean {
  if (!a || !b || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export async function createSignedOAuthStateCookie(
  rawState: string,
  returnUrl: string
): Promise<string> {
  const cfg = getLinkedInConfig();
  const secret = cfg.encryptionKey || cfg.clientSecret;
  if (!secret) {
    throw new Error("Missing LINKEDIN_TOKEN_ENCRYPTION_KEY or LINKEDIN_CLIENT_SECRET.");
  }
  const payload = `${rawState}|${toBase64(TEXT_ENCODER.encode(returnUrl))}`;
  const sig = await signHmac(payload, secret);
  return `${payload}.${sig}`;
}

export async function verifyOAuthStateCookie(
  signedCookie: string | undefined,
  queryState: string | null
): Promise<{ valid: boolean; returnUrl?: string }> {
  if (!signedCookie || !queryState) return { valid: false };
  const cfg = getLinkedInConfig();
  const secret = cfg.encryptionKey || cfg.clientSecret;
  if (!secret) return { valid: false };

  const dotIdx = signedCookie.lastIndexOf(".");
  if (dotIdx <= 0) return { valid: false };
  const payload = signedCookie.slice(0, dotIdx);
  const sig = signedCookie.slice(dotIdx + 1);

  const expectedSig = await signHmac(payload, secret);
  if (!timingSafeHexEqual(sig, expectedSig)) return { valid: false };

  const pipeIdx = payload.indexOf("|");
  if (pipeIdx <= 0) return { valid: false };
  const cookieState = payload.slice(0, pipeIdx);
  const encodedReturn = payload.slice(pipeIdx + 1);
  if (cookieState !== queryState) return { valid: false };

  try {
    const returnUrl = TEXT_DECODER.decode(fromBase64(encodedReturn));
    return { valid: true, returnUrl };
  } catch {
    return { valid: false };
  }
}

export function buildAuthorizationUrl(rawState: string, redirectUriOverride?: string): string {
  const cfg = getLinkedInConfig();
  if (!cfg.clientId) {
    throw new Error("LINKEDIN_CLIENT_ID is not configured.");
  }
  const params = new URLSearchParams({
    response_type: "code",
    client_id: cfg.clientId,
    redirect_uri: redirectUriOverride || cfg.redirectUri,
    state: rawState,
    scope: LINKEDIN_SCOPES.join(" "),
  });
  return `https://www.linkedin.com/oauth/v2/authorization?${params.toString()}`;
}

function buildHashtagsForBlog(post: BlogPostRecord): string[] {
  const tags: string[] = [];
  if (post.categorySlug === "parenting-youth") {
    tags.push("#ParentingTips", "#PositiveParenting");
  } else if (post.categorySlug === "relationship-repair") {
    tags.push("#RelationshipAdvice", "#HealthyRelationships");
  } else if (post.categorySlug === "stress-burnout") {
    tags.push("#StressManagement", "#BurnoutRecovery");
  } else if (post.categorySlug === "corporate-resilience") {
    tags.push("#WorkplaceWellness", "#CorporateResilience");
  }
  tags.push("#MentalWellness", "#FamilyCounseling", "#NikunjDhanani");
  return Array.from(new Set(tags)).slice(0, 5);
}

function hashString(input: string): number {
  let hash = 2166136261;
  const s = String(input || "");
  for (let i = 0; i < s.length; i++) {
    hash ^= s.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  hash ^= hash >>> 16;
  hash = Math.imul(hash, 0x85ebca6b);
  hash ^= hash >>> 13;
  hash = Math.imul(hash, 0xc2b2ae35);
  hash ^= hash >>> 16;
  return hash >>> 0;
}

function truncateCleanly(text: string, maxLen: number): string {
  const clean = String(text || "").trim();
  if (clean.length <= maxLen) return clean;
  const slice = clean.slice(0, maxLen - 3);
  const lastNewline = slice.lastIndexOf("\n");
  const lastSentence = Math.max(
    slice.lastIndexOf(". "),
    slice.lastIndexOf("! "),
    slice.lastIndexOf("? ")
  );
  const cut =
    lastNewline > maxLen * 0.7
      ? lastNewline
      : lastSentence > maxLen * 0.65
        ? lastSentence + 1
        : slice.lastIndexOf(" ");
  return `${slice.slice(0, cut > 0 ? cut : maxLen - 3).trimEnd()}...`;
}

export function buildLinkedInCommentary(
  post: BlogPostRecord,
  siteUrl = DEFAULT_SITE_URL
): string {
  const baseUrl = siteUrl.replace(/\/+$/, "");
  const articleUrl = `${baseUrl}/blog/${post.slug}`;
  const title = String(post.title || "").trim();
  const excerpt = String(post.excerpt || "").trim();
  const hashtags = buildHashtagsForBlog(post).join(" ");

  const firstPara = post.sections?.[0]?.paragraphs?.[0] || excerpt;
  const bullets = post.sections?.flatMap((s) => s.bullets || []).slice(0, 4) || [];
  const bulletBlock = bullets.length
    ? bullets.map((b) => `• ${b.replace(/\.+$/, "").trim()}`).join("\n")
    : "";

  const seed = hashString(`${post.slug}:${title}:${post.id}`);
  const formatIndex = seed % 3;

  const blocks: string[] = [];
  if (formatIndex === 0) {
    blocks.push(title);
    if (firstPara) blocks.push(firstPara);
    if (bulletBlock) blocks.push(`Practical steps you can try today:\n${bulletBlock}`);
    if (post.takeaway) blocks.push(`Key takeaway: ${post.takeaway}`);
  } else if (formatIndex === 1) {
    blocks.push(`[${post.category}] ${title}`);
    if (excerpt) blocks.push(excerpt);
    if (bulletBlock) blocks.push(`What helps in real life:\n${bulletBlock}`);
  } else {
    blocks.push(`From our counseling practice — a calm, practical perspective:\n\n${title}`);
    if (firstPara) blocks.push(firstPara);
    if (bulletBlock) blocks.push(`Checklist for calmer conversations:\n${bulletBlock}`);
  }

  const promptLine =
    post.reflectionPrompt ||
    "Which small shift feels most realistic for your home or workday this week?";
  const cta = `Read the full reflection & steps here:\n${articleUrl}`;

  blocks.push(promptLine);
  blocks.push(cta);
  blocks.push(hashtags);

  const combined = blocks.filter(Boolean).join("\n\n");
  if (combined.length <= LINKEDIN_MAX_CHARS) return combined;

  const footer = `\n\n${promptLine}\n\n${cta}\n\n${hashtags}`;
  const maxBodyLen = Math.max(400, LINKEDIN_MAX_CHARS - footer.length);
  const bodyOnly = blocks.slice(0, -3).filter(Boolean).join("\n\n");
  return `${truncateCleanly(bodyOnly, maxBodyLen)}${footer}`;
}

async function buildLinkedInCommentaryWithAI(
  post: BlogPostRecord,
  siteUrl: string,
  groqApiKey: string
): Promise<string> {
  const fallback = buildLinkedInCommentary(post, siteUrl);
  if (!groqApiKey) return fallback;

  const baseUrl = siteUrl.replace(/\/+$/, "");
  const articleUrl = `${baseUrl}/blog/${post.slug}`;
  const hashtags = buildHashtagsForBlog(post).join(" ");

  const sectionContext = (post.sections || [])
    .slice(0, 3)
    .map((s) => {
      const p = s.paragraphs.slice(0, 2).join(" ");
      const b = (s.bullets || []).slice(0, 4).map((item) => `- ${item}`).join("\n");
      return `${s.heading}\n${p}${b ? `\n${b}` : ""}`;
    })
    .join("\n\n");

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 6000);

  try {
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${groqApiKey}`,
      },
      signal: controller.signal,
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        temperature: 0.75,
        max_tokens: 420,
        messages: [
          {
            role: "system",
            content: `You write warm, grounded LinkedIn posts for Nikunj Dhanani (Family Counselor, Parenting Coach & Keynote Speaker in Surat, India).

Rules:
- Length: 150 to 230 words, calm and practical, easy to skim on LinkedIn with short paragraphs and bullet points (•).
- CRITICAL: LinkedIn does NOT render Markdown. NEVER use **bold**, ## headings, or [text](url). Output clean plain text only.
- Avoid generic clichés ("In today's fast-paced world", "game changer", "delve").
- End with one thoughtful reflection question, then the article URL (${articleUrl}) on its own line, then the hashtags (${hashtags}).
- Output ONLY the final LinkedIn post text.`,
          },
          {
            role: "user",
            content: `Title: ${post.title}\nCategory: ${post.category}\nSummary: ${post.excerpt}\nTakeaway: ${post.takeaway}\n\n${sectionContext.slice(0, 2600)}`,
          },
        ],
      }),
    });
    clearTimeout(timer);

    if (!res.ok) return fallback;
    const data = await res.json();
    let text = String(data?.choices?.[0]?.message?.content || "").trim();
    text = text.replace(/\*\*(.*?)\*\*/g, "$1").replace(/^["']+|["']+$/g, "").trim();
    if (!text || text.length < 250) return fallback;

    if (!text.includes(articleUrl)) {
      text = `${text}\n\nRead the full reflection:\n${articleUrl}`;
    }
    if (!/#[A-Za-z0-9]+/.test(text)) {
      text = `${text}\n\n${hashtags}`;
    }
    return text.length > LINKEDIN_MAX_CHARS ? truncateCleanly(text, LINKEDIN_MAX_CHARS) : text;
  } catch {
    clearTimeout(timer);
    return fallback;
  }
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  timeoutMs = 8000
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

export async function exchangeAuthCode({
  code,
  redirectUri,
  clientId,
  clientSecret,
}: {
  code: string;
  redirectUri: string;
  clientId: string;
  clientSecret: string;
}) {
  const body = new URLSearchParams({
    grant_type: "authorization_code",
    code,
    redirect_uri: redirectUri,
    client_id: clientId,
    client_secret: clientSecret,
  });

  const res = await fetchWithTimeout(
    "https://www.linkedin.com/oauth/v2/accessToken",
    {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: body.toString(),
    },
    8000
  );

  const payload = await res.json().catch(() => ({}));
  if (!res.ok || !payload.access_token) {
    const errMsg = payload.error_description || payload.error || `HTTP ${res.status}`;
    throw new Error(`LinkedIn token exchange failed: ${errMsg}`);
  }
  return payload;
}

async function refreshLinkedInToken({
  refreshToken,
  clientId,
  clientSecret,
}: {
  refreshToken: string;
  clientId: string;
  clientSecret: string;
}) {
  const body = new URLSearchParams({
    grant_type: "refresh_token",
    refresh_token: refreshToken,
    client_id: clientId,
    client_secret: clientSecret,
  });

  const res = await fetchWithTimeout(
    "https://www.linkedin.com/oauth/v2/accessToken",
    {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: body.toString(),
    },
    8000
  );

  const payload = await res.json().catch(() => ({}));
  if (!res.ok || !payload.access_token) {
    const errMsg = payload.error_description || payload.error || `HTTP ${res.status}`;
    return { ok: false as const, error: errMsg };
  }
  return { ok: true as const, tokenData: payload };
}

export async function fetchLinkedInMemberInfo(accessToken: string) {
  const res = await fetchWithTimeout(
    "https://api.linkedin.com/v2/userinfo",
    { headers: { Authorization: `Bearer ${accessToken}` } },
    8000
  );
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.sub) {
    const errMsg = data.message || data.error_description || `HTTP ${res.status}`;
    throw new Error(`LinkedIn userinfo failed: ${errMsg}`);
  }
  return {
    memberId: String(data.sub),
    memberUrn: `urn:li:person:${data.sub}`,
    memberName:
      data.name ||
      [data.given_name, data.family_name].filter(Boolean).join(" ") ||
      "LinkedIn Member",
    memberPicture: data.picture || null,
  };
}

function selectThumbnailImageUrl(post: BlogPostRecord, siteUrl = DEFAULT_SITE_URL): string {
  const baseUrl = siteUrl.replace(/\/+$/, "");
  if (post.categorySlug === "parenting-youth") {
    return `${baseUrl}/service_parenting.png`;
  }
  if (post.categorySlug === "relationship-repair") {
    return `${baseUrl}/service_relationship.png`;
  }
  if (post.categorySlug === "stress-burnout" || post.categorySlug === "corporate-resilience") {
    return `${baseUrl}/service_counselling.png`;
  }
  return `${baseUrl}/ndhanani.png`;
}

async function uploadThumbnailAsset({
  accessToken,
  memberUrn,
  imageUrl,
}: {
  accessToken: string;
  memberUrn: string;
  imageUrl: string;
}): Promise<string | null> {
  try {
    const imgRes = await fetchWithTimeout(imageUrl, { method: "GET" }, 6000);
    if (!imgRes.ok) return null;
    const contentType = imgRes.headers.get("content-type") || "image/png";
    if (!/^image\/(png|jpeg|jpg|gif)$/i.test(contentType)) {
      return null;
    }
    const imgBytes = await imgRes.arrayBuffer();
    if (!imgBytes || imgBytes.byteLength === 0 || imgBytes.byteLength > 5 * 1024 * 1024) {
      return null;
    }

    const initRes = await fetchWithTimeout(
      "https://api.linkedin.com/rest/images?action=initializeUpload",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
          "X-Restli-Protocol-Version": "2.0.0",
          "LinkedIn-Version": LINKEDIN_API_VERSION,
        },
        body: JSON.stringify({
          initializeUploadRequest: { owner: memberUrn },
        }),
      },
      6000
    );

    if (!initRes.ok) return null;
    const initJson = await initRes.json().catch(() => ({}));
    const uploadUrl = initJson?.value?.uploadUrl;
    const imageUrn = initJson?.value?.image;
    if (!uploadUrl || !imageUrn) return null;

    const putRes = await fetchWithTimeout(
      uploadUrl,
      {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": contentType,
        },
        body: imgBytes,
      },
      8000
    );

    return putRes.ok ? imageUrn : null;
  } catch {
    return null;
  }
}

async function createLinkedInArticlePost({
  accessToken,
  memberUrn,
  post,
  siteUrl = DEFAULT_SITE_URL,
  groqApiKey = "",
}: {
  accessToken: string;
  memberUrn: string;
  post: BlogPostRecord;
  siteUrl?: string;
  groqApiKey?: string;
}) {
  const baseUrl = siteUrl.replace(/\/+$/, "");
  const canonicalUrl = `${baseUrl}/blog/${post.slug}`;
  const commentary = await buildLinkedInCommentaryWithAI(post, baseUrl, groqApiKey);
  const thumbUrl = selectThumbnailImageUrl(post, baseUrl);
  const thumbnailUrn = await uploadThumbnailAsset({
    accessToken,
    memberUrn,
    imageUrl: thumbUrl,
  });

  const articlePayload: Record<string, string> = {
    source: canonicalUrl,
    title: String(post.title || "").slice(0, 200),
    description: String(post.excerpt || "").slice(0, 350),
  };
  if (thumbnailUrn) {
    articlePayload.thumbnail = thumbnailUrn;
  }

  const body = {
    author: memberUrn,
    commentary,
    visibility: "PUBLIC",
    distribution: {
      feedDistribution: "MAIN_FEED",
      targetEntities: [],
      thirdPartyDistributionChannels: [],
    },
    content: {
      article: articlePayload,
    },
    lifecycleState: "PUBLISHED",
    isReshareDisabledByAuthor: false,
  };

  const res = await fetchWithTimeout(
    "https://api.linkedin.com/rest/posts",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
        "X-Restli-Protocol-Version": "2.0.0",
        "LinkedIn-Version": LINKEDIN_API_VERSION,
      },
      body: JSON.stringify(body),
    },
    8000
  );

  if (res.status === 401) {
    return {
      ok: false as const,
      reauthRequired: true,
      error: "LinkedIn access token expired or revoked.",
    };
  }

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    return {
      ok: false as const,
      reauthRequired: res.status === 403 && /expired|revoked|unauthorized/i.test(errText),
      error: `LinkedIn API error (${res.status}): ${errText.slice(0, 300)}`,
    };
  }

  const postUrn = res.headers.get("x-restli-id") || res.headers.get("x-linkedin-id") || "";
  return {
    ok: true as const,
    postId: postUrn,
    canonicalUrl,
  };
}

export async function completeLinkedInOAuth(code: string, redirectUriOverride?: string) {
  const cfg = getLinkedInConfig();
  if (!cfg.isConfigured) {
    throw new Error(
      "Missing LINKEDIN_CLIENT_ID, LINKEDIN_CLIENT_SECRET, or LINKEDIN_TOKEN_ENCRYPTION_KEY."
    );
  }
  if (!isSupabaseConfigured) {
    throw new Error("Supabase is not configured on the server.");
  }

  const tokenData = await exchangeAuthCode({
    code,
    redirectUri: redirectUriOverride || cfg.redirectUri,
    clientId: cfg.clientId,
    clientSecret: cfg.clientSecret,
  });

  const member = await fetchLinkedInMemberInfo(tokenData.access_token);
  const encryptedAccess = await encryptSecret(tokenData.access_token, cfg.encryptionKey);
  const encryptedRefresh = tokenData.refresh_token
    ? await encryptSecret(tokenData.refresh_token, cfg.encryptionKey)
    : null;

  const expiresInSec = Number(tokenData.expires_in) || 5184000;
  const expiresAt = new Date(Date.now() + expiresInSec * 1000).toISOString();
  const refreshExpiresAt = tokenData.refresh_token_expires_in
    ? new Date(Date.now() + Number(tokenData.refresh_token_expires_in) * 1000).toISOString()
    : null;

  const nowIso = new Date().toISOString();

  const { error } = await supabaseAdmin.from("linkedin_connections").upsert(
    {
      id: "primary",
      member_urn: member.memberUrn,
      member_id: member.memberId,
      member_name: member.memberName,
      member_picture: member.memberPicture,
      encrypted_access_token: encryptedAccess,
      encrypted_refresh_token: encryptedRefresh,
      scopes: tokenData.scope || LINKEDIN_SCOPES.join(" "),
      expires_at: expiresAt,
      refresh_expires_at: refreshExpiresAt,
      status: "connected",
      last_error: null,
      connected_at: nowIso,
      updated_at: nowIso,
    },
    { onConflict: "id" }
  );

  if (error) {
    throw new Error(`Failed to store LinkedIn connection: ${error.message}`);
  }

  return {
    memberName: member.memberName,
    memberUrn: member.memberUrn,
    expiresAt,
    hasRefreshToken: Boolean(encryptedRefresh),
  };
}

export async function getLinkedInStatusSummary() {
  const cfg = getLinkedInConfig();

  const { data: conn, error: connErr } = await supabaseAdmin
    .from("linkedin_connections")
    .select(
      "id, member_urn, member_name, member_picture, scopes, expires_at, refresh_expires_at, status, last_error, last_published_at, connected_at, updated_at, encrypted_refresh_token"
    )
    .eq("id", "primary")
    .maybeSingle();

  const { data: shares, error: sharesErr } = await supabaseAdmin
    .from("blog_social_shares")
    .select(
      "id, blog_id, platform, status, external_post_id, post_url, published_at, error_message, attempts, updated_at, blog_posts(title, slug, published_date, category)"
    )
    .eq("platform", "linkedin")
    .order("updated_at", { ascending: false })
    .limit(15);

  const { data: blogs } = await supabaseAdmin
    .from("blog_posts")
    .select("id, slug, title, category, published_date")
    .order("published_date", { ascending: false })
    .limit(30);

  let effectiveStatus = conn?.status || "disconnected";
  if (conn?.status === "connected" && conn.expires_at) {
    const expMs = new Date(conn.expires_at).getTime();
    if (Date.now() >= expMs - 5 * 60 * 1000 && !conn.encrypted_refresh_token) {
      effectiveStatus = "reauth_required";
    }
  }

  const migrationPending = Boolean(
    (connErr && /relation|does not exist|42P01|schema/i.test(connErr.message || "")) ||
      (sharesErr && /relation|does not exist|42P01|schema/i.test(sharesErr.message || ""))
  );

  return {
    configured: cfg.isConfigured,
    migrationPending,
    missingEnv: [
      !cfg.clientId ? "LINKEDIN_CLIENT_ID" : null,
      !cfg.clientSecret ? "LINKEDIN_CLIENT_SECRET" : null,
      !cfg.encryptionKey ? "LINKEDIN_TOKEN_ENCRYPTION_KEY" : null,
    ].filter(Boolean) as string[],
    redirectUri: cfg.redirectUri,
    siteUrl: cfg.siteUrl,
    connection: conn
      ? {
          status: effectiveStatus,
          memberName: conn.member_name,
          memberUrn: conn.member_urn,
          memberPicture: conn.member_picture,
          scopes: conn.scopes,
          expiresAt: conn.expires_at,
          hasRefreshToken: Boolean(conn.encrypted_refresh_token),
          lastPublishedAt: conn.last_published_at,
          lastError: conn.last_error,
          connectedAt: conn.connected_at,
        }
      : { status: "disconnected" },
    recentShares: shares || [],
    publishedBlogs: blogs || [],
  };
}

export async function disconnectLinkedInAccount() {
  const { error } = await supabaseAdmin.from("linkedin_connections").upsert(
    {
      id: "primary",
      encrypted_access_token: null,
      encrypted_refresh_token: null,
      status: "disconnected",
      last_error: null,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "id" }
  );

  if (error) {
    throw new Error(`Failed to disconnect LinkedIn: ${error.message}`);
  }
}

export async function shareBlogPostWithSupabase({
  post,
  clientId,
  clientSecret,
  encryptionKey,
  siteUrl = DEFAULT_SITE_URL,
  allowRetry = true,
  groqApiKey = "",
}: {
  post: BlogPostRecord;
  clientId: string;
  clientSecret: string;
  encryptionKey: string;
  siteUrl?: string;
  allowRetry?: boolean;
  groqApiKey?: string;
}): Promise<LinkedInShareResult> {
  if (!post?.id || !post?.slug) {
    return { ok: false, error: "Invalid blog post payload." };
  }
  if (!isSupabaseConfigured) {
    return { ok: false, error: "Supabase is not configured." };
  }

  // 1. Duplicate-post check
  const { data: existingShare } = await supabaseAdmin
    .from("blog_social_shares")
    .select("*")
    .eq("blog_id", post.id)
    .eq("platform", "linkedin")
    .maybeSingle();

  if (existingShare?.status === "published") {
    return {
      ok: true,
      skipped: true,
      reason: "already_published",
      externalPostId: existingShare.external_post_id,
    };
  }

  if (existingShare && !allowRetry && existingShare.status === "failed") {
    return {
      ok: false,
      skipped: true,
      reason: "retry_disabled",
      error: existingShare.error_message || undefined,
    };
  }

  // 2. Load connection record
  const { data: conn, error: connErr } = await supabaseAdmin
    .from("linkedin_connections")
    .select("*")
    .eq("id", "primary")
    .maybeSingle();

  if (
    connErr ||
    !conn ||
    conn.status === "disconnected" ||
    !conn.encrypted_access_token ||
    !conn.member_urn
  ) {
    return { ok: false, notConnected: true, error: "LinkedIn account is not connected." };
  }

  if (conn.status === "reauth_required") {
    return {
      ok: false,
      reauthRequired: true,
      error: conn.last_error || "LinkedIn authorization expired. Reconnect in Admin.",
    };
  }

  const recordShareResult = async (fields: Record<string, unknown>) => {
    const nowIso = new Date().toISOString();
    const attempts = (existingShare?.attempts || 0) + 1;
    await supabaseAdmin.from("blog_social_shares").upsert(
      {
        blog_id: post.id,
        platform: "linkedin",
        attempts,
        updated_at: nowIso,
        ...fields,
      },
      { onConflict: "blog_id,platform" }
    );
  };

  let accessToken = await decryptSecret(conn.encrypted_access_token, encryptionKey);
  const nowMs = Date.now();
  const expiresMs = conn.expires_at ? new Date(conn.expires_at).getTime() : 0;
  const isExpired = expiresMs > 0 && nowMs >= expiresMs - 5 * 60 * 1000;

  // 3. Token expiry & refresh-token handling
  if (isExpired) {
    if (conn.encrypted_refresh_token && clientId && clientSecret) {
      const refreshToken = await decryptSecret(conn.encrypted_refresh_token, encryptionKey);
      const refreshRes = await refreshLinkedInToken({ refreshToken, clientId, clientSecret });
      if (refreshRes.ok) {
        const td = refreshRes.tokenData;
        accessToken = td.access_token;
        const newExpiresAt = new Date(
          Date.now() + (Number(td.expires_in) || 5184000) * 1000
        ).toISOString();
        const encAccess = await encryptSecret(accessToken, encryptionKey);
        await supabaseAdmin
          .from("linkedin_connections")
          .update({
            encrypted_access_token: encAccess,
            expires_at: newExpiresAt,
            status: "connected",
            last_error: null,
            updated_at: new Date().toISOString(),
          })
          .eq("id", "primary");
      } else {
        const msg =
          "LinkedIn access token expired and refresh failed. Please reconnect LinkedIn.";
        await supabaseAdmin
          .from("linkedin_connections")
          .update({
            status: "reauth_required",
            last_error: msg,
            updated_at: new Date().toISOString(),
          })
          .eq("id", "primary");
        await recordShareResult({ status: "reauth_required", error_message: msg });
        return { ok: false, reauthRequired: true, error: msg };
      }
    } else {
      const msg =
        "LinkedIn 60-day access token expired (refresh token unavailable). Please reconnect in Admin.";
      await supabaseAdmin
        .from("linkedin_connections")
        .update({
          status: "reauth_required",
          last_error: msg,
          updated_at: new Date().toISOString(),
        })
        .eq("id", "primary");
      await recordShareResult({ status: "reauth_required", error_message: msg });
      return { ok: false, reauthRequired: true, error: msg };
    }
  }

  // 4. Mark pending to guard against concurrent runs
  await recordShareResult({ status: "pending", error_message: null });

  const publishRes = await createLinkedInArticlePost({
    accessToken,
    memberUrn: conn.member_urn,
    post,
    siteUrl,
    groqApiKey,
  });

  const nowIso = new Date().toISOString();
  if (publishRes.ok) {
    await recordShareResult({
      status: "published",
      external_post_id: publishRes.postId || null,
      post_url: publishRes.canonicalUrl,
      published_at: nowIso,
      error_message: null,
    });
    await supabaseAdmin
      .from("linkedin_connections")
      .update({
        last_published_at: nowIso,
        last_error: null,
        updated_at: nowIso,
      })
      .eq("id", "primary");

    return {
      ok: true,
      externalPostId: publishRes.postId,
      postUrl: publishRes.canonicalUrl,
    };
  }

  if (publishRes.reauthRequired) {
    await supabaseAdmin
      .from("linkedin_connections")
      .update({
        status: "reauth_required",
        last_error: publishRes.error,
        updated_at: nowIso,
      })
      .eq("id", "primary");
    await recordShareResult({
      status: "reauth_required",
      error_message: publishRes.error,
    });
    return { ok: false, reauthRequired: true, error: publishRes.error };
  }

  await supabaseAdmin
    .from("linkedin_connections")
    .update({
      last_error: publishRes.error,
      updated_at: nowIso,
    })
    .eq("id", "primary");
  await recordShareResult({
    status: "failed",
    error_message: publishRes.error,
  });

  return { ok: false, error: publishRes.error };
}

export async function publishBlogIdToLinkedIn(blogId: string): Promise<LinkedInShareResult> {
  const cfg = getLinkedInConfig();
  if (!cfg.encryptionKey) {
    return { ok: false, error: "LINKEDIN_TOKEN_ENCRYPTION_KEY is not configured." };
  }

  const { data: row, error } = await supabaseAdmin
    .from("blog_posts")
    .select("*")
    .eq("id", blogId)
    .maybeSingle();

  if (error || !row) {
    return { ok: false, error: "Blog post not found." };
  }

  const post: BlogPostRecord = {
    id: row.id,
    slug: row.slug,
    topicKey: row.topic_key,
    title: row.title,
    excerpt: row.excerpt,
    category: row.category,
    categorySlug: row.category_slug,
    readingMinutes: row.reading_minutes,
    author: "Nikunj Dhanani",
    trendSource: row.trend_source || "curated_engine",
    trendKeyword: row.trend_keyword ?? undefined,
    sections: Array.isArray(row.sections) ? row.sections : [],
    takeaway: row.takeaway,
    reflectionPrompt: row.reflection_prompt,
    publishedDate: row.published_date,
    publishedAt: row.published_at,
    views: Number(row.views) || 0,
    likes: Number(row.likes) || 0,
  };

  return shareBlogPostWithSupabase({
    post,
    clientId: cfg.clientId,
    clientSecret: cfg.clientSecret,
    encryptionKey: cfg.encryptionKey,
    siteUrl: cfg.siteUrl,
    allowRetry: true,
    groqApiKey: process.env.GROQ_API_KEY || "",
  });
}

/**
 * Non-fatal helper called when a new daily blog post is published.
 */
export async function tryAutoShareBlogToLinkedIn(
  post: BlogPostRecord | null | undefined
): Promise<LinkedInShareResult> {
  if (!post?.id || !post?.slug) {
    return { ok: false, skipped: true, reason: "invalid_post" };
  }

  const cfg = getLinkedInConfig();
  if (!cfg.encryptionKey) {
    return {
      ok: false,
      skipped: true,
      reason: "missing_encryption_key",
      error: "LINKEDIN_TOKEN_ENCRYPTION_KEY is not set.",
    };
  }

  try {
    return await shareBlogPostWithSupabase({
      post,
      clientId: cfg.clientId,
      clientSecret: cfg.clientSecret,
      encryptionKey: cfg.encryptionKey,
      siteUrl: cfg.siteUrl,
      allowRetry: true,
      groqApiKey: process.env.GROQ_API_KEY || "",
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.warn("[AutoBlog -> LinkedIn] Non-fatal share error:", message);
    return { ok: false, error: message };
  }
}
