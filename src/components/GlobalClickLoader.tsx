"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";

const CLICKABLE_SELECTOR =
  'a, button, [role="button"], input[type="submit"], input[type="button"], summary, [data-clickable], [onclick]';

const IGNORED_BACKGROUND_URL =
  /(\/api\/blog\/stats|\/presence|\/keepalive|posthog|googletagmanager|google-analytics|gtag\/js|clarity\.ms|ingest)/i;

function isNavigableAnchor(anchor: HTMLAnchorElement, event: MouseEvent): boolean {
  const href = anchor.getAttribute("href");
  if (!href) return false;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return false;
  if (anchor.target && anchor.target !== "_self") return false;
  if (anchor.hasAttribute("download")) return false;
  if (
    href.startsWith("#") ||
    href.startsWith("javascript:") ||
    href.startsWith("mailto:") ||
    href.startsWith("tel:")
  ) {
    return false;
  }

  try {
    const url = new URL(anchor.href, window.location.href);
    if (url.origin !== window.location.origin) return false;
    if (
      url.pathname === window.location.pathname &&
      url.search === window.location.search
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export default function GlobalClickLoader() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [visible, setVisible] = useState(false);
  const [showBadge, setShowBadge] = useState(false);
  const [badgeLabel, setBadgeLabel] = useState("Loading...");
  const [progress, setProgress] = useState(0);

  const modeRef = useRef<"idle" | "pulse" | "nav" | "fetch">("idle");
  const lastClickAtRef = useRef(0);
  const activeFetchCountRef = useRef(0);
  const progressTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const safetyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const initialRouteRef = useRef(true);

  const clearAllTimers = useCallback(() => {
    if (progressTimerRef.current) {
      clearInterval(progressTimerRef.current);
      progressTimerRef.current = null;
    }
    if (hideTimerRef.current) {
      clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
    if (safetyTimerRef.current) {
      clearTimeout(safetyTimerRef.current);
      safetyTimerRef.current = null;
    }
  }, []);

  const finishLoader = useCallback(() => {
    clearAllTimers();
    if (modeRef.current === "idle") return;
    modeRef.current = "idle";
    setProgress(100);
    hideTimerRef.current = setTimeout(() => {
      setVisible(false);
      setShowBadge(false);
      setProgress(0);
    }, 240);
  }, [clearAllTimers]);

  const startActiveLoader = useCallback(
    (mode: "nav" | "fetch", label: string) => {
      clearAllTimers();
      modeRef.current = mode;
      setVisible(true);
      setShowBadge(true);
      setBadgeLabel(label);
      setProgress((prev) => (prev > 22 && prev < 90 ? prev : 28));

      progressTimerRef.current = setInterval(() => {
        setProgress((prev) => {
          if (prev < 65) return prev + 10;
          if (prev < 86) return prev + 3.5;
          if (prev < 94) return prev + 0.6;
          return prev;
        });
      }, 140);

      safetyTimerRef.current = setTimeout(() => {
        activeFetchCountRef.current = 0;
        finishLoader();
      }, 8000);
    },
    [clearAllTimers, finishLoader]
  );

  const pulseFeedback = useCallback(() => {
    if (modeRef.current === "nav" || modeRef.current === "fetch") return;
    clearAllTimers();
    modeRef.current = "pulse";
    setVisible(true);
    setShowBadge(false);
    setProgress(42);

    hideTimerRef.current = setTimeout(() => {
      if (modeRef.current !== "pulse") return;
      setProgress(100);
      hideTimerRef.current = setTimeout(() => {
        if (modeRef.current === "pulse") {
          modeRef.current = "idle";
          setVisible(false);
          setProgress(0);
        }
      }, 200);
    }, 110);
  }, [clearAllTimers]);

  // Complete route loader whenever Next.js commits a navigation
  useEffect(() => {
    if (initialRouteRef.current) {
      initialRouteRef.current = false;
      return;
    }
    const timer = setTimeout(() => {
      if (modeRef.current === "nav" || activeFetchCountRef.current === 0) {
        finishLoader();
      }
    }, 0);
    return () => clearTimeout(timer);
  }, [pathname, searchParams, finishLoader]);

  useEffect(() => {
    const applyTapFeedback = (el: HTMLElement) => {
      el.setAttribute("data-tap-active", "true");
      window.setTimeout(() => {
        if (el.isConnected) {
          el.removeAttribute("data-tap-active");
        }
      }, 280);
    };

    const handleClick = (e: MouseEvent) => {
      const rawTarget = e.target;
      if (!(rawTarget instanceof Element)) return;

      const clickable = rawTarget.closest(CLICKABLE_SELECTOR) as HTMLElement | null;
      if (!clickable) return;
      if (
        (clickable as HTMLButtonElement).disabled ||
        clickable.getAttribute("aria-disabled") === "true"
      ) {
        return;
      }

      lastClickAtRef.current = Date.now();
      applyTapFeedback(clickable);

      const anchor =
        clickable.tagName === "A"
          ? (clickable as HTMLAnchorElement)
          : (rawTarget.closest("a") as HTMLAnchorElement | null);

      if (anchor && isNavigableAnchor(anchor, e)) {
        startActiveLoader("nav", "Loading...");
      } else {
        pulseFeedback();
      }
    };

    const handleSubmit = () => {
      lastClickAtRef.current = Date.now();
      if (modeRef.current !== "nav") {
        startActiveLoader("fetch", "Processing...");
      }
    };

    // Detect programmatic router.push(...) navigations triggered by buttons
    const originalPushState = window.history.pushState.bind(window.history);
    window.history.pushState = function patchedPushState(
      data: unknown,
      unused: string,
      url?: string | URL | null
    ) {
      if (url && Date.now() - lastClickAtRef.current < 2500) {
        try {
          const targetUrl = new URL(String(url), window.location.href);
          if (
            targetUrl.origin === window.location.origin &&
            (targetUrl.pathname !== window.location.pathname ||
              targetUrl.search !== window.location.search)
          ) {
            startActiveLoader("nav", "Loading...");
          }
        } catch {
          // ignore malformed URL
        }
      }
      return originalPushState(data, unused, url);
    };

    // Detect user-triggered API calls (button submits / saves / quiz / booking)
    const originalFetch = window.fetch.bind(window);
    window.fetch = async function patchedFetch(
      input: RequestInfo | URL,
      init?: RequestInit
    ): Promise<Response> {
      const urlStr =
        typeof input === "string"
          ? input
          : input instanceof URL
            ? input.href
            : input.url;

      const isUserInitiated =
        Date.now() - lastClickAtRef.current < 1500 &&
        !IGNORED_BACKGROUND_URL.test(urlStr);

      if (!isUserInitiated) {
        return originalFetch(input, init);
      }

      activeFetchCountRef.current += 1;
      if (modeRef.current !== "nav") {
        startActiveLoader("fetch", "Loading...");
      }

      try {
        return await originalFetch(input, init);
      } finally {
        activeFetchCountRef.current = Math.max(0, activeFetchCountRef.current - 1);
        if (activeFetchCountRef.current === 0 && modeRef.current === "fetch") {
          finishLoader();
        }
      }
    };

    const handleCustomStart = () => startActiveLoader("nav", "Loading...");
    const handleCustomStop = () => finishLoader();
    const handlePageHide = () => finishLoader();

    document.addEventListener("click", handleClick, { capture: true });
    document.addEventListener("submit", handleSubmit, { capture: true });
    window.addEventListener("nd:nav-start", handleCustomStart);
    window.addEventListener("nd:nav-stop", handleCustomStop);
    window.addEventListener("pageshow", handlePageHide);

    return () => {
      document.removeEventListener("click", handleClick, { capture: true });
      document.removeEventListener("submit", handleSubmit, { capture: true });
      window.removeEventListener("nd:nav-start", handleCustomStart);
      window.removeEventListener("nd:nav-stop", handleCustomStop);
      window.removeEventListener("pageshow", handlePageHide);
      window.history.pushState = originalPushState;
      window.fetch = originalFetch;
      clearAllTimers();
    };
  }, [clearAllTimers, finishLoader, pulseFeedback, startActiveLoader]);

  if (!visible) return null;

  return (
    <>
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 h-[3.5px] z-[999999] pointer-events-none overflow-hidden"
      >
        <div
          className="h-full bg-gradient-to-r from-[#0B3C2D] via-[#D98A2B] to-[#f4b65c] shadow-[0_0_12px_rgba(217,138,43,0.75)] transition-all duration-200 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>

      {showBadge && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-4 right-4 z-[999999] pointer-events-none"
        >
          <div className="bg-white/95 backdrop-blur-md px-3.5 py-2 rounded-full shadow-[0_6px_22px_rgba(11,60,45,0.16)] border border-[#D98A2B]/40 flex items-center gap-2 text-xs font-bold text-[#0B3C2D]">
            <Loader2 className="h-3.5 w-3.5 animate-spin text-[#D98A2B]" />
            <span>{badgeLabel}</span>
          </div>
        </div>
      )}
    </>
  );
}
