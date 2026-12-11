-- ==============================================================================
-- NIKUNJ DHANANI COUNSELING PORTFOLIO - SUPABASE DATABASE SCHEMA
-- Run this script in your new Supabase Project:
-- Dashboard -> SQL Editor -> New query -> Paste & Click 'Run'
-- ==============================================================================

-- 1. BOOKINGS TABLE (Stores counseling appointments & consultation leads)
CREATE TABLE IF NOT EXISTS public.bookings (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  service_type TEXT,
  message TEXT,
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. REVIEWS TABLE (Stores client feedback and testimonials)
CREATE TABLE IF NOT EXISTS public.reviews (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  rating INTEGER DEFAULT 5 NOT NULL,
  category TEXT,
  sub_type TEXT,
  review_text TEXT NOT NULL,
  is_ai_generated BOOLEAN DEFAULT FALSE,
  source TEXT DEFAULT 'site_storage',
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================

-- Enable RLS on both tables
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

-- ── BOOKINGS POLICIES ──
-- Allow public users (website visitors) to submit bookings
DROP POLICY IF EXISTS "Allow public inserts on bookings" ON public.bookings;
CREATE POLICY "Allow public inserts on bookings"
ON public.bookings
FOR INSERT
TO anon, authenticated, service_role
WITH CHECK (true);

-- Allow backend API / admin to read bookings
DROP POLICY IF EXISTS "Allow service role full access on bookings" ON public.bookings;
CREATE POLICY "Allow service role full access on bookings"
ON public.bookings
FOR ALL
TO service_role
USING (true)
WITH CHECK (true);

-- ── REVIEWS POLICIES ──
-- Allow public users to submit reviews
DROP POLICY IF EXISTS "Allow public inserts on reviews" ON public.reviews;
CREATE POLICY "Allow public inserts on reviews"
ON public.reviews
FOR INSERT
TO anon, authenticated, service_role
WITH CHECK (true);

-- Allow public read of reviews for testimonials showcase
DROP POLICY IF EXISTS "Allow public read on reviews" ON public.reviews;
CREATE POLICY "Allow public read on reviews"
ON public.reviews
FOR SELECT
TO anon, authenticated, service_role
USING (true);

-- Allow backend API / admin to manage reviews
DROP POLICY IF EXISTS "Allow service role full access on reviews" ON public.reviews;
CREATE POLICY "Allow service role full access on reviews"
ON public.reviews
FOR ALL
TO service_role
USING (true)
WITH CHECK (true);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_bookings_created_at ON public.bookings(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_reviews_created_at ON public.reviews(created_at DESC);

-- 3. BLOG POSTS TABLE (Daily Auto-Published Articles & View/Like Counters)
CREATE TABLE IF NOT EXISTS public.blog_posts (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  topic_key TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  excerpt TEXT NOT NULL,
  category TEXT NOT NULL,
  category_slug TEXT NOT NULL,
  reading_minutes INTEGER DEFAULT 3 NOT NULL,
  author TEXT DEFAULT 'Nikunj Dhanani' NOT NULL,
  trend_source TEXT DEFAULT 'curated_engine' NOT NULL,
  trend_keyword TEXT,
  sections JSONB NOT NULL,
  takeaway TEXT NOT NULL,
  reflection_prompt TEXT NOT NULL,
  published_date TEXT NOT NULL,
  published_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
  views INTEGER DEFAULT 0 NOT NULL,
  likes INTEGER DEFAULT 0 NOT NULL,
  gu_content JSONB
);

ALTER TABLE public.blog_posts DROP CONSTRAINT IF EXISTS blog_posts_published_date_key;
ALTER TABLE public.blog_posts ADD COLUMN IF NOT EXISTS gu_content JSONB;

-- 4. BLOG PRESENCE TABLE (Real-Time Active Readers Heartbeat)
CREATE TABLE IF NOT EXISTS public.blog_presence (
  reader_id TEXT NOT NULL,
  slug TEXT NOT NULL,
  last_seen TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
  PRIMARY KEY (reader_id, slug)
);

ALTER TABLE public.blog_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blog_presence ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public read on blog_posts" ON public.blog_posts;
CREATE POLICY "Allow public read on blog_posts"
ON public.blog_posts
FOR SELECT
TO anon, authenticated, service_role
USING (true);

DROP POLICY IF EXISTS "Allow service role full access on blog_posts" ON public.blog_posts;
CREATE POLICY "Allow service role full access on blog_posts"
ON public.blog_posts
FOR ALL
TO service_role
USING (true)
WITH CHECK (true);

DROP POLICY IF EXISTS "Allow service role full access on blog_presence" ON public.blog_presence;
CREATE POLICY "Allow service role full access on blog_presence"
ON public.blog_presence
FOR ALL
TO service_role
USING (true)
WITH CHECK (true);

CREATE INDEX IF NOT EXISTS idx_blog_posts_published_date ON public.blog_posts(published_date DESC);
CREATE INDEX IF NOT EXISTS idx_blog_posts_category_slug ON public.blog_posts(category_slug);
CREATE INDEX IF NOT EXISTS idx_blog_presence_slug_last_seen ON public.blog_presence(slug, last_seen DESC);
