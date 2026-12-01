"use client";

import React, { useState } from "react";
import { Heart, Share2, Check, MessageCircle } from "lucide-react";

interface BlogInteractionsProps {
  slug: string;
  title: string;
  initialLikes: number;
  initialLiked: boolean;
}

export default function BlogInteractions({
  slug,
  title,
  initialLikes,
  initialLiked,
}: BlogInteractionsProps) {
  const [likes, setLikes] = useState(initialLikes);
  const [liked, setLiked] = useState(initialLiked);
  const [pending, setPending] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleToggleLike = async () => {
    if (pending) return;
    setPending(true);
    // Optimistic toggle
    const prevLiked = liked;
    const prevLikes = likes;
    setLiked(!prevLiked);
    setLikes(Math.max(0, prevLikes + (prevLiked ? -1 : 1)));

    try {
      const res = await fetch(`/api/blog/${encodeURIComponent(slug)}/like`, {
        method: "POST",
      });
      if (!res.ok) throw new Error("Failed");
      const data = await res.json();
      if (data?.success) {
        setLikes(Number(data.likes));
        setLiked(Boolean(data.liked));
      }
    } catch {
      // Roll back on failure
      setLiked(prevLiked);
      setLikes(prevLikes);
    } finally {
      setPending(false);
    }
  };

  const shareUrl = `https://www.nikunjdhanani.com/blog/${slug}`;
  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(`${title} — ${shareUrl}`)}`;
  const linkedInHref = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
    shareUrl
  )}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="pt-6 border-t border-[#0B3C2D]/10 flex flex-wrap items-center justify-between gap-4">
      <button
        type="button"
        onClick={handleToggleLike}
        disabled={pending}
        aria-pressed={liked}
        className={`inline-flex items-center min-h-[44px] px-5 py-2.5 rounded-full text-sm font-semibold border transition-all cursor-pointer ${
          liked
            ? "bg-[#D98A2B] border-[#D98A2B] text-[#13221C] shadow-sm"
            : "bg-white border-[#0B3C2D]/20 text-[#0B3C2D] hover:bg-[#F8F4EE]"
        }`}
      >
        <Heart className={`w-4 h-4 mr-2 ${liked ? "fill-current" : ""}`} />
        <span>{liked ? "Helpful" : "Mark Helpful"}</span>
        <span className="ml-2 px-2 py-0.5 rounded-full bg-black/10 text-xs font-bold">
          {likes}
        </span>
      </button>

      <div className="flex flex-wrap items-center gap-2.5">
        <span className="text-xs font-semibold text-ink-muted mr-1">Share:</span>
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center min-h-[44px] px-4 py-2 rounded-full bg-[#e4eee9] hover:bg-[#0B3C2D] text-[#0B3C2D] hover:text-white text-xs font-semibold transition-colors"
        >
          <MessageCircle className="w-3.5 h-3.5 mr-1.5" />
          WhatsApp
        </a>
        <a
          href={linkedInHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center min-h-[44px] px-4 py-2 rounded-full bg-white border border-[#0B3C2D]/15 hover:bg-[#F8F4EE] text-[#0B3C2D] text-xs font-semibold transition-colors"
        >
          LinkedIn
        </a>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center min-h-[44px] px-4 py-2 rounded-full bg-white border border-[#0B3C2D]/15 hover:bg-[#F8F4EE] text-[#0B3C2D] text-xs font-semibold transition-colors cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 mr-1.5 text-emerald-700" />
              Copied
            </>
          ) : (
            <>
              <Share2 className="w-3.5 h-3.5 mr-1.5" />
              Copy Link
            </>
          )}
        </button>
      </div>
    </div>
  );
}
