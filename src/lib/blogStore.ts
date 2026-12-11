import fs from "fs";
import path from "path";
import { isSupabaseConfigured, supabaseAdmin } from "@/lib/supabase";
import { isCloudflareWorkers, kvGetJson, kvPutJson } from "@/lib/kvStorage";
import {
  BlogCategorySlug,
  BlogPostRecord,
  BlogSection,
  generateDailyBlogPost,
} from "@/lib/blogEngine";
import { tryAutoShareBlogToLinkedIn } from "@/lib/linkedin";

const KV_POSTS_KEY = "blog:posts:v1";
const KV_PRESENCE_KEY = "blog:presence:v1";
const ACTIVE_READER_WINDOW_MS = 45_000;
const SESSION_VIEW_DEDUPE_MS = 30 * 60 * 1000;
const INITIAL_BACKFILL_DAYS = 11;
const SUPABASE_TIMEOUT_MS = 1500;
const SUPABASE_COOLDOWN_MS = 60_000;

let memoryPosts: BlogPostRecord[] | null = null;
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
  trend_source: "google_news_rss" | "curated_engine" | "combinatorial_engine";
  trend_keyword: string | null;
  sections: BlogSection[];
  takeaway: string;
  reflection_prompt: string;
  published_date: string;
  published_at: string;
  views: number;
  likes: number;
}

function fromSupabaseRow(row: SupabaseBlogRow): BlogPostRecord {
  return {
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
    published_date: post.publishedDate,
    published_at: post.publishedAt,
    views: post.views,
    likes: post.likes,
  };
}

function sortPostsDescending(posts: BlogPostRecord[]): BlogPostRecord[] {
  return [...posts].sort((a, b) => b.publishedDate.localeCompare(a.publishedDate));
}

async function loadRawPosts(): Promise<BlogPostRecord[]> {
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
      return memoryPosts;
    }
  }

  if (memoryPosts && memoryPosts.length > 0) {
    return sortPostsDescending(memoryPosts);
  }

  const filePosts = readLocalFilePosts();
  if (filePosts && filePosts.length > 0) {
    memoryPosts = sortPostsDescending(filePosts);
    return memoryPosts;
  }

  return [];
}

async function persistNewPost(post: BlogPostRecord, allPosts: BlogPostRecord[]): Promise<void> {
  const sorted = sortPostsDescending(allPosts);
  memoryPosts = sorted;
  writeLocalFilePosts(sorted);

  if (isCloudflareWorkers()) {
    await kvPutJson(KV_POSTS_KEY, sorted);
  }

  if (canUseSupabase()) {
    try {
      await withSupabaseTimeout(
        supabaseAdmin
          .from("blog_posts")
          .upsert(toSupabaseRow(post), { onConflict: "published_date", ignoreDuplicates: true })
      );
    } catch (err) {
      console.warn("[BlogStore] Supabase insert fallback:", err);
    }
  }
}

async function persistAllPosts(allPosts: BlogPostRecord[]): Promise<void> {
  const sorted = sortPostsDescending(allPosts);
  memoryPosts = sorted;
  writeLocalFilePosts(sorted);

  if (isCloudflareWorkers()) {
    await kvPutJson(KV_POSTS_KEY, sorted);
  }
}

export async function ensureDailyBlogUpToDate(forceTodayCheck = false): Promise<BlogPostRecord[]> {
  const todayIST = getTodayIST();

  // Fast path: if already synced in memory for today and not forced
  if (!forceTodayCheck && memoryPosts && memoryPosts.some((p) => p.publishedDate === todayIST)) {
    return sortPostsDescending(memoryPosts);
  }

  if (dailySyncPromise) {
    return dailySyncPromise;
  }

  dailySyncPromise = (async () => {
    try {
      const existing = await loadRawPosts();
      const usedTopicKeys = new Set(existing.map((p) => p.topicKey));
      const usedSlugs = new Set(existing.map((p) => p.slug));
      const existingDates = new Set(existing.map((p) => p.publishedDate));

      const updatedPosts = [...existing];
      let addedAny = false;

      // First-time initialization: seed past 11 days up to yesterday so /blog launches with rich archive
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
          addedAny = true;

          if (canUseSupabase()) {
            try {
              await withSupabaseTimeout(
                supabaseAdmin
                  .from("blog_posts")
                  .upsert(toSupabaseRow(post), { onConflict: "published_date", ignoreDuplicates: true })
              );
            } catch {
              // ignore individual backfill error
            }
          }
        }
      }

      // Publish today's unique trending post if not yet published for todayIST
      if (!existingDates.has(todayIST)) {
        const todayPost = await generateDailyBlogPost({
          dateStr: todayIST,
          usedTopicKeys,
          usedSlugs,
          allowRss: true,
        });
        updatedPosts.push(todayPost);
        addedAny = true;
        await persistNewPost(todayPost, updatedPosts);
        await tryAutoShareBlogToLinkedIn(todayPost);
      } else if (addedAny) {
        await persistAllPosts(updatedPosts);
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

export async function getLiveStatsMap(): Promise<{
  bySlug: Record<string, { views: number; likes: number; activeReaders: number }>;
  totalActiveReaders: number;
  todayDate: string;
}> {
  const now = Date.now();
  pruneMemoryPresence(now);

  const posts = await getAllPublishedPosts();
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
