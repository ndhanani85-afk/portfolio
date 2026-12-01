"use client";

import React, { useEffect, useState } from "react";
import { Eye, Heart, Radio } from "lucide-react";

interface LiveReaderBarProps {
  slug: string;
  initialViews: number;
  initialLikes: number;
}

function getOrCreateTabReaderId(): string {
  try {
    const key = "nd_blog_reader_tab_id";
    const existing = sessionStorage.getItem(key);
    if (existing) return existing;
    const generated =
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : `r_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
    sessionStorage.setItem(key, generated);
    return generated;
  } catch {
    return `r_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
  }
}

export default function LiveReaderBar({
  slug,
  initialViews,
  initialLikes,
}: LiveReaderBarProps) {
  const [activeReaders, setActiveReaders] = useState<number>(1);
  const [views, setViews] = useState<number>(initialViews);
  const [likes, setLikes] = useState<number>(initialLikes);

  useEffect(() => {
    let active = true;
    const readerId = getOrCreateTabReaderId();

    const ping = async (recordView: boolean) => {
      try {
        const res = await fetch(`/api/blog/${encodeURIComponent(slug)}/presence`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ readerId, recordView }),
          cache: "no-store",
        });
        if (!res.ok || !active) return;
        const data = await res.json();
        if (!data?.success || !active) return;
        if (typeof data.activeReaders === "number") setActiveReaders(data.activeReaders);
        if (typeof data.views === "number") setViews(data.views);
        if (typeof data.likes === "number") setLikes(data.likes);
      } catch {
        // ignore transient network errors
      }
    };

    // Initial mount records view (session-deduplicated server-side) and registers live presence
    ping(true);

    const interval = setInterval(() => {
      if (document.visibilityState === "visible") {
        ping(false);
      }
    }, 15_000);

    const handleLeave = () => {
      try {
        fetch(`/api/blog/${encodeURIComponent(slug)}/presence`, {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ readerId }),
          keepalive: true,
        });
      } catch {
        // ignore cleanup errors
      }
    };

    window.addEventListener("pagehide", handleLeave);

    return () => {
      active = false;
      clearInterval(interval);
      window.removeEventListener("pagehide", handleLeave);
      handleLeave();
    };
  }, [slug]);

  return (
    <div
      className="inline-flex flex-wrap items-center gap-3 px-4 py-2 rounded-full bg-white border border-[#0B3C2D]/15 shadow-xs text-xs font-semibold text-[#0B3C2D]"
      aria-live="polite"
    >
      <span className="inline-flex items-center text-emerald-700">
        <Radio className="w-3.5 h-3.5 mr-1.5 animate-pulse" aria-hidden="true" />
        {activeReaders} reading now
      </span>
      <span className="text-[#0B3C2D]/25" aria-hidden="true">
        •
      </span>
      <span className="inline-flex items-center" title="Total views">
        <Eye className="w-3.5 h-3.5 mr-1.5 text-[#0B3C2D]" aria-hidden="true" />
        {views} {views === 1 ? "view" : "views"}
      </span>
      <span className="text-[#0B3C2D]/25" aria-hidden="true">
        •
      </span>
      <span className="inline-flex items-center" title="Likes">
        <Heart className="w-3.5 h-3.5 mr-1.5 text-[#D98A2B]" aria-hidden="true" />
        {likes}
      </span>
    </div>
  );
}
