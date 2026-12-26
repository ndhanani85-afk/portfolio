import fs from "fs";
import path from "path";
import { isSupabaseConfigured, supabaseAdmin } from "@/lib/supabase";
import { isCloudflareWorkers, kvGetJson, kvPutJson } from "@/lib/kvStorage";
import {
  BLOG_CATEGORIES,
  BlogCategorySlug,
  BlogPostRecord,
  BlogSection,
  LocalizedBlogContent,
  enforceSingleCounselorVoice,
  estimateReadingMinutes,
  generateDailyBlogPost,
  getPostLocalizedContent,
  parsePlainTextToSections,
  slugify,
} from "@/lib/blogEngine";
import { tryAutoShareBlogToLinkedIn } from "@/lib/linkedin";

const KV_POSTS_KEY = "blog:posts:v1";
const KV_PRESENCE_KEY = "blog:presence:v1";
const ACTIVE_READER_WINDOW_MS = 45_000;
const SESSION_VIEW_DEDUPE_MS = 30 * 60 * 1000;
const MEMORY_CACHE_TTL_MS = 45_000;
const INITIAL_BACKFILL_DAYS = 11;
const SUPABASE_TIMEOUT_MS = 6000;
const SUPABASE_COOLDOWN_MS = 10_000;

let memoryPosts: BlogPostRecord[] | null = null;
let memorySyncedAt = 0;
let lastAutoSyncedDate = "";
const memoryPresence = new Map<string, number>(); // key: `${slug}::${readerId}`, value: lastSeenMs
const memorySessionViews = new Map<string, number>(); // key: `${sessionId}::${slug}`, value: viewedAtMs
let dailySyncPromise: Promise<BlogPostRecord[]> | null = null;
let supabaseCooldownUntil = 0;

function canUseSupabase(): boolean {
  return isSupabaseConfigured && Date.now() >= supabaseCooldownUntil;
}

