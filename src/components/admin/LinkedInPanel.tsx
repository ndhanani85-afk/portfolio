"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Link2,
  RefreshCw,
  Send,
  Share2,
  Sparkles,
  Unlink,
  ChevronDown,
} from "lucide-react";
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
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
} from "@/components/animate-ui/components/radix/dropdown-menu";

interface LinkedInConnection {
  status: "connected" | "reauth_required" | "disconnected" | string;
  memberName?: string | null;
  memberUrn?: string | null;
  memberPicture?: string | null;
  scopes?: string | null;
  expiresAt?: string | null;
  hasRefreshToken?: boolean;
  lastPublishedAt?: string | null;
  lastError?: string | null;
}

interface ShareRecord {
  id: number;
  blog_id: string;
  status: string;
  external_post_id?: string | null;
  post_url?: string | null;
  published_at?: string | null;
  error_message?: string | null;
  updated_at: string;
  blog_posts?: {
    title?: string | null;
    slug?: string | null;
    published_date?: string | null;
    category?: string | null;
  } | null;
}

interface PublishedBlogOption {
  id: string;
  slug: string;
  title: string;
  category?: string | null;
  published_date: string;
}

interface LinkedInStatusResponse {
  configured: boolean;
  migrationPending?: boolean;
  missingEnv: string[];
  redirectUri: string;
  siteUrl?: string;
  connection: LinkedInConnection;
  recentShares: ShareRecord[];
  publishedBlogs: PublishedBlogOption[];
}

