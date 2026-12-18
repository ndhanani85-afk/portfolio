"use client";

import React, { useEffect, useRef, useState } from "react";
import { Check, Clock, Copy, RefreshCw, Sparkles } from "lucide-react";
import type { OwnerReplyTimingSuggestion, ReviewLanguage } from "@/lib/reviewGenerator";

export interface PortfolioReplyPrefill {
  reviewerName: string;
  category?: string;
  reviewSnippet?: string;
  nonce: number;
}

interface OwnerReplyPanelProps {
  prefill?: PortfolioReplyPrefill | null;
}

export default function OwnerReplyPanel({ prefill }: OwnerReplyPanelProps) {
  const [reviewerName, setReviewerName] = useState(prefill?.reviewerName || "");
  const [category, setCategory] = useState(prefill?.category || "");
  const [reviewSnippet, setReviewSnippet] = useState(prefill?.reviewSnippet || "");
  const [language, setLanguage] = useState<ReviewLanguage>("en");
  const [replyText, setReplyText] = useState("");
  const [waitSuggestion, setWaitSuggestion] = useState<OwnerReplyTimingSuggestion>({
    windowLabel: "Wait 8 to 16 hours",
    tip: "Same-day staggered replies help keep your Google Business Profile naturally active.",
  });
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [copied, setCopied] = useState(false);

  const abortRef = useRef<AbortController | null>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (prefill) {
      nameInputRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    return () => abortRef.current?.abort();
  }, [prefill]);

  const handleGenerate = async (targetLang: ReviewLanguage = language) => {
    const cleanName = reviewerName.trim();
    if (!cleanName) {
      setErrorMsg("Please enter a reviewer name (e.g. Avadh).");
      nameInputRef.current?.focus();
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setIsGenerating(true);
    setErrorMsg("");
    setCopied(false);

    try {
      const res = await fetch("/api/reviews/reply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          reviewerName: cleanName,
          category: category.trim(),
          reviewSnippet: reviewSnippet.trim(),
          language: targetLang,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        reply?: string;
        error?: string;
        waitSuggestion?: OwnerReplyTimingSuggestion;
      };

      if (!res.ok) {
        throw new Error(data.error || "Unable to generate owner reply.");
      }

      setReplyText(data.reply || "");
      if (data.waitSuggestion) {
        setWaitSuggestion(data.waitSuggestion);
      }
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === "AbortError") return;
      setErrorMsg(err instanceof Error ? err.message : "Failed to generate reply.");
    } finally {
      if (!controller.signal.aborted) {
        setIsGenerating(false);
      }
    }
  };

  const handleCopy = async () => {
    const clean = replyText.trim();
    if (!clean) return;
    try {
      await navigator.clipboard.writeText(clean);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setErrorMsg("Clipboard copy unavailable; please copy manually.");
    }
  };

  return (
    <section className="bg-[#FFFDF9] p-5 sm:p-6 rounded-2xl border border-[#E6DEC8] shadow-2xs space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-[#E6DEC8] pb-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-[#0B3C2D] bg-[#EBF0E8] px-2.5 py-1 rounded-full mb-1.5">
            <Sparkles className="w-3 h-3" />
            Owner Reply Generator
          </span>
          <h3 className="text-lg font-serif-display font-bold text-[#1E2C24]">
            Personalized Review Owner Reply
          </h3>
          <p className="text-xs text-[#5E5852]">
            Generate varied replies addressed to reviewers by name (e.g. &ldquo;Thank you Avadh...&rdquo;) in English, Gujarati, or Hindi.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="portfolio-reply-name"
                className="block text-[11px] font-bold uppercase tracking-wider text-[#5E5852] mb-1"
              >
                Reviewer Name *
              </label>
              <input
                ref={nameInputRef}
                id="portfolio-reply-name"
                type="text"
                maxLength={60}
                value={reviewerName}
                onChange={(e) => {
                  setReviewerName(e.target.value);
                  if (errorMsg) setErrorMsg("");
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    void handleGenerate();
                  }
                }}
                placeholder="e.g. Avadh"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6DEC8] bg-[#FAF6F0] focus:outline-none focus:border-[#0B3C2D] focus:bg-white text-xs font-semibold text-[#1E2C24] min-h-[42px]"
              />
            </div>

            <div>
              <label
                htmlFor="portfolio-reply-category"
                className="block text-[11px] font-bold uppercase tracking-wider text-[#5E5852] mb-1"
              >
                Counseling Focus (Optional)
              </label>
              <input
                id="portfolio-reply-category"
                type="text"
                maxLength={80}
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="e.g. Parenting Coaching"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6DEC8] bg-[#FAF6F0] focus:outline-none focus:border-[#0B3C2D] focus:bg-white text-xs font-semibold text-[#1E2C24] min-h-[42px]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="portfolio-reply-snippet"
              className="block text-[11px] font-bold uppercase tracking-wider text-[#5E5852] mb-1"
            >
              Client Review Snippet (Optional)
            </label>
            <textarea
              id="portfolio-reply-snippet"
              rows={2}
              maxLength={400}
              value={reviewSnippet}
              onChange={(e) => setReviewSnippet(e.target.value)}
              placeholder="Paste a highlight from the review to personalize the response..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6DEC8] bg-[#FAF6F0] focus:outline-none focus:border-[#0B3C2D] focus:bg-white text-xs font-semibold text-[#1E2C24] resize-none"
            />
          </div>

          <div>
            <span className="block text-[11px] font-bold uppercase tracking-wider text-[#5E5852] mb-1.5">
              Reply Language
            </span>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: "en", label: "🇬🇧 English" },
                  { id: "gu", label: "🇮🇳 ગુજરાતી" },
                  { id: "hi", label: "🇮🇳 हिन्दी" },
                ] as const
              ).map((opt) => {
                const active = language === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setLanguage(opt.id);
                      if (reviewerName.trim()) {
                        void handleGenerate(opt.id);
                      }
                    }}
                    className={`px-3 py-2 rounded-xl border text-xs font-bold transition-all cursor-pointer min-h-[40px] ${
                      active
                        ? "bg-[#0B3C2D] border-[#0B3C2D] text-white shadow-xs"
                        : "bg-[#FAF6F0] border-[#E6DEC8] text-[#1E2C24] hover:bg-white"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {errorMsg && (
            <p className="text-xs font-bold text-red-700 bg-red-50 border border-red-200 px-3 py-2 rounded-xl">
              {errorMsg}
            </p>
          )}

          <button
            type="button"
            disabled={isGenerating}
            onClick={() => void handleGenerate()}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0B3C2D] hover:bg-[#134E3C] text-white text-xs font-bold transition-colors cursor-pointer disabled:opacity-60 min-h-[42px]"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isGenerating ? "animate-spin" : ""}`} />
            <span>
              {isGenerating
                ? "Generating Reply..."
                : replyText
                  ? "Regenerate Variation"
                  : "Generate Owner Reply"}
            </span>
          </button>
        </div>

        <div className="lg:col-span-6 flex flex-col justify-between space-y-3.5">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#5E5852]">
                Generated Reply (Editable)
              </span>
              <button
                type="button"
                disabled={!replyText.trim()}
                onClick={handleCopy}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#FAF6F0] hover:bg-[#EBF0E8] border border-[#E6DEC8] text-[#1E2C24] text-xs font-bold transition-colors disabled:opacity-50 cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-[#10B981]" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? "Copied" : "Copy Reply"}</span>
              </button>
            </div>

            <textarea
              rows={5}
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder="Enter a name like Avadh and click Generate Owner Reply..."
              className="w-full rounded-xl border border-[#E6DEC8] bg-[#FAF6F0] focus:bg-white focus:border-[#0B3C2D] p-3.5 text-xs font-medium text-[#1E2C24] leading-relaxed focus:outline-none resize-none"
            />
          </div>

          <div className="p-3.5 rounded-xl bg-amber-50/90 border border-amber-200 text-amber-900 space-y-1">
            <p className="text-[11px] font-extrabold uppercase tracking-wider flex items-center gap-1.5 text-amber-800">
              <Clock className="w-3.5 h-3.5" />
              <span>Recommended Random Reply Window: {waitSuggestion.windowLabel}</span>
            </p>
            <p className="text-[11px] text-amber-800/90 leading-relaxed">
              {waitSuggestion.tip}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