async function withSupabaseTimeout<T>(op: PromiseLike<T>): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      Promise.resolve(op),
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error("Supabase timeout")), SUPABASE_TIMEOUT_MS);
      }),
    ]);
  } catch (err) {
    supabaseCooldownUntil = Date.now() + SUPABASE_COOLDOWN_MS;
    throw err;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

function getLocalFilePath(): string {
  return path.join(process.cwd(), "src", "data", "blog_store.json");
}

function readLocalFilePosts(): BlogPostRecord[] | null {
  try {
    const filePath = getLocalFilePath();
    if (!fs.existsSync(filePath)) return null;
    const raw = fs.readFileSync(filePath, "utf-8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function writeLocalFilePosts(posts: BlogPostRecord[]): void {
  try {
    const dir = path.join(process.cwd(), "src", "data");
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(getLocalFilePath(), JSON.stringify(posts, null, 2), "utf-8");
  } catch {
    // Ignore read-only filesystem errors (e.g. Cloudflare Workers)
  }
}

export function getTodayIST(referenceDate: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(referenceDate);
}

export function shiftDateString(dateStr: string, deltaDays: number): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const utc = new Date(Date.UTC(y, m - 1, d + deltaDays));
  const yy = utc.getUTCFullYear();
  const mm = String(utc.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(utc.getUTCDate()).padStart(2, "0");
  return `${yy}-${mm}-${dd}`;
}

interface SupabaseBlogRow {
  id: string;
  slug: string;
  topic_key: string;
  title: string;
  excerpt: string;
  category: string;
  category_slug: BlogCategorySlug;
  reading_minutes: number;
  author: "Nikunj Dhanani";
  trend_source: "google_news_rss" | "curated_engine" | "combinatorial_engine" | "manual";
  trend_keyword: string | null;
  sections: BlogSection[];
  takeaway: string;
  reflection_prompt: string;
  published_date: string;
  published_at: string;
  views: number;
  likes: number;
  gu_content?: LocalizedBlogContent | null;
}

function fromSupabaseRow(row: SupabaseBlogRow): BlogPostRecord {
  const basePost: BlogPostRecord = {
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
    gu: row.gu_content && typeof row.gu_content === "object" ? row.gu_content : undefined,
    publishedDate: row.published_date,
    publishedAt: row.published_at,
    views: Number(row.views) || 0,
    likes: Number(row.likes) || 0,
  };

  if (!basePost.gu && !basePost.topicKey.startsWith("manual_")) {
    const mappedGu = getPostLocalizedContent(basePost, "gu");
    if (mappedGu.title !== basePost.title) {
      basePost.gu = mappedGu;
    }
  }

  return basePost;
}

function toSupabaseRow(post: BlogPostRecord): SupabaseBlogRow {
  return {
    id: post.id,
    slug: post.slug,
    topic_key: post.topicKey,
    title: post.title,
    excerpt: post.excerpt,
    category: post.category,
    category_slug: post.categorySlug,
    reading_minutes: post.readingMinutes,
    author: post.author,
    trend_source: post.trendSource,
    trend_keyword: post.trendKeyword ?? null,
    sections: post.sections,
    takeaway: post.takeaway,
    reflection_prompt: post.reflectionPrompt,
    gu_content: post.gu ?? null,
    published_date: post.publishedDate,
    published_at: post.publishedAt,
    views: post.views,
    likes: post.likes,
  };
}

function withoutGuContent(row: SupabaseBlogRow): Omit<SupabaseBlogRow, "gu_content"> {
  const { gu_content: _omitted, ...rest } = row;
  void _omitted;
  return rest;
}

function sortPostsDescending(posts: BlogPostRecord[]): BlogPostRecord[] {
  return [...posts].sort((a, b) => b.publishedDate.localeCompare(a.publishedDate));
}

async function loadRawPosts(bypassCache = false): Promise<BlogPostRecord[]> {
  if (!bypassCache && memoryPosts && Date.now() - memorySyncedAt < MEMORY_CACHE_TTL_MS) {
    return sortPostsDescending(memoryPosts);
  }

  if (canUseSupabase()) {
    try {
      const { data, error } = await withSupabaseTimeout(
        supabaseAdmin
          .from("blog_posts")
          .select("*")
          .order("published_date", { ascending: false })
      );

      if (error) {
        supabaseCooldownUntil = Date.now() + SUPABASE_COOLDOWN_MS;
      } else if (Array.isArray(data)) {
        const mapped = sortPostsDescending(data.map((r) => fromSupabaseRow(r as SupabaseBlogRow)));
        memoryPosts = mapped;
        memorySyncedAt = Date.now();
        return mapped;
      }
    } catch (err) {
      console.warn("[BlogStore] Supabase read fallback:", err);
    }
  }

  if (isCloudflareWorkers()) {
    const kvPosts = await kvGetJson<BlogPostRecord[] | null>(KV_POSTS_KEY, null);
    if (Array.isArray(kvPosts)) {
      memoryPosts = sortPostsDescending(kvPosts);
      memorySyncedAt = Date.now();
      return memoryPosts;
    }
  }

  if (memoryPosts && memoryPosts.length > 0) {
    return sortPostsDescending(memoryPosts);
  }

  const filePosts = readLocalFilePosts();
  if (filePosts && filePosts.length > 0) {
    memoryPosts = sortPostsDescending(filePosts);
    memorySyncedAt = Date.now();
    return memoryPosts;
  }

  return [];
}

async function persistNewPost(post: BlogPostRecord, allPosts: BlogPostRecord[]): Promise<void> {
  const sorted = sortPostsDescending(allPosts);
  memoryPosts = sorted;
  memorySyncedAt = Date.now();
  writeLocalFilePosts(sorted);

  if (isCloudflareWorkers()) {
    await kvPutJson(KV_POSTS_KEY, sorted);
  }

  if (canUseSupabase()) {
    try {
      const row = toSupabaseRow(post);
      const { error } = await withSupabaseTimeout(
        supabaseAdmin
          .from("blog_posts")
          .upsert(row, { onConflict: "slug", ignoreDuplicates: true })
      );
      if (error && /gu_content/i.test(error.message)) {
        await withSupabaseTimeout(
          supabaseAdmin
            .from("blog_posts")
            .upsert(withoutGuContent(row), { onConflict: "slug", ignoreDuplicates: true })
        );
      }
    } catch (err) {
      console.warn("[BlogStore] Supabase insert fallback:", err);
    }
  }
}

async function persistAllPosts(allPosts: BlogPostRecord[]): Promise<void> {
  const sorted = sortPostsDescending(allPosts);
  memoryPosts = sorted;
  memorySyncedAt = Date.now();
  writeLocalFilePosts(sorted);

  if (isCloudflareWorkers()) {
    await kvPutJson(KV_POSTS_KEY, sorted);
  }
}

export async function ensureDailyBlogUpToDate(forceTodayCheck = false): Promise<BlogPostRecord[]> {
  const todayIST = getTodayIST();

  // Fast path: if already synced in memory within TTL for today and not forced
  if (
    !forceTodayCheck &&
    memoryPosts &&
    (lastAutoSyncedDate === todayIST || memoryPosts.some((p) => p.publishedDate === todayIST)) &&
    Date.now() - memorySyncedAt < MEMORY_CACHE_TTL_MS
  ) {
    return sortPostsDescending(memoryPosts);
  }

  if (dailySyncPromise) {
    return dailySyncPromise;
  }

  dailySyncPromise = (async () => {
    try {
      const existing = await loadRawPosts(forceTodayCheck);
      const usedTopicKeys = new Set(existing.map((p) => p.topicKey));
      const usedSlugs = new Set(existing.map((p) => p.slug));
      const existingDates = new Set(existing.map((p) => p.publishedDate));

      const updatedPosts = [...existing];
      const backfillRows: SupabaseBlogRow[] = [];
      let addedAny = false;

      // First-time initialization: seed past 11 days up to yesterday in one bulk batch
      if (existing.length === 0) {
        for (let offset = INITIAL_BACKFILL_DAYS; offset >= 1; offset--) {
          const dateStr = shiftDateString(todayIST, -offset);
          if (existingDates.has(dateStr)) continue;

          const post = await generateDailyBlogPost({
            dateStr,
            usedTopicKeys,
            usedSlugs,
            allowRss: false,
            seedIndex: INITIAL_BACKFILL_DAYS - offset,
          });
          usedTopicKeys.add(post.topicKey);
          usedSlugs.add(post.slug);
          existingDates.add(dateStr);
          updatedPosts.push(post);
          backfillRows.push(toSupabaseRow(post));
          addedAny = true;
        }

        if (backfillRows.length > 0 && canUseSupabase()) {
          try {
            const { error } = await withSupabaseTimeout(
              supabaseAdmin
                .from("blog_posts")
                .upsert(backfillRows, { onConflict: "slug", ignoreDuplicates: true })
            );
            if (error && /gu_content/i.test(error.message)) {
              await withSupabaseTimeout(
                supabaseAdmin
                  .from("blog_posts")
                  .upsert(backfillRows.map(withoutGuContent), {
                    onConflict: "slug",
                    ignoreDuplicates: true,
                  })
              );
            }
          } catch {
            // ignore bulk backfill error
          }
        }
      }

      // Publish today's unique trending post if not yet published and not explicitly deleted today
      const shouldAutoPublishToday =
        !existingDates.has(todayIST) && (forceTodayCheck || lastAutoSyncedDate !== todayIST);

      if (shouldAutoPublishToday) {
        const todayPost = await generateDailyBlogPost({
          dateStr: todayIST,
          usedTopicKeys,
          usedSlugs,
          allowRss: true,
        });
        updatedPosts.push(todayPost);
        addedAny = true;
        lastAutoSyncedDate = todayIST;
        await persistNewPost(todayPost, updatedPosts);
        // Always await LinkedIn share so Cloudflare Workers does not terminate the request mid-flight
        // (leaving blog_social_shares frozen at status='pending').
        try {
          await tryAutoShareBlogToLinkedIn(todayPost);
        } catch (err) {
          console.warn("[BlogStore] Auto LinkedIn share error:", err);
        }
      } else {
        lastAutoSyncedDate = todayIST;
        if (addedAny) {
          await persistAllPosts(updatedPosts);
        }
        // On forced cron runs, retry today's post ONLY if it has never been attempted on LinkedIn yet
        if (forceTodayCheck) {
          const todayPost = updatedPosts.find((p) => p.publishedDate === todayIST);
          if (todayPost && canUseSupabase()) {
            try {
              const { data: existingShare } = await supabaseAdmin
                .from("blog_social_shares")
                .select("status")
                .eq("blog_id", todayPost.id)
                .eq("platform", "linkedin")
                .maybeSingle();
              if (!existingShare) {
                await tryAutoShareBlogToLinkedIn(todayPost);
              }
            } catch (err) {
              console.warn("[BlogStore] Cron LinkedIn catch-up check notice:", err);
            }
          }
        }
      }

      return sortPostsDescending(updatedPosts);
    } finally {
      dailySyncPromise = null;
    }
  })();

  return dailySyncPromise;
}

export async function getAllPublishedPosts(): Promise<BlogPostRecord[]> {
  const posts = await ensureDailyBlogUpToDate();
  const todayIST = getTodayIST();
  return posts.filter((p) => p.publishedDate <= todayIST);
}

export async function getPostBySlug(slug: string): Promise<BlogPostRecord | null> {
  // 1. Check in-memory cache first (fast path, never triggers daily blog generation side-effects)
  if (memoryPosts && memoryPosts.length > 0 && Date.now() - memorySyncedAt < MEMORY_CACHE_TTL_MS) {
    const cached = memoryPosts.find((p) => p.slug === slug);
    if (cached) return cached;
  }

  // 2. Direct single-row Supabase lookup so a cold isolate or transient list timeout never 404s a real post
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabaseAdmin
        .from("blog_posts")
        .select("*")
        .eq("slug", slug)
        .maybeSingle();
      if (!error && data) {
        return fromSupabaseRow(data as SupabaseBlogRow);
      }
    } catch (err) {
      console.warn("[BlogStore] Direct slug lookup fallback:", err);
    }
  }

  // 3. Fallback to full published list (KV / local file / memory)
  const posts = await getAllPublishedPosts();
  return posts.find((p) => p.slug === slug) ?? null;
}

function pruneMemoryPresence(now: number): void {
  for (const [key, lastSeen] of memoryPresence.entries()) {
    if (now - lastSeen > ACTIVE_READER_WINDOW_MS) {
      memoryPresence.delete(key);
    }
  }
  for (const [key, viewedAt] of memorySessionViews.entries()) {
    if (now - viewedAt > SESSION_VIEW_DEDUPE_MS) {
      memorySessionViews.delete(key);
    }
  }
}

export async function recordPostView(
  slug: string,
  sessionId: string
): Promise<{ views: number; incremented: boolean }> {
  const now = Date.now();
  pruneMemoryPresence(now);

  const posts = await getAllPublishedPosts();
  const target = posts.find((p) => p.slug === slug);
  if (!target) {
    return { views: 0, incremented: false };
  }

  const dedupeKey = `${sessionId}::${slug}`;
  if (memorySessionViews.has(dedupeKey)) {
    return { views: target.views, incremented: false };
  }

  memorySessionViews.set(dedupeKey, now);
  target.views += 1;
  await persistAllPosts(posts);

  if (canUseSupabase()) {
    try {
      await withSupabaseTimeout(
        supabaseAdmin
          .from("blog_posts")
          .update({ views: target.views })
          .eq("slug", slug)
      );
    } catch (err) {
      console.warn("[BlogStore] Supabase view increment fallback:", err);
    }
  }

  return { views: target.views, incremented: true };
}

export async function togglePostLike(
  slug: string,
  currentlyLiked: boolean
): Promise<{ likes: number; liked: boolean } | null> {
  const posts = await getAllPublishedPosts();
  const target = posts.find((p) => p.slug === slug);
  if (!target) return null;

  const nextLiked = !currentlyLiked;
  target.likes = Math.max(0, target.likes + (nextLiked ? 1 : -1));
  await persistAllPosts(posts);

  if (canUseSupabase()) {
    try {
      await withSupabaseTimeout(
        supabaseAdmin
          .from("blog_posts")
          .update({ likes: target.likes })
          .eq("slug", slug)
      );
    } catch (err) {
      console.warn("[BlogStore] Supabase like update fallback:", err);
    }
  }

  return { likes: target.likes, liked: nextLiked };
}

export async function heartbeatReader(
  slug: string,
  readerId: string
): Promise<{ activeReaders: number }> {
  const now = Date.now();
  pruneMemoryPresence(now);

  const safeReaderId = readerId.slice(0, 64);
  memoryPresence.set(`${slug}::${safeReaderId}`, now);

  if (isCloudflareWorkers()) {
    const kvMap = await kvGetJson<Record<string, number>>(KV_PRESENCE_KEY, {});
    const pruned: Record<string, number> = {};
    for (const [k, ts] of Object.entries(kvMap)) {
      if (now - ts <= ACTIVE_READER_WINDOW_MS) {
        pruned[k] = ts;
      }
    }
    pruned[`${slug}::${safeReaderId}`] = now;
    await kvPutJson(KV_PRESENCE_KEY, pruned);
  }

  if (canUseSupabase()) {
    try {
      const cutoffIso = new Date(now - ACTIVE_READER_WINDOW_MS).toISOString();
      await withSupabaseTimeout(
        supabaseAdmin
          .from("blog_presence")
          .upsert(
            { reader_id: safeReaderId, slug, last_seen: new Date(now).toISOString() },
            { onConflict: "reader_id,slug" }
          )
      );
      await withSupabaseTimeout(
        supabaseAdmin.from("blog_presence").delete().lt("last_seen", cutoffIso)
      );

      const { count } = await withSupabaseTimeout(
        supabaseAdmin
          .from("blog_presence")
          .select("*", { count: "exact", head: true })
          .eq("slug", slug)
          .gte("last_seen", cutoffIso)
      );

      if (typeof count === "number") {
        return { activeReaders: Math.max(1, count) };
      }
    } catch {
      // fall back to memory count
    }
  }

  let active = 0;
  for (const [key, ts] of memoryPresence.entries()) {
    if (key.startsWith(`${slug}::`) && now - ts <= ACTIVE_READER_WINDOW_MS) {
      active += 1;
    }
  }
  return { activeReaders: Math.max(1, active) };
}

export async function removeReader(slug: string, readerId: string): Promise<void> {
  const safeReaderId = readerId.slice(0, 64);
  memoryPresence.delete(`${slug}::${safeReaderId}`);

  if (isCloudflareWorkers()) {
    const kvMap = await kvGetJson<Record<string, number>>(KV_PRESENCE_KEY, {});
    delete kvMap[`${slug}::${safeReaderId}`];
    await kvPutJson(KV_PRESENCE_KEY, kvMap);
  }

  if (canUseSupabase()) {
    try {
      await withSupabaseTimeout(
        supabaseAdmin
          .from("blog_presence")
          .delete()
          .eq("slug", slug)
          .eq("reader_id", safeReaderId)
      );
    } catch {
      // ignore cleanup error
    }
  }
}

export async function getLiveStatsMap(existingPosts?: BlogPostRecord[]): Promise<{
  bySlug: Record<string, { views: number; likes: number; activeReaders: number }>;
  totalActiveReaders: number;
  todayDate: string;
}> {
  const now = Date.now();
  pruneMemoryPresence(now);

  const posts = existingPosts ?? (await getAllPublishedPosts());
  const activeCounts = new Map<string, number>();

  if (canUseSupabase()) {
    try {
      const cutoffIso = new Date(now - ACTIVE_READER_WINDOW_MS).toISOString();
      const { data, error } = await withSupabaseTimeout(
        supabaseAdmin
          .from("blog_presence")
          .select("slug")
          .gte("last_seen", cutoffIso)
      );
      if (error) {
        supabaseCooldownUntil = Date.now() + SUPABASE_COOLDOWN_MS;
      } else if (Array.isArray(data)) {
        for (const row of data) {
          const s = (row as { slug: string }).slug;
          activeCounts.set(s, (activeCounts.get(s) || 0) + 1);
        }
      }
    } catch {
      // fallback to memory
    }
  }

  if (activeCounts.size === 0 && isCloudflareWorkers()) {
    const kvMap = await kvGetJson<Record<string, number>>(KV_PRESENCE_KEY, {});
    for (const [key, ts] of Object.entries(kvMap)) {
      if (now - ts <= ACTIVE_READER_WINDOW_MS) {
        const slug = key.split("::")[0];
        activeCounts.set(slug, (activeCounts.get(slug) || 0) + 1);
      }
    }
  }

  if (activeCounts.size === 0) {
    for (const [key, ts] of memoryPresence.entries()) {
      if (now - ts <= ACTIVE_READER_WINDOW_MS) {
        const slug = key.split("::")[0];
        activeCounts.set(slug, (activeCounts.get(slug) || 0) + 1);
      }
    }
  }

  const bySlug: Record<string, { views: number; likes: number; activeReaders: number }> = {};
  let totalActiveReaders = 0;

  for (const post of posts) {
    const activeReaders = activeCounts.get(post.slug) || 0;
    totalActiveReaders += activeReaders;
    bySlug[post.slug] = {
      views: post.views,
      likes: post.likes,
      activeReaders,
    };
  }

  return {
    bySlug,
    totalActiveReaders,
    todayDate: getTodayIST(),
  };
}

// ── ADMIN BLOG CRUD HELPERS ──

export async function getAllPostsAdmin(): Promise<BlogPostRecord[]> {
  return loadRawPosts(true);
}

export interface ManualGuInput {
  title?: string;
  excerpt?: string;
  content?: string;
  takeaway?: string;
  reflectionPrompt?: string;
}

function buildLocalizedGuContent(
  input: ManualGuInput | undefined,
  categoryGu: string,
  fallbackSections: BlogSection[],
  existingGu?: LocalizedBlogContent
): LocalizedBlogContent | undefined {
  if (!input && !existingGu) return undefined;
  const title = (input?.title ?? "").trim();
  const excerpt = (input?.excerpt ?? "").trim();
  const content = (input?.content ?? "").trim();
  const takeaway = (input?.takeaway ?? "").trim();
  const reflection = (input?.reflectionPrompt ?? "").trim();

  const hasAny = Boolean(title || excerpt || content || takeaway || reflection);
  if (!hasAny) return existingGu;

  return {
    title: enforceSingleCounselorVoice(title || existingGu?.title || ""),
    excerpt: enforceSingleCounselorVoice(excerpt || existingGu?.excerpt || ""),
    category: categoryGu,
    sections: content
      ? parsePlainTextToSections(content)
      : existingGu?.sections?.length
        ? existingGu.sections
        : fallbackSections,
    takeaway: enforceSingleCounselorVoice(
      takeaway ||
        existingGu?.takeaway ||
        "નાના અને શાંત રોજિંદા ફેરફારો જીવનમાં મોટી સ્પષ્ટતા અને હળવાશ લાવે છે."
    ),
    reflectionPrompt: enforceSingleCounselorVoice(
      reflection ||
        existingGu?.reflectionPrompt ||
        "આજની રાત્રે તમે કયું એક નાનું પગલું તમારા મનની શાંતિ માટે લઈ શકો?"
    ),
  };
}

export async function createManualBlogPost(input: {
  title: string;
  excerpt: string;
  categorySlug: BlogCategorySlug;
  content: string;
  takeaway?: string;
  reflectionPrompt?: string;
  publishedDate?: string;
  shareToLinkedIn?: boolean;
  gu?: ManualGuInput;
}): Promise<BlogPostRecord> {
  const existing = await loadRawPosts(true);
  const usedSlugs = new Set(existing.map((p) => p.slug));
  const categoryMeta =
    BLOG_CATEGORIES.find((c) => c.slug === input.categorySlug) || BLOG_CATEGORIES[0];

  const cleanTitle = enforceSingleCounselorVoice(input.title.trim());
  const cleanExcerpt = enforceSingleCounselorVoice(input.excerpt.trim());
  const sections = parsePlainTextToSections(input.content);
  const cleanTakeaway = enforceSingleCounselorVoice(
    (input.takeaway || "").trim() ||
      "Small, calm daily shifts create lasting emotional clarity for individuals and families."
  );
  const cleanReflection = enforceSingleCounselorVoice(
    (input.reflectionPrompt || "").trim() ||
      "What one practical boundary or calm habit can you practice tonight?"
  );
  const guContent = buildLocalizedGuContent(
    input.gu,
    categoryMeta.labelGu,
    sections
  );
  if (guContent && !guContent.title) {
    guContent.title = cleanTitle;
  }
  if (guContent && !guContent.excerpt) {
    guContent.excerpt = cleanExcerpt;
  }

  const dateStr =
    input.publishedDate && /^\d{4}-\d{2}-\d{2}$/.test(input.publishedDate)
      ? input.publishedDate
      : getTodayIST();

  let slug = slugify(cleanTitle) || `article-${Date.now()}`;
  if (usedSlugs.has(slug)) {
    slug = `${slug}-${Date.now().toString(36).slice(-5)}`;
  }

  const uniqueSuffix = `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  const post: BlogPostRecord = {
    id: `manual_${dateStr.replace(/-/g, "")}_${uniqueSuffix}`,
    slug,
    topicKey: `manual_${slug}_${uniqueSuffix}`,
    title: cleanTitle,
    excerpt: cleanExcerpt,
    category: categoryMeta.label,
    categorySlug: categoryMeta.slug,
    readingMinutes: estimateReadingMinutes(sections, [cleanTitle, cleanExcerpt, cleanTakeaway]),
    author: "Nikunj Dhanani",
    trendSource: "manual",
    sections,
    takeaway: cleanTakeaway,
    reflectionPrompt: cleanReflection,
    gu: guContent,
    publishedDate: dateStr,
    publishedAt: `${dateStr}T${new Date().toISOString().slice(11, 19)}Z`,
    views: 0,
    likes: 0,
  };

  // Note: manual posts should be insertable even if another post exists for published_date!
  const updated = [post, ...existing];
  const sorted = sortPostsDescending(updated);
  memoryPosts = sorted;
  memorySyncedAt = Date.now();
  writeLocalFilePosts(sorted);
  if (isCloudflareWorkers()) {
    await kvPutJson(KV_POSTS_KEY, sorted);
  }
  if (canUseSupabase()) {
    try {
      const row = toSupabaseRow(post);
      let { error } = await withSupabaseTimeout(
        supabaseAdmin.from("blog_posts").insert(row)
      );
      if (error && /gu_content/i.test(error.message)) {
        const retry = await withSupabaseTimeout(
          supabaseAdmin.from("blog_posts").insert(withoutGuContent(row))
        );
        error = retry.error;
      }
      // If published_date UNIQUE constraint rejects a second post on same date, fall back cleanly with local/KV or inform
      if (error && /published_date/i.test(error.message)) {
        throw new Error(
          `A post already exists in Supabase for date ${dateStr}. Pick another date or delete/edit that date's post.`
        );
      }
    } catch (err) {
      if (err instanceof Error && err.message.includes("already exists in Supabase")) {
        // Roll back memory/file so state stays consistent
        memoryPosts = existing;
        writeLocalFilePosts(existing);
        throw err;
      }
      console.warn("[BlogStore] Supabase manual insert fallback:", err);
    }
  }

  if (input.shareToLinkedIn) {
    void tryAutoShareBlogToLinkedIn(post).catch(() => {});
  }

  return post;
}

