"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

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

  const [isLoading, setIsLoading] = useState(false);
  const [label, setLabel] = useState("Loading...");

  const modeRef = useRef<"idle" | "nav" | "fetch">("idle");
  const lastClickAtRef = useRef(0);
  const activeFetchCountRef = useRef(0);
  const safetyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const initialRouteRef = useRef(true);

  const clearSafetyTimer = useCallback(() => {
    if (safetyTimerRef.current) {
      clearTimeout(safetyTimerRef.current);
      safetyTimerRef.current = null;
    }
  }, []);

  const finishLoader = useCallback(() => {
    clearSafetyTimer();
    if (modeRef.current === "idle") return;
    modeRef.current = "idle";
    setIsLoading(false);
  }, [clearSafetyTimer]);

  const startActiveLoader = useCallback(
    (mode: "nav" | "fetch", nextLabel: string) => {
      clearSafetyTimer();
      modeRef.current = mode;
      setLabel(nextLabel);
      setIsLoading(true);

      safetyTimerRef.current = setTimeout(() => {
        activeFetchCountRef.current = 0;
        finishLoader();
      }, 8000);
    },
    [clearSafetyTimer, finishLoader]
  );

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
      if (modeRef.current === "nav" || modeRef.current === "fetch") {
        e.preventDefault();
        e.stopPropagation();
        return;
      }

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
      }
    };

    const handleSubmit = (e: Event) => {
      if (modeRef.current === "nav" || modeRef.current === "fetch") {
        e.preventDefault();
        e.stopPropagation();
        return;
      }
      const form = e.target;
      if (form instanceof HTMLFormElement && !form.checkValidity()) {
        return;
      }
      lastClickAtRef.current = Date.now();
      startActiveLoader("fetch", "Processing...");
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        (modeRef.current === "nav" || modeRef.current === "fetch") &&
        (e.key === "Enter" || e.key === " ")
      ) {
        e.preventDefault();
        e.stopPropagation();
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
    document.addEventListener("keydown", handleKeyDown, { capture: true });
    window.addEventListener("nd:nav-start", handleCustomStart);
    window.addEventListener("nd:nav-stop", handleCustomStop);
    window.addEventListener("pageshow", handlePageHide);

    return () => {
      document.removeEventListener("click", handleClick, { capture: true });
      document.removeEventListener("submit", handleSubmit, { capture: true });
      document.removeEventListener("keydown", handleKeyDown, { capture: true });
      window.removeEventListener("nd:nav-start", handleCustomStart);
      window.removeEventListener("nd:nav-stop", handleCustomStop);
      window.removeEventListener("pageshow", handlePageHide);
      window.history.pushState = originalPushState;
      window.fetch = originalFetch;
      clearSafetyTimer();
    };
  }, [clearSafetyTimer, finishLoader, startActiveLoader]);

  if (!isLoading) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
      }}
      onMouseDown={(e) => {
        e.preventDefault();
        e.stopPropagation();
      }}
      onTouchStart={(e) => {
        e.stopPropagation();
      }}
      className="fixed inset-0 z-[999999] flex items-center justify-center bg-[#F8F4EE]/55 backdrop-blur-sm cursor-wait pointer-events-auto select-none"
    >
      <div className="flex items-center justify-center rounded-full bg-white/85 p-3 shadow-[0_12px_40px_rgba(11,60,45,0.16)] border border-[#0B3C2D]/10">
        <div
          aria-hidden="true"
          className="h-12 w-12 rounded-full border-4 border-[#0B3C2D]/15 border-t-[#D98A2B] animate-spin"
        />
        <span className="sr-only">{label}</span>
      </div>
    </div>
  );
}
