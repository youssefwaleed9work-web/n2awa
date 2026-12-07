"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Tiny, state-free performance helpers (nothing here ever re-renders React):
 *  1. [data-pauseoff] sections get a data-off attribute while off screen; CSS pauses their animations.
 *  2. The first time such a section is on screen, the detail photos of its cards are fetched at low priority, and a card
 *     that is hovered / touched / focused preloads its detail photo, so the product overlay paints without a network wait.
 *  3. The product-detail JS chunk is loaded when the browser is idle instead of on the first click.
 */
export default function PerfBits() {
  const pathname = usePathname();

  useEffect(() => {
    const idle = (fn: () => void) => ("requestIdleCallback" in window ? (window as unknown as { requestIdleCallback: (f: () => void) => void }).requestIdleCallback(fn) : setTimeout(fn, 1200));
    idle(() => { void import("@/components/ProductDetail"); });
  }, []);

  useEffect(() => {
    const seen = new Set<string>();
    const warm = (url?: string | null, low?: boolean) => {
      if (!url || seen.has(url)) return;
      seen.add(url);
      const i = new Image();
      i.decoding = "async";
      if (low) (i as HTMLImageElement & { fetchPriority?: string }).fetchPriority = "low";
      i.src = url;
    };
    const onPoint = (e: Event) => { const a = (e.target as Element | null)?.closest?.("a[data-cut]"); if (a) warm(a.getAttribute("data-cut")); };
    // One tap = one navigation. The moment a product link is activated the page shows feedback (html.opening: a progress bar,
    // then a veil) and further clicks on product links are swallowed until the overlay mounts - a slow route can no longer look
    // like "the click did nothing", so nobody clicks twice (which would push two history entries).
    const root = document.documentElement;
    let openTimer: ReturnType<typeof setTimeout> | undefined;
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[data-cut]");
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (root.classList.contains("opening")) { e.preventDefault(); e.stopImmediatePropagation(); return; }
      root.classList.add("opening");
      clearTimeout(openTimer);
      openTimer = setTimeout(() => root.classList.remove("opening"), 8000);
    };
    document.addEventListener("click", onClick, true);
    document.addEventListener("pointerover", onPoint, { passive: true });
    document.addEventListener("touchstart", onPoint, { passive: true });
    document.addEventListener("focusin", onPoint);

    const warmed = new WeakSet<Element>();
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => {
        (e.target as HTMLElement).toggleAttribute("data-off", !e.isIntersecting);
        if (e.isIntersecting && !warmed.has(e.target)) {
          warmed.add(e.target);
          const urls = Array.from(e.target.querySelectorAll("a[data-cut]")).map((a) => a.getAttribute("data-cut"));
          // speculative downloads only on a fast, non-metered connection
          const cn = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
          if (cn && (cn.saveData || /(^|-)2g|3g/.test(cn.effectiveType ?? ""))) return;
          let k = 0;
          const next = () => { if (k < urls.length) { warm(urls[k++], true); setTimeout(next, 400); } };
          setTimeout(next, 2000);
        }
      });
    }, { rootMargin: "100px 0px" });
    document.querySelectorAll("[data-pauseoff]").forEach((el) => io.observe(el));

    return () => {
      io.disconnect();
      clearTimeout(openTimer);
      root.classList.remove("opening");
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("pointerover", onPoint);
      document.removeEventListener("touchstart", onPoint);
      document.removeEventListener("focusin", onPoint);
    };
  }, [pathname]);

  return null;
}