export async function updateBlogPost(
  id: string,
  updates: {
    title?: string;
    excerpt?: string;
    categorySlug?: BlogCategorySlug;
    content?: string;
    takeaway?: string;
    reflectionPrompt?: string;
    publishedDate?: string;
    gu?: ManualGuInput;
  }
): Promise<BlogPostRecord | null> {
  const existing = await loadRawPosts(true);
  const target = existing.find((p) => p.id === id || p.slug === id);
  if (!target) return null;

  const categoryMeta = updates.categorySlug
    ? BLOG_CATEGORIES.find((c) => c.slug === updates.categorySlug) || {
        slug: target.categorySlug,
        label: target.category,
        labelGu: target.gu?.category || target.category,
      }
    : {
        slug: target.categorySlug,
        label: target.category,
        labelGu:
          BLOG_CATEGORIES.find((c) => c.slug === target.categorySlug)?.labelGu ||
          target.gu?.category ||
          target.category,
      };

  const title = updates.title ? enforceSingleCounselorVoice(updates.title.trim()) : target.title;
  const excerpt = updates.excerpt
    ? enforceSingleCounselorVoice(updates.excerpt.trim())
    : target.excerpt;
  const sections = updates.content ? parsePlainTextToSections(updates.content) : target.sections;
  const takeaway = updates.takeaway
    ? enforceSingleCounselorVoice(updates.takeaway.trim())
    : target.takeaway;
  const reflectionPrompt = updates.reflectionPrompt
    ? enforceSingleCounselorVoice(updates.reflectionPrompt.trim())
    : target.reflectionPrompt;
  const publishedDate =
    updates.publishedDate && /^\d{4}-\d{2}-\d{2}$/.test(updates.publishedDate)
      ? updates.publishedDate
      : target.publishedDate;
  const guContent = buildLocalizedGuContent(
    updates.gu,
    categoryMeta.labelGu,
    sections,
    target.gu
  );
  if (guContent && !guContent.title) {
    guContent.title = title;
  }
  if (guContent && !guContent.excerpt) {
    guContent.excerpt = excerpt;
  }

  const updatedPost: BlogPostRecord = {
    ...target,
    title,
    excerpt,
    category: categoryMeta.label,
    categorySlug: categoryMeta.slug,
    sections,
    takeaway,
    reflectionPrompt,
    gu: guContent,
    publishedDate,
    readingMinutes: estimateReadingMinutes(sections, [title, excerpt, takeaway]),
  };

  const nextList = existing.map((p) => (p.id === target.id ? updatedPost : p));
  await persistAllPosts(nextList);

  if (canUseSupabase()) {
    try {
      const patchPayload = {
        title: updatedPost.title,
        excerpt: updatedPost.excerpt,
        category: updatedPost.category,
        category_slug: updatedPost.categorySlug,
        sections: updatedPost.sections,
        takeaway: updatedPost.takeaway,
        reflection_prompt: updatedPost.reflectionPrompt,
        gu_content: updatedPost.gu ?? null,
        published_date: updatedPost.publishedDate,
        reading_minutes: updatedPost.readingMinutes,
      };
      const { error } = await withSupabaseTimeout(
        supabaseAdmin
          .from("blog_posts")
          .update(patchPayload)
          .eq("id", target.id)
      );
      if (error && /gu_content/i.test(error.message)) {
        const { gu_content: _omitted, ...fallbackPatch } = patchPayload;
        void _omitted;
        await withSupabaseTimeout(
          supabaseAdmin.from("blog_posts").update(fallbackPatch).eq("id", target.id)
        );
      }
    } catch (err) {
      console.warn("[BlogStore] Supabase update fallback:", err);
    }
  }

  return updatedPost;
}

export async function deleteBlogPost(idOrSlug: string): Promise<boolean> {
  const existing = await loadRawPosts(true);
  const target = existing.find((p) => p.id === idOrSlug || p.slug === idOrSlug);
  if (!target) return false;

  const remaining = existing.filter((p) => p.id !== target.id);
  lastAutoSyncedDate = getTodayIST();
  await persistAllPosts(remaining);

  if (canUseSupabase()) {
    try {
      await withSupabaseTimeout(
        supabaseAdmin.from("blog_posts").delete().eq("id", target.id)
      );
      await withSupabaseTimeout(
        supabaseAdmin.from("blog_presence").delete().eq("slug", target.slug)
      );
    } catch (err) {
      console.warn("[BlogStore] Supabase delete fallback:", err);
    }
  }

  return true;
}
