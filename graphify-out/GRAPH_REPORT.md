# Graph Report - ndhanani_portfolio  (2026-12-11)

## Corpus Check
- 124 files · ~1,151,309 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 665 nodes · 1337 edges · 43 communities (34 shown, 9 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `52922320`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- [[_COMMUNITY_useLanguage|useLanguage]]
- [[_COMMUNITY_index.ts|index.ts]]
- [[_COMMUNITY_page.tsx|page.tsx]]
- [[_COMMUNITY_route.ts|route.ts]]
- [[_COMMUNITY_devDependencies|devDependencies]]
- [[_COMMUNITY_route.ts|route.ts]]
- [[_COMMUNITY_JsonLdSchema.tsx|JsonLdSchema.tsx]]
- [[_COMMUNITY_📊 Comprehensive Instagram Growth & Content Architecture Guide|📊 Comprehensive Instagram Growth & Content Architecture Guide]]
- [[_COMMUNITY_compilerOptions|compilerOptions]]
- [[_COMMUNITY_Migration Strategy Zero Downtime|Migration Strategy: Zero Downtime]]
- [[_COMMUNITY_kvStorage.ts|kvStorage.ts]]
- [[_COMMUNITY_Nikunj Dhanani — Portfolio & Practice Master Document|Nikunj Dhanani — Portfolio & Practice Master Document]]
- [[_COMMUNITY_layout.tsx|layout.tsx]]
- [[_COMMUNITY_migrate-to-cf.js|migrate-to-cf.js]]
- [[_COMMUNITY_README|README.md]]
- [[_COMMUNITY_page.tsx|page.tsx]]
- [[_COMMUNITY_layout.tsx|layout.tsx]]
- [[_COMMUNITY_button.tsx|button.tsx]]
- [[_COMMUNITY_Booking.ts|Booking.ts]]
- [[_COMMUNITY_Review.ts|Review.ts]]
- [[_COMMUNITY_AGENTS|AGENTS.md]]
- [[_COMMUNITY_eslint.config.mjs|eslint.config.mjs]]
- [[_COMMUNITY_next.config.ts|next.config.ts]]
- [[_COMMUNITY_postcss.config.mjs|postcss.config.mjs]]
- [[_COMMUNITY_sitemap.ts|sitemap.ts]]
- [[_COMMUNITY_blogEngine.ts|blogEngine.ts]]
- [[_COMMUNITY_Roadmap Online Quiz & Digital Certificate System|Roadmap: Online Quiz & Digital Certificate System]]
- [[_COMMUNITY_PRD Online Quiz and Digital Certificate System|PRD: Online Quiz and Digital Certificate System]]
- [[_COMMUNITY_page.tsx|page.tsx]]
- [[_COMMUNITY_Project Online Quiz and Digital Certificate System|Project: Online Quiz and Digital Certificate System]]
- [[_COMMUNITY_Requirements Online Quiz & Digital Certificate System|Requirements: Online Quiz & Digital Certificate System]]
- [[_COMMUNITY_page.tsx|page.tsx]]

## God Nodes (most connected - your core abstractions)
1. `useLanguage()` - 42 edges
2. `createManualBlogPost()` - 19 edges
3. `getQuizData()` - 17 edges
4. `translations` - 17 edges
5. `compilerOptions` - 16 edges
6. `getAllPublishedPosts()` - 15 edges
7. `saveQuizData()` - 14 edges
8. `validateSession()` - 14 edges
9. `SupportedLanguage` - 12 edges
10. `📊 Comprehensive Instagram Growth & Content Architecture Guide` - 12 edges

## Surprising Connections (you probably didn't know these)
- `ContactBookingContent()` --calls--> `useLanguage()`  [EXTRACTED]
  src/app/contact/page.tsx → src/context/LanguageContext.tsx
- `AboutPage()` --calls--> `useLanguage()`  [EXTRACTED]
  src/app/about/page.tsx → src/context/LanguageContext.tsx
- `POST()` --calls--> `createSession()`  [EXTRACTED]
  src/app/api/admin/login/route.ts → src/lib/session.ts
- `POST()` --calls--> `createManualBlogPost()`  [EXTRACTED]
  src/app/api/blog/admin/route.ts → src/lib/blogStore.ts
- `PATCH()` --calls--> `updateBlogPost()`  [EXTRACTED]
  src/app/api/blog/admin/route.ts → src/lib/blogStore.ts

## Import Cycles
- None detected.

## Communities (43 total, 9 thin omitted)

### Community 0 - "useLanguage"
Cohesion: 0.06
Nodes (50): AboutPage(), FAQPage(), HomePage(), ResourcesPage(), CounsellingLifeCoachingPage(), ServicesHubPage(), ParentingCoachingPage(), RelationshipRepairPage() (+42 more)

### Community 1 - "index.ts"
Cohesion: 0.12
Nodes (33): GET(), POST(), GET(), POST(), GET(), POST(), POST(), GET() (+25 more)

### Community 2 - "page.tsx"
Cohesion: 0.05
Nodes (53): Booking, ReviewItem, confettiList, ContactBookingContent(), CertificateData, EvaluationResult, Question, confettiList (+45 more)

### Community 3 - "route.ts"
Cohesion: 0.18
Nodes (21): DELETE(), GET(), POST(), DELETE(), GET(), isAdmin(), isValidCategorySlug(), PATCH() (+13 more)

### Community 4 - "devDependencies"
Cohesion: 0.06
Nodes (31): dependencies, lucide-react, mongoose, next, nodemailer, posthog-js, qrcode, react (+23 more)

### Community 5 - "route.ts"
Cohesion: 0.22
Nodes (20): DELETE(), extractDateAndSlot(), GET(), getBookedSlotsForDate(), getSessionToken(), isAdmin(), normalizeTime(), POST() (+12 more)

### Community 6 - "JsonLdSchema.tsx"
Cohesion: 0.10
Nodes (10): metadata, metadata, metadata, metadata, metadata, metadata, metadata, metadata (+2 more)

### Community 7 - "📊 Comprehensive Instagram Growth & Content Architecture Guide"
Cohesion: 0.08
Nodes (25): 10. Plug-and-Play AI Master Prompt (Copy & Paste to ChatGPT/Claude), 11. 12 Pre-Approved High-Converting Carousel Topics for Nikunj Dhanani, 1. Executive Summary & Brand Identity, 2. Niche & Content Pillars, 3. Targeted Audience Profile (Audience Personas), 4. Why Posts Go Viral: The Instagram Algorithm Economics, 5. What Kind of Posts Get Higher Reach & Views?, 6. The "Hook Bible": What Kind of Lines Create Massive Reach? (+17 more)

### Community 8 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+11 more)

### Community 9 - "Migration Strategy: Zero Downtime"
Cohesion: 0.12
Nodes (16): Architecture Overview, Cloudflare Workers Migration Guide, Cost Estimate, Migration Strategy: Zero Downtime, Phase 1: Prepare Cloudflare Worker (Current), Phase 2: Export Data from Vercel, Phase 3: Create Cloudflare Resources, Phase 4: Deploy Worker (Before DNS Cutover) (+8 more)

### Community 10 - "kvStorage.ts"
Cohesion: 0.21
Nodes (5): kvDelete(), kvGetJson(), kvGetText(), KVNamespace, kvPutText()

### Community 11 - "Nikunj Dhanani — Portfolio & Practice Master Document"
Cohesion: 0.14
Nodes (13): 1. Identity / Basic Info (ઓળખ અને પાયાની વિગતો), 2. Services / Programs (સેવાઓ અને કાર્યક્રમો), 3. Niche / Positioning (વિશિષ્ટ પોઝિશનિંગ), 4. Credibility (વિશ્વાસપાત્રતા અને પ્રમાણપત્રો), 5. Mission / Vision (મિશન અને વિઝન), 6. Contact & Presence (સંપર્ક અને વિગતો), 7. Target Leads (કયા પ્રકારના લીડ્સ ટાર્ગેટ છે?), Nikunj Dhanani — Portfolio & Practice Master Document (+5 more)

### Community 12 - "layout.tsx"
Cohesion: 0.15
Nodes (10): alexBrush, caveat, fraunces, inter, jsonLd, metadata, montserrat, playfair (+2 more)

### Community 13 - "migrate-to-cf.js"
Cohesion: 0.29
Nodes (7): DRY_RUN, fetchFromVercel(), fs, http, https, main(), path

### Community 14 - "README.md"
Cohesion: 0.50
Nodes (3): Deploy on Vercel, Getting Started, Learn More

### Community 15 - "page.tsx"
Cohesion: 0.10
Nodes (41): GET(), redirectWithClearedCookie(), sanitizeReturnTarget(), getReturnUrl(), POST(), POST(), POST(), GET() (+33 more)

### Community 18 - "button.tsx"
Cohesion: 0.21
Nodes (15): DELETE(), GET(), getSessionToken(), isAdmin(), deleteLocalReview(), ensureFileExists(), getFilePath(), getLocalReviews() (+7 more)

### Community 31 - "sitemap.ts"
Cohesion: 0.07
Nodes (70): CATEGORY_ACCENTS, escapeXml(), GET(), wrapLines(), GET(), getLikedSlugs(), POST(), DELETE() (+62 more)

### Community 34 - "blogEngine.ts"
Cohesion: 0.14
Nodes (13): CategoryOption, BlogDirectoryClient(), BlogDirectoryClientProps, BlogPostWithPresence, formatReadableDate(), BlogInteractionsProps, BlogPostClient(), BlogPostClientProps (+5 more)

### Community 35 - "Roadmap: Online Quiz & Digital Certificate System"
Cohesion: 0.25
Nodes (7): Phase 1: Architecture & Data Layer, Phase 2: Onboarding UI & Liquid Glass Design, Phase 3: Quiz Engine & Timer, Phase 4: Payment Sandbox & Gatekeeper, Phase 5: Digital Certificate Preview & Security, Phase 6: Admin Dashboard Integration & Full E2E Test Suite, Roadmap: Online Quiz & Digital Certificate System

### Community 36 - "PRD: Online Quiz and Digital Certificate System"
Cohesion: 0.25
Nodes (7): PRD: Online Quiz and Digital Certificate System, Task 1: Existing System Audit & Architectural Design, Task 2: Data Store & Backend APIs, Task 3: Liquid Glass Onboarding Frontend, Task 4: Admin Dashboard Integration, Task 5: End-to-End Testing & Verification, Task 6: Final Verification & Comprehensive Report

### Community 38 - "Project: Online Quiz and Digital Certificate System"
Cohesion: 0.50
Nodes (3): Goals, Overview, Project: Online Quiz and Digital Certificate System

### Community 39 - "Requirements: Online Quiz & Digital Certificate System"
Cohesion: 0.50
Nodes (3): 1. Course & Assessment Specs, 2. Security & Eligibility Rules, Requirements: Online Quiz & Digital Certificate System

## Knowledge Gaps
- **207 isolated node(s):** `eslintConfig`, `nextConfig`, `name`, `version`, `private` (+202 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **9 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `BlogPostRecord` connect `blogEngine.ts` to `page.tsx`, `page.tsx`, `sitemap.ts`?**
  _High betweenness centrality (0.071) - this node is a cross-community bridge._
- **Why does `useLanguage()` connect `useLanguage` to `page.tsx`, `blogEngine.ts`?**
  _High betweenness centrality (0.067) - this node is a cross-community bridge._
- **Why does `checkRateLimit()` connect `index.ts` to `button.tsx`, `route.ts`, `page.tsx`?**
  _High betweenness centrality (0.042) - this node is a cross-community bridge._
- **What connects `eslintConfig`, `nextConfig`, `name` to the rest of the system?**
  _207 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `useLanguage` be split into smaller, more focused modules?**
  _Cohesion score 0.06419753086419754 - nodes in this community are weakly interconnected._
- **Should `index.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11829268292682926 - nodes in this community are weakly interconnected._
- **Should `page.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.05034199726402189 - nodes in this community are weakly interconnected._