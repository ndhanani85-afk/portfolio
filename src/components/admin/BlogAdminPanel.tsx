"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Plus,
  Trash2,
  Edit3,
  ExternalLink,
  Search,
  RefreshCw,
  Eye,
  Heart,
  Sparkles,
  ChevronDown,
  X,
  Save,
  BookOpen,
  Languages,
} from "lucide-react";
import type { BlogCategorySlug, BlogPostRecord, BlogSection } from "@/lib/blogEngine";
import {
  AlertDialog,
  AlertDialogPopup,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from "@/components/animate-ui/components/base/alert-dialog";
import {
  AnimateUIProvider,
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
} from "@/components/animate-ui/components/radix/dropdown-menu";

interface CategoryOption {
  slug: BlogCategorySlug;
  label: string;
}

function sectionsToPlainText(sections: BlogSection[]): string {
  return sections
    .map((sec) => {
      const lines: string[] = [`## ${sec.heading}`];
      for (const p of sec.paragraphs || []) {
        lines.push(p);
      }
      for (const b of sec.bullets || []) {
        lines.push(`- ${b}`);
      }
      return lines.join("\n\n");
    })
    .join("\n\n");
}

function getTodayISTClient(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export default function BlogAdminPanel({
  onCountChange,
}: {
  onCountChange?: (count: number) => void;
}) {
  const [posts, setPosts] = useState<BlogPostRecord[]>([]);
  const [categories, setCategories] = useState<CategoryOption[]>([
    { slug: "parenting-youth", label: "Parenting & Youth" },
    { slug: "relationship-repair", label: "Relationship Repair" },
    { slug: "stress-burnout", label: "Stress & Burnout" },
    { slug: "corporate-resilience", label: "Corporate Resilience" },
  ]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");

  // Create / Edit Form State
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [runningAutoBlog, setRunningAutoBlog] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<BlogPostRecord | null>(null);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(
    null
  );

  const [showGujaratiFields, setShowGujaratiFields] = useState(false);

  const [formState, setFormState] = useState({
    title: "",
    excerpt: "",
    categorySlug: "parenting-youth" as BlogCategorySlug,
    publishedDate: getTodayISTClient(),
    content: "",
    takeaway: "",
    reflectionPrompt: "",
    shareToLinkedIn: false,
    titleGu: "",
    excerptGu: "",
    contentGu: "",
    takeawayGu: "",
    reflectionPromptGu: "",
  });

  const loadPosts = useCallback(async (showSpinner = false) => {
    if (showSpinner) setLoading(true);
    try {
      const res = await fetch("/api/blog/admin", { credentials: "include", cache: "no-store" });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to load blog posts.");
      }
      const list = Array.isArray(data.posts) ? (data.posts as BlogPostRecord[]) : [];
      setPosts(list);
      onCountChange?.(list.length);
      if (Array.isArray(data.categories) && data.categories.length > 0) {
        setCategories(data.categories);
      }
    } catch (err: unknown) {
      setFeedback({
        type: "error",
        message: err instanceof Error ? err.message : "Failed to load blog posts.",
      });
    } finally {
      setLoading(false);
    }
  }, [onCountChange]);

  useEffect(() => {
    let active = true;
    fetch("/api/blog/admin", { credentials: "include", cache: "no-store" })
      .then((res) => res.json().then((data) => ({ ok: res.ok, data })))
      .then(({ ok, data }) => {
        if (!active) return;
        if (!ok || !data.success) {
          throw new Error(data.error || "Failed to load blog posts.");
        }
        const list = Array.isArray(data.posts) ? (data.posts as BlogPostRecord[]) : [];
        setPosts(list);
        onCountChange?.(list.length);
        if (Array.isArray(data.categories) && data.categories.length > 0) {
          setCategories(data.categories);
        }
      })
      .catch((err: unknown) => {
        if (!active) return;
        setFeedback({
          type: "error",
          message: err instanceof Error ? err.message : "Failed to load blog posts.",
        });
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [onCountChange]);

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return posts.filter((p) => {
      if (categoryFilter !== "all" && p.categorySlug !== categoryFilter) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.excerpt.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.publishedDate.includes(q)
      );
    });
  }, [posts, searchQuery, categoryFilter]);

  const openCreateForm = () => {
    setEditingId(null);
    setFormState({
      title: "",
      excerpt: "",
      categorySlug: categories[0]?.slug || "parenting-youth",
      publishedDate: getTodayISTClient(),
      content: "",
      takeaway: "",
      reflectionPrompt: "",
      shareToLinkedIn: false,
      titleGu: "",
      excerptGu: "",
      contentGu: "",
      takeawayGu: "",
      reflectionPromptGu: "",
    });
    setShowGujaratiFields(false);
    setShowForm(true);
    setFeedback(null);
  };

  const openEditForm = (post: BlogPostRecord) => {
    setEditingId(post.id);
    setFormState({
      title: post.title,
      excerpt: post.excerpt,
      categorySlug: post.categorySlug,
      publishedDate: post.publishedDate,
      content: sectionsToPlainText(post.sections || []),
      takeaway: post.takeaway || "",
      reflectionPrompt: post.reflectionPrompt || "",
      shareToLinkedIn: false,
      titleGu: post.gu?.title || "",
      excerptGu: post.gu?.excerpt || "",
      contentGu: post.gu?.sections?.length ? sectionsToPlainText(post.gu.sections) : "",
      takeawayGu: post.gu?.takeaway || "",
      reflectionPromptGu: post.gu?.reflectionPrompt || "",
    });
    setShowGujaratiFields(Boolean(post.gu?.title || post.gu?.sections?.length));
    setShowForm(true);
    setFeedback(null);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const method = editingId ? "PATCH" : "POST";
      const payload = editingId ? { id: editingId, ...formState } : formState;
      const res = await fetch("/api/blog/admin", {
        method,
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to save blog post.");
      }
      setFeedback({
        type: "success",
        message: editingId
          ? `Updated "${data.post.title}" successfully.`
          : `Published "${data.post.title}" to /blog!`,
      });
      setShowForm(false);
      setEditingId(null);
      await loadPosts();
    } catch (err: unknown) {
      setFeedback({
        type: "error",
        message: err instanceof Error ? err.message : "Failed to save blog post.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleRunAutoBlog = async () => {
    setRunningAutoBlog(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/blog/cron", { method: "POST", credentials: "include" });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to run daily auto-blog.");
      }
      setFeedback({
        type: "success",
        message: data.todayPost
          ? `Today's auto-blog verified (${data.todayDate}): "${data.todayPost.title}"`
          : `Daily blog check finished (${data.totalPosts} total posts).`,
      });
      await loadPosts();
    } catch (err: unknown) {
      setFeedback({
        type: "error",
        message: err instanceof Error ? err.message : "Failed to run daily auto-blog.",
      });
    } finally {
      setRunningAutoBlog(false);
    }
  };

  const executeDelete = async (post: BlogPostRecord) => {
    setDeletingId(post.id);
    setFeedback(null);
    try {
      const res = await fetch(`/api/blog/admin?id=${encodeURIComponent(post.id)}`, {
        method: "DELETE",
        credentials: "include",
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to delete blog post.");
      }
      setPosts((prev) => {
        const next = prev.filter((p) => p.id !== post.id);
        onCountChange?.(next.length);
        return next;
      });
      setFeedback({ type: "success", message: `Deleted "${post.title}".` });
    } catch (err: unknown) {
      setFeedback({
        type: "error",
        message: err instanceof Error ? err.message : "Failed to delete blog post.",
      });
    } finally {
      setDeletingId(null);
    }
  };

  const activeCategoryLabel =
    categories.find((c) => c.slug === formState.categorySlug)?.label || "Select Category";

  const activeFilterLabel =
    categoryFilter === "all"
      ? "All Categories"
      : categories.find((c) => c.slug === categoryFilter)?.label || categoryFilter;

  return (
    <div className="space-y-6">
      {/* Header Toolbar */}
      <div className="bg-[#FFFDF9] border border-[#E6DEC8] rounded-2xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 shadow-xs">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={openCreateForm}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0B3C2D] hover:bg-[#07291f] text-white text-xs font-bold shadow-xs cursor-pointer transition-colors"
          >
            <Plus className="w-4 h-4 text-[#D98A2B]" />
            <span>Write New Blog Post</span>
          </button>

          <button
            type="button"
            onClick={handleRunAutoBlog}
            disabled={runningAutoBlog}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#FAF6F0] hover:bg-[#EBF0E8] border border-[#E6DEC8] text-[#1E2C24] text-xs font-bold cursor-pointer transition-colors disabled:opacity-50"
          >
            <Sparkles className="w-4 h-4 text-[#D98A2B]" />
            <span>{runningAutoBlog ? "Running Auto-Blog..." : "Run Auto-Blog Today"}</span>
          </button>

          <Link
            href="/blog"
            target="_blank"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white hover:bg-[#FAF6F0] border border-[#E6DEC8] text-[#1E2C24] text-xs font-bold transition-colors"
          >
            <BookOpen className="w-3.5 h-3.5 text-[#6B7F62]" />
            <span>View Public /blog</span>
            <ExternalLink className="w-3 h-3 text-[#8C847C]" />
          </Link>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative w-full sm:w-56">
            <Search className="w-4 h-4 text-[#8C847C] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search blog posts..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-[#E6DEC8] bg-[#FAF6F0] text-xs font-semibold text-[#1E2C24] focus:outline-none focus:border-[#6B7F62]"
            />
          </div>

          <AnimateUIProvider checkAnimation="draw">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="px-3.5 py-2 rounded-xl border border-[#E6DEC8] bg-[#FAF6F0] hover:bg-white text-xs font-bold text-[#1E2C24] inline-flex items-center gap-2 cursor-pointer transition-colors"
                >
                  <span>{activeFilterLabel}</span>
                  <ChevronDown className="w-3.5 h-3.5 text-[#8C847C]" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuRadioGroup value={categoryFilter} onValueChange={setCategoryFilter}>
                  <DropdownMenuRadioItem value="all">All Categories</DropdownMenuRadioItem>
                  {categories.map((c) => (
                    <DropdownMenuRadioItem key={c.slug} value={c.slug}>
                      {c.label}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </AnimateUIProvider>

          <button
            type="button"
            onClick={() => void loadPosts(true)}
            disabled={loading}
            className="p-2.5 rounded-xl border border-[#E6DEC8] bg-[#FAF6F0] hover:bg-[#EBF0E8] text-[#1E2C24] cursor-pointer transition-colors"
            title="Reload Blogs"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin text-[#C97B5B]" : "text-[#6B7F62]"}`} />
          </button>
        </div>
      </div>

      {feedback && (
        <div
          className={`p-4 rounded-2xl border text-xs font-semibold ${
            feedback.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-red-50 border-red-200 text-red-700"
          }`}
        >
          {feedback.message}
        </div>
      )}

      {/* Manual Create / Edit Form */}
      {showForm && (
        <form
          onSubmit={handleSave}
          className="bg-[#FFFDF9] border border-[#E6DEC8] rounded-3xl p-5 sm:p-7 shadow-sm space-y-5"
        >
          <div className="flex items-center justify-between border-b border-[#E6DEC8] pb-3">
            <h3 className="text-lg font-serif-display font-bold text-[#1E2C24]">
              {editingId ? "Edit Blog Post" : "Publish New Blog Post Manually"}
            </h3>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="p-1.5 rounded-full hover:bg-[#FAF6F0] text-[#8C847C] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-[#1E2C24] mb-1">
                Blog Title *
              </label>
              <input
                type="text"
                required
                minLength={5}
                maxLength={180}
                value={formState.title}
                onChange={(e) => setFormState({ ...formState, title: e.target.value })}
                placeholder="e.g. How 15 Minutes of Quiet Listening Transforms Teen Trust"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6DEC8] bg-[#FAF6F0] text-xs font-semibold text-[#1E2C24] focus:outline-none focus:border-[#0B3C2D]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1E2C24] mb-1">Category *</label>
              <AnimateUIProvider checkAnimation="draw">
                <DropdownMenu className="w-full">
                  <DropdownMenuTrigger asChild>
                    <button
                      type="button"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6DEC8] bg-[#FAF6F0] hover:bg-white text-xs font-bold text-[#1E2C24] flex items-center justify-between cursor-pointer transition-colors"
                    >
                      <span>{activeCategoryLabel}</span>
                      <ChevronDown className="w-4 h-4 text-[#8C847C]" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start" className="w-64">
                    <DropdownMenuRadioGroup
                      value={formState.categorySlug}
                      onValueChange={(val) =>
                        setFormState({ ...formState, categorySlug: val as BlogCategorySlug })
                      }
                    >
                      {categories.map((c) => (
                        <DropdownMenuRadioItem key={c.slug} value={c.slug}>
                          {c.label}
                        </DropdownMenuRadioItem>
                      ))}
                    </DropdownMenuRadioGroup>
                  </DropdownMenuContent>
                </DropdownMenu>
              </AnimateUIProvider>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1E2C24] mb-1">
                Publish Date (YYYY-MM-DD)
              </label>
              <input
                type="date"
                value={formState.publishedDate}
                onChange={(e) => setFormState({ ...formState, publishedDate: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6DEC8] bg-[#FAF6F0] text-xs font-semibold text-[#1E2C24] focus:outline-none focus:border-[#0B3C2D]"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-[#1E2C24] mb-1">
                Short Description / Excerpt *
              </label>
              <textarea
                rows={2}
                required
                minLength={10}
                maxLength={420}
                value={formState.excerpt}
                onChange={(e) => setFormState({ ...formState, excerpt: e.target.value })}
                placeholder="1–2 sentence summary shown on /blog cards and Google/LinkedIn previews."
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6DEC8] bg-[#FAF6F0] text-xs font-medium text-[#1E2C24] focus:outline-none focus:border-[#0B3C2D]"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-[#1E2C24] mb-1">
                Article Content *{" "}
                <span className="font-normal text-[#8C847C]">
                  (Use <code>## Heading</code> for sections and <code>- bullet</code> for lists)
                </span>
              </label>
              <textarea
                rows={8}
                required
                minLength={30}
                value={formState.content}
                onChange={(e) => setFormState({ ...formState, content: e.target.value })}
                placeholder={"## Why This Pattern Starts\nWrite clear paragraphs...\n\n## Three Practical Steps\n- First step\n- Second step"}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6DEC8] bg-[#FAF6F0] text-xs font-medium text-[#1E2C24] focus:outline-none focus:border-[#0B3C2D]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1E2C24] mb-1">
                Key Takeaway Box
              </label>
              <input
                type="text"
                value={formState.takeaway}
                onChange={(e) => setFormState({ ...formState, takeaway: e.target.value })}
                placeholder="One memorable takeaway sentence..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6DEC8] bg-[#FAF6F0] text-xs font-medium text-[#1E2C24] focus:outline-none focus:border-[#0B3C2D]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1E2C24] mb-1">
                Tonight&apos;s Reflection Prompt
              </label>
              <input
                type="text"
                value={formState.reflectionPrompt}
                onChange={(e) =>
                  setFormState({ ...formState, reflectionPrompt: e.target.value })
                }
                placeholder="One reflective question for the reader..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6DEC8] bg-[#FAF6F0] text-xs font-medium text-[#1E2C24] focus:outline-none focus:border-[#0B3C2D]"
              />
            </div>
          </div>

          <div className="rounded-2xl border border-[#E6DEC8] bg-[#FAF6F0]/70 p-4 space-y-3">
            <button
              type="button"
              onClick={() => setShowGujaratiFields((v) => !v)}
              className="w-full flex items-center justify-between text-left cursor-pointer"
            >
              <span className="inline-flex items-center gap-2 text-xs font-bold text-[#0B3C2D]">
                <Languages className="w-4 h-4 text-[#D98A2B]" />
                <span>Gujarati Version (ગુજરાતી — Optional for Manual Posts)</span>
              </span>
              <span className="text-[11px] font-bold text-[#5E5852]">
                {showGujaratiFields ? "Hide" : "Add / Edit ગુજરાતી"}
              </span>
            </button>

            {showGujaratiFields && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-[#E6DEC8]">
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-[#1E2C24] mb-1">
                    Gujarati Title (ગુજરાતી શીર્ષક)
                  </label>
                  <input
                    type="text"
                    maxLength={180}
                    value={formState.titleGu}
                    onChange={(e) => setFormState({ ...formState, titleGu: e.target.value })}
                    placeholder="દા.ત. ઘરમાં બોલાયેલી નાની વાત કેમ મનમાં ભારે લાગે છે?"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6DEC8] bg-white text-xs font-medium text-[#1E2C24] focus:outline-none focus:border-[#0B3C2D]"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-[#1E2C24] mb-1">
                    Gujarati Short Summary (ટૂંકો સાર)
                  </label>
                  <textarea
                    rows={2}
                    maxLength={420}
                    value={formState.excerptGu}
                    onChange={(e) => setFormState({ ...formState, excerptGu: e.target.value })}
                    placeholder="લેખનો ૧-૨ વાક્યોમાં સરળ ગુજરાતી સાર..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6DEC8] bg-white text-xs font-medium text-[#1E2C24] focus:outline-none focus:border-[#0B3C2D]"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-[#1E2C24] mb-1">
                    Gujarati Content (ગુજરાતી લેખ — use ## Heading and - bullet)
                  </label>
                  <textarea
                    rows={6}
                    value={formState.contentGu}
                    onChange={(e) => setFormState({ ...formState, contentGu: e.target.value })}
                    placeholder={"## રોજિંદા જીવનમાં આ કેમ બને છે\nસરળ શબ્દોમાં લખો...\n\n## આજની રાત્રે શું કરી શકાય\n- પહેલું પગલું"}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6DEC8] bg-white text-xs font-medium text-[#1E2C24] focus:outline-none focus:border-[#0B3C2D]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#1E2C24] mb-1">
                    Gujarati Takeaway (મુખ્ય બોધ)
                  </label>
                  <input
                    type="text"
                    value={formState.takeawayGu}
                    onChange={(e) => setFormState({ ...formState, takeawayGu: e.target.value })}
                    placeholder="એક સરળ અને યાદગાર વાત..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6DEC8] bg-white text-xs font-medium text-[#1E2C24] focus:outline-none focus:border-[#0B3C2D]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#1E2C24] mb-1">
                    Gujarati Reflection Question (આજની રાતનો વિચાર)
                  </label>
                  <input
                    type="text"
                    value={formState.reflectionPromptGu}
                    onChange={(e) =>
                      setFormState({ ...formState, reflectionPromptGu: e.target.value })
                    }
                    placeholder="વાચક પોતાની જાતને પૂછી શકે તેવો એક પ્રશ્ન..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6DEC8] bg-white text-xs font-medium text-[#1E2C24] focus:outline-none focus:border-[#0B3C2D]"
                  />
                </div>
              </div>
            )}
          </div>

          {!editingId && (
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#1E2C24] cursor-pointer">
              <input
                type="checkbox"
                checked={formState.shareToLinkedIn}
                onChange={(e) =>
                  setFormState({ ...formState, shareToLinkedIn: e.target.checked })
                }
                className="rounded border-[#E6DEC8]"
              />
              <span>Also auto-share this manual post to connected LinkedIn profile</span>
            </label>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-5 py-2.5 rounded-full border border-[#E6DEC8] text-xs font-bold text-[#5E5852] hover:bg-[#FAF6F0] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#0B3C2D] hover:bg-[#07291f] text-white text-xs font-bold shadow-md cursor-pointer disabled:opacity-50"
            >
              <Save className="w-3.5 h-3.5 text-[#D98A2B]" />
              <span>{saving ? "Saving..." : editingId ? "Save Changes" : "Publish Blog Post"}</span>
            </button>
          </div>
        </form>
      )}

      {/* Blog Posts Table / List */}
      <div className="bg-[#FFFDF9] border border-[#E6DEC8] rounded-3xl p-4 sm:p-6 shadow-xs">
        {loading && posts.length === 0 ? (
          <p className="text-center py-12 text-xs font-semibold text-[#8C847C]">
            Loading blog posts...
          </p>
        ) : filteredPosts.length === 0 ? (
          <p className="text-center py-12 text-xs font-semibold text-[#8C847C]">
            No blog posts match your filter.
          </p>
        ) : (
          <div className="divide-y divide-[#E6DEC8]">
            {filteredPosts.map((post) => (
              <div
                key={post.id}
                className="py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#EBF0E8] text-[#0B3C2D]">
                      {post.category}
                    </span>
                    <span className="text-[#8C847C]">{post.publishedDate}</span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] uppercase ${
                        post.trendSource === "manual"
                          ? "bg-indigo-100 text-indigo-700"
                          : post.trendSource === "google_news_rss"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {post.trendSource === "manual"
                        ? "Manual"
                        : post.trendSource === "google_news_rss"
                          ? "RSS Trend"
                          : "Curated Auto"}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-[#F8F4EE] border border-[#E6DEC8] text-[#0B3C2D] text-[10px]">
                      {post.gu?.title || !post.topicKey.startsWith("manual_")
                        ? "EN + ગુજરાતી"
                        : "EN Only"}
                    </span>
                  </div>

                  <h4 className="text-sm sm:text-base font-serif-display font-bold text-[#1E2C24]">
                    <Link
                      href={`/blog/${post.slug}`}
                      target="_blank"
                      className="hover:text-[#C97B5B] transition-colors inline-flex items-center gap-1.5"
                    >
                      <span>{post.title}</span>
                      <ExternalLink className="w-3.5 h-3.5 text-[#8C847C] shrink-0" />
                    </Link>
                  </h4>

                  <p className="text-xs text-[#5E5852] line-clamp-1">{post.excerpt}</p>

                  <div className="flex items-center gap-4 text-[11px] font-semibold text-[#8C847C]">
                    <span className="inline-flex items-center gap-1">
                      <Eye className="w-3.5 h-3.5 text-[#0B3C2D]" />
                      {post.views} views
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Heart className="w-3.5 h-3.5 text-[#D98A2B]" />
                      {post.likes} likes
                    </span>
                    <span className="font-mono text-[10px] truncate max-w-xs">/blog/{post.slug}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEditForm(post)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E6DEC8] bg-[#FAF6F0] hover:bg-white text-xs font-bold text-[#1E2C24] cursor-pointer transition-colors"
                  >
                    <Edit3 className="w-3.5 h-3.5 text-[#0B3C2D]" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPendingDelete(post)}
                    disabled={deletingId === post.id}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-xs font-bold text-red-700 cursor-pointer transition-colors disabled:opacity-50"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{deletingId === post.id ? "Deleting..." : "Delete"}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <AlertDialog
        open={pendingDelete !== null}
        onOpenChange={(open) => {
          if (!open) setPendingDelete(null);
        }}
      >
        <AlertDialogPopup from="top">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Blog Post?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to permanently delete &ldquo;{pendingDelete?.title}&rdquo; from
              the blog and database?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                const target = pendingDelete;
                setPendingDelete(null);
                if (target) void executeDelete(target);
              }}
            >
              Delete Post
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogPopup>
      </AlertDialog>
    </div>
  );
}