export default function LinkedInPanel() {
  const [loading, setLoading] = useState(true);
  const [connecting, setConnecting] = useState(false);
  const [disconnecting, setDisconnecting] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [syncingDaily, setSyncingDaily] = useState(false);
  const [selectedBlogId, setSelectedBlogId] = useState("");
  const [confirmAction, setConfirmAction] = useState<"disconnect" | "publish" | null>(null);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(
    () => {
      if (typeof window === "undefined") return null;
      const params = new URLSearchParams(window.location.search);
      const liConnected = params.get("li_connected") === "1";
      const liName = params.get("li_name") || "";
      const liError = params.get("li_error") || "";
      if (liConnected) {
        return {
          type: "success",
          message: `Connected LinkedIn profile successfully${liName ? ` (${liName})` : ""}. Daily auto-published blogs will now post to your LinkedIn feed.`,
        };
      }
      if (liError) {
        return { type: "error", message: liError };
      }
      return null;
    }
  );
  const [summary, setSummary] = useState<LinkedInStatusResponse>({
    configured: false,
    migrationPending: false,
    missingEnv: [],
    redirectUri: "https://www.nikunjdhanani.com/api/linkedin/callback",
    connection: { status: "disconnected" },
    recentShares: [],
    publishedBlogs: [],
  });

  const fetchStatusData = useCallback(async () => {
    const res = await fetch("/api/linkedin/status", {
      credentials: "include",
      cache: "no-store",
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || "Unable to load LinkedIn status.");
    }
    return data as LinkedInStatusResponse;
  }, []);

  const loadStatus = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchStatusData();
      setSummary(data);
      if (data.publishedBlogs?.length > 0) {
        setSelectedBlogId((prev) => prev || data.publishedBlogs[0].id);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Unable to load LinkedIn status.";
      setFeedback({ type: "error", message: msg });
    } finally {
      setLoading(false);
    }
  }, [fetchStatusData]);

  useEffect(() => {
    let cancelled = false;
    fetchStatusData()
      .then((data) => {
        if (cancelled) return;
        setSummary(data);
        if (data.publishedBlogs?.length > 0) {
          setSelectedBlogId((prev) => prev || data.publishedBlogs[0].id);
        }
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        const msg = err instanceof Error ? err.message : "Unable to load LinkedIn status.";
        setFeedback({ type: "error", message: msg });
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [fetchStatusData]);

  const handleConnect = async () => {
    setConnecting(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/linkedin/connect", {
        method: "POST",
        credentials: "include",
      });
      const data = await res.json();
      if (!res.ok || !data.authUrl) {
        throw new Error(data.error || "Unable to initiate LinkedIn authorization.");
      }
      window.location.href = data.authUrl;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Unable to connect LinkedIn.";
      setFeedback({ type: "error", message: msg });
      setConnecting(false);
    }
  };

  const executeDisconnect = async () => {
    setDisconnecting(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/linkedin/disconnect", {
        method: "POST",
        credentials: "include",
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to disconnect LinkedIn.");
      }
      setFeedback({ type: "success", message: "LinkedIn account disconnected." });
      await loadStatus();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to disconnect LinkedIn.";
      setFeedback({ type: "error", message: msg });
    } finally {
      setDisconnecting(false);
    }
  };

  const executeManualPublish = async () => {
    if (!selectedBlogId) return;
    setPublishing(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/linkedin/publish", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ blogId: selectedBlogId }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to publish blog to LinkedIn.");
      }
      if (data.skipped) {
        setFeedback({
          type: "success",
          message: `Already published previously (duplicate blocked): ${data.externalPostId || "ok"}`,
        });
      } else {
        setFeedback({
          type: "success",
          message: `Published live to LinkedIn!${data.externalPostId ? ` Post ID: ${data.externalPostId}` : ""}`,
        });
      }
      await loadStatus();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to publish blog to LinkedIn.";
      setFeedback({ type: "error", message: msg });
      await loadStatus();
    } finally {
      setPublishing(false);
    }
  };

  const handleDisconnect = () => setConfirmAction("disconnect");
  const handleManualPublish = () => {
    if (!selectedBlogId) return;
    setConfirmAction("publish");
  };

  const handleSyncDailyBlog = async () => {
    setSyncingDaily(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/blog/cron", {
        method: "POST",
        credentials: "include",
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to run daily blog sync.");
      }
      setFeedback({
        type: "success",
        message: data.todayPost?.title
          ? `Daily blog synced for ${data.todayDate}: "${data.todayPost.title}"`
          : `Daily blog synced for ${data.todayDate}.`,
      });
      await loadStatus();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to run daily blog sync.";
      setFeedback({ type: "error", message: msg });
    } finally {
      setSyncingDaily(false);
    }
  };

  const conn = summary.connection || { status: "disconnected" };
  const isConnected = conn.status === "connected";
  const isReauthRequired = conn.status === "reauth_required";

  return (
    <div className="w-full space-y-6 min-w-0">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-[#FFFDF9] p-5 sm:p-6 rounded-2xl border border-[#E6DEC8] shadow-xs min-w-0">
        <div className="min-w-0">
          <h2 className="text-lg sm:text-xl font-serif-display font-bold text-[#1E2C24] flex items-center gap-2">
            <Share2 className="w-5 h-5 text-[#C97B5B] shrink-0" />
            <span className="truncate">Personal LinkedIn Auto-Publishing</span>
          </h2>
          <p className="text-xs text-[#5E5852] mt-1">
            Automatically shares each daily published blog insight to your LinkedIn feed.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Link
            href="/blog"
            target="_blank"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E6DEC8] bg-[#FAF6F0] hover:bg-[#EBF0E8] text-xs font-bold text-[#1E2C24] transition-colors"
          >
            <span>View Blog</span>
            <ExternalLink className="w-3.5 h-3.5 text-[#8C847C]" />
          </Link>

          <button
            type="button"
            onClick={handleSyncDailyBlog}
            disabled={syncingDaily}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E6DEC8] bg-[#FAF6F0] hover:bg-[#EBF0E8] text-xs font-bold text-[#1E2C24] cursor-pointer disabled:opacity-50 transition-colors"
          >
            <Sparkles className={`w-3.5 h-3.5 text-[#D98A2B] ${syncingDaily ? "animate-pulse" : ""}`} />
            <span>{syncingDaily ? "Syncing..." : "Sync Today's Blog"}</span>
          </button>

          <button
            type="button"
            onClick={() => void loadStatus()}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E6DEC8] bg-[#FFFDF9] hover:bg-[#FAF6F0] text-xs font-bold text-[#1E2C24] cursor-pointer disabled:opacity-50 transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-[#6B7F62] ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {feedback && (
        <div
          className={`p-4 rounded-2xl border text-xs font-semibold flex items-start gap-2.5 ${
            feedback.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-red-50 border-red-200 text-red-800"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          ) : (
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      {!loading && summary.migrationPending && (
        <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl text-amber-900 text-xs space-y-1">
          <p className="font-bold">Supabase Migration Pending</p>
          <p>
            Run <code className="px-1.5 py-0.5 bg-amber-100 rounded font-mono">supabase_linkedin_migration.sql</code> in the Supabase SQL Editor to create <code className="font-mono">linkedin_connections</code> and <code className="font-mono">blog_social_shares</code>.
          </p>
        </div>
      )}

      {!loading && !summary.configured && (
        <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl text-amber-900 text-xs space-y-1.5">
          <p className="font-bold">Server Environment Variables Pending</p>
          <p>
            Configure these secrets in <code className="font-mono">.env</code> / Cloudflare Workers before connecting:
            <code className="ml-1.5 px-1.5 py-0.5 bg-amber-100 rounded font-mono">
              {summary.missingEnv.join(", ")}
            </code>
          </p>
          <p className="text-[11px] text-amber-800">
            Authorized OAuth Redirect URI: <code className="font-mono">{summary.redirectUri}</code>
          </p>
        </div>
      )}

      {isReauthRequired && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-2xl text-red-800 text-xs space-y-1">
          <p className="font-bold">LinkedIn Reauthorization Required</p>
          <p>
            Your 60-day LinkedIn access token has expired or was revoked. Automated sharing is paused until you reconnect below.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start min-w-0">
        {/* Connection Status Card */}
        <section className="xl:col-span-5 min-w-0 w-full bg-[#FFFDF9] border border-[#E6DEC8] rounded-2xl p-4 sm:p-6 shadow-xs space-y-5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-serif-display font-bold text-[#1E2C24]">
              Connection Status
            </h3>
            <span
              className={`px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wide shrink-0 ${
                isConnected
                  ? "bg-emerald-100 text-emerald-700"
                  : isReauthRequired
                    ? "bg-red-100 text-red-700"
                    : "bg-[#FAF6F0] text-[#5E5852] border border-[#E6DEC8]"
              }`}
            >
              {isConnected ? "Connected" : isReauthRequired ? "Reauth Required" : "Disconnected"}
            </span>
          </div>

          {conn.memberName ? (
            <div className="flex items-center gap-3.5 p-3.5 rounded-xl bg-[#FAF6F0] border border-[#E6DEC8]">
              {conn.memberPicture ? (
                <img
                  src={conn.memberPicture}
                  alt={conn.memberName}
                  className="w-12 h-12 rounded-full object-cover border border-[#E6DEC8] shrink-0"
                />
              ) : (
                <div className="w-12 h-12 rounded-full bg-[#EBF0E8] text-[#1E2C24] flex items-center justify-center font-bold text-base shrink-0">
                  {String(conn.memberName).slice(0, 1).toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <p className="text-sm font-bold text-[#1E2C24] truncate">{conn.memberName}</p>
                <p className="text-[11px] text-[#5E5852] font-mono truncate">{conn.memberUrn}</p>
                <p className="text-[11px] text-[#8C847C] mt-0.5 truncate">
                  Scopes: {conn.scopes || "openid profile w_member_social"}
                </p>
              </div>
            </div>
          ) : (
            <p className="text-xs text-[#5E5852] leading-relaxed">
              No personal LinkedIn profile is currently linked. Click Connect below to authorize with LinkedIn OAuth 2.0.
            </p>
          )}

          <dl className="grid grid-cols-1 gap-2.5 text-xs border-t border-[#E6DEC8] pt-4">
            <div className="flex justify-between gap-4">
              <dt className="text-[#5E5852]">Token Expires</dt>
              <dd className="font-semibold text-[#1E2C24] text-right">
                {conn.expiresAt ? new Date(conn.expiresAt).toLocaleString("en-IN") : "—"}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-[#5E5852]">Refresh Token</dt>
              <dd className="font-semibold text-[#1E2C24] text-right">
                {conn.hasRefreshToken ? "Active (Programmatic)" : "Not Issued (60-Day Reauth)"}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-[#5E5852]">Last Successful Post</dt>
              <dd className="font-semibold text-[#1E2C24] text-right">
                {conn.lastPublishedAt ? new Date(conn.lastPublishedAt).toLocaleString("en-IN") : "Never"}
              </dd>
            </div>
            {conn.lastError && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-[11px] break-words">
                <strong>Last Error:</strong> {conn.lastError}
              </div>
            )}
          </dl>

          <div className="flex flex-wrap gap-2.5 pt-1">
            <button
              type="button"
              onClick={handleConnect}
              disabled={connecting || !summary.configured || summary.migrationPending}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#1E2C24] hover:bg-[#142019] disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-bold cursor-pointer transition-colors"
            >
              <Link2 className="w-3.5 h-3.5" />
              <span>
                {connecting
                  ? "Redirecting..."
                  : isConnected
                    ? "Reconnect LinkedIn"
                    : isReauthRequired
                      ? "Reauthorize LinkedIn"
                      : "Connect LinkedIn"}
              </span>
            </button>

            {(isConnected || isReauthRequired) && (
              <button
                type="button"
                onClick={handleDisconnect}
                disabled={disconnecting}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-bold cursor-pointer disabled:opacity-50 transition-colors"
              >
                <Unlink className="w-3.5 h-3.5" />
                <span>{disconnecting ? "Disconnecting..." : "Disconnect"}</span>
              </button>
            )}
          </div>
        </section>

        {/* Manual Publish & Share History */}
        <section className="xl:col-span-7 min-w-0 w-full space-y-6">
          <div className="bg-[#FFFDF9] border border-[#E6DEC8] rounded-2xl p-4 sm:p-6 shadow-xs space-y-4 min-w-0">
            <div>
              <h3 className="text-base font-serif-display font-bold text-[#1E2C24]">
                Manual Test Publish
              </h3>
              <p className="text-xs text-[#5E5852] mt-0.5">
                Share any published blog post to LinkedIn immediately. Duplicate shares for the same blog are automatically prevented.
              </p>
            </div>

            <div className="flex flex-col md:flex-row md:items-center gap-3 min-w-0">
              <AnimateUIProvider checkAnimation="draw">
                <DropdownMenu className="w-full md:flex-1 min-w-0">
                  <DropdownMenuTrigger asChild>
                    <button
                      type="button"
                      disabled={summary.publishedBlogs.length === 0}
                      className="w-full min-w-0 px-3.5 py-2.5 rounded-xl border border-[#E6DEC8] bg-[#FAF6F0] hover:bg-white text-xs font-semibold text-[#1E2C24] flex items-center justify-between gap-2 transition-colors cursor-pointer disabled:opacity-50"
                    >
                      <span className="truncate">
                        {(() => {
                          const activeBlog = summary.publishedBlogs.find((b) => b.id === selectedBlogId);
                          return activeBlog
                            ? `[${activeBlog.published_date}] ${activeBlog.title}`
                            : "No published blog posts found";
                        })()}
                      </span>
                      <ChevronDown className="w-4 h-4 text-[#8C847C] shrink-0" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start" className="w-full min-w-[280px] max-w-full">
                    <DropdownMenuLabel>Select Published Blog</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuRadioGroup
                      value={selectedBlogId}
                      onValueChange={setSelectedBlogId}
                    >
                      {summary.publishedBlogs.map((b) => (
                        <DropdownMenuRadioItem key={b.id} value={b.id}>
                          <span className="truncate">
                            [{b.published_date}] {b.title}
                          </span>
                        </DropdownMenuRadioItem>
                      ))}
                    </DropdownMenuRadioGroup>
                  </DropdownMenuContent>
                </DropdownMenu>
              </AnimateUIProvider>

              <button
                type="button"
                onClick={handleManualPublish}
                disabled={!isConnected || !selectedBlogId || publishing}
                className="w-full md:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#C97B5B] hover:bg-[#BD5C3D] disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-bold cursor-pointer transition-colors shrink-0 whitespace-nowrap"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{publishing ? "Publishing..." : "Publish to LinkedIn"}</span>
              </button>
            </div>
          </div>

          <div className="bg-[#FFFDF9] border border-[#E6DEC8] rounded-2xl p-4 sm:p-6 shadow-xs space-y-4 min-w-0">
            <h3 className="text-base font-serif-display font-bold text-[#1E2C24]">
              Recent LinkedIn Share Log
            </h3>
            {summary.recentShares.length === 0 ? (
              <p className="text-xs text-[#5E5852]">No LinkedIn shares recorded yet.</p>
            ) : (
              <div className="w-full overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#E6DEC8] text-[10px] uppercase tracking-wider text-[#8C847C]">
                      <th className="py-2.5 pr-4">Blog Post</th>
                      <th className="py-2.5 pr-4">Status</th>
                      <th className="py-2.5 pr-4">Post ID / Error</th>
                      <th className="py-2.5">Updated</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E6DEC8]/60">
                    {summary.recentShares.map((s) => (
                      <tr key={s.id}>
                        <td className="py-3 pr-4 font-semibold text-[#1E2C24] max-w-xs truncate">
                          {s.post_url ? (
                            <a
                              href={s.post_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 hover:text-[#C97B5B]"
                            >
                              <span className="truncate">{s.blog_posts?.title || s.blog_id}</span>
                              <ExternalLink className="w-3 h-3 shrink-0" />
                            </a>
                          ) : (
                            s.blog_posts?.title || s.blog_id
                          )}
                        </td>
                        <td className="py-3 pr-4">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                              s.status === "published"
                                ? "bg-emerald-100 text-emerald-700"
                                : s.status === "failed" || s.status === "reauth_required"
                                  ? "bg-red-100 text-red-700"
                                  : "bg-amber-100 text-amber-700"
                            }`}
                          >
                            {s.status}
                          </span>
                        </td>
                        <td className="py-3 pr-4 text-[11px] text-[#5E5852] max-w-xs truncate">
                          {s.external_post_id || s.error_message || "—"}
                        </td>
                        <td className="py-3 text-[11px] text-[#8C847C] whitespace-nowrap">
                          {new Date(s.published_at || s.updated_at).toLocaleString("en-IN")}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      </div>

      <AlertDialog
        open={confirmAction !== null}
        onOpenChange={(open) => {
          if (!open) setConfirmAction(null);
        }}
      >
        <AlertDialogPopup from="top">
          <AlertDialogHeader>
            <AlertDialogTitle>
              {confirmAction === "disconnect"
                ? "Disconnect LinkedIn Profile?"
                : "Publish Blog to LinkedIn?"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {confirmAction === "disconnect"
                ? "Disconnect your personal LinkedIn profile from automatic daily blog sharing?"
                : "Publish the selected blog post live to your connected personal LinkedIn profile?"}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                const action = confirmAction;
                setConfirmAction(null);
                if (action === "disconnect") void executeDisconnect();
                if (action === "publish") void executeManualPublish();
              }}
            >
              {confirmAction === "disconnect" ? "Disconnect" : "Publish Now"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogPopup>
      </AlertDialog>
    </div>
  );
}
