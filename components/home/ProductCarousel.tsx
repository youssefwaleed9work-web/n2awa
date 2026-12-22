"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { cardImage, detailImage } from "@/lib/cardImage";
import { cheapest, type Product } from "@/lib/products";
import { money } from "@/lib/st";
import { Was } from "@/components/Price";

/**
 * Home «منتجاتنا»: centre-stage carousel (reference/products-carousel.html).
 * The active product sits centred with the bob float, the previous / next flank it; the text block cross-fades (.3s)
 * while the images slide (.72s). Auto-advances every 2s (paused on hover, off screen, while an overlay is open, and under
 * prefers-reduced-motion). Also driven by the arrows, by clicking a side product, by ← → and by swipe.
 *
 * The centred image and «اطلب دلوقتي» link to /products/<active id>. Only those carry data-cut, so PerfBits' one-click
 * guard + instant feedback applies to them, while a click on a side product only moves it to the centre.
 */

const ar2 = (n: number) => n.toLocaleString("ar-EG").padStart(2, "٠");

export default function ProductCarousel({ products }: { products: Product[] }) {
  const router = useRouter();
  const n = products.length;
  const [cur, setCur] = useState(0);
  const [shown, setShown] = useState(0); // index whose text is on screen (lags `cur` by the cross-fade)
  const [out, setOut] = useState(false);
  const [hover, setHover] = useState(false);
  const [onScreen, setOnScreen] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [tick, setTick] = useState(0);
  const secRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const prevCur = useRef(0);

  const go = useCallback((i: number) => setCur(((i % n) + n) % n), [n]);

  // text cross-fade: fade out, swap at 280ms, fade back in (.28 + .3 = .58s, finished well before the next advance)
  useEffect(() => {
    if (prevCur.current === cur) return;
    prevCur.current = cur;
    setOut(true);
    const t = setTimeout(() => { setShown(cur); setOut(false); }, 280);
    return () => clearTimeout(t);
  }, [cur]);

  useEffect(() => {
    const m = window.matchMedia("(prefers-reduced-motion: reduce)");
    const f = () => setReduced(m.matches);
    f();
    m.addEventListener("change", f);
    return () => m.removeEventListener("change", f);
  }, []);

  useEffect(() => {
    const el = secRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting), { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // auto-advance: 2s after the last change; any manual move restarts the timer
  useEffect(() => {
    if (reduced || hover || !onScreen || n < 2) return;
    const t = setTimeout(() => {
      // an overlay (product / cart / checkout) is open over the page, or the tab is hidden: wait another round
      if (document.documentElement.classList.contains("scrollLocked") || document.hidden) setTick((k) => k + 1);
      else go(cur + 1);
    }, 2000);
    return () => clearTimeout(t);
  }, [cur, reduced, hover, onScreen, tick, n, go]);

  // ← → (RTL: ← is next). Only while the section is on screen, no overlay is open and focus is not in a field.
  useEffect(() => {
    if (!onScreen) return;
    const k = (e: KeyboardEvent) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      if (e.altKey || e.ctrlKey || e.metaKey || document.documentElement.classList.contains("scrollLocked")) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      go(e.key === "ArrowLeft" ? cur + 1 : cur - 1);
    };
    document.addEventListener("keydown", k);
    return () => document.removeEventListener("keydown", k);
  }, [onScreen, cur, go]);

  // swipe
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    let sx: number | null = null;
    const ts = (e: TouchEvent) => { sx = e.touches[0].clientX; };
    const te = (e: TouchEvent) => {
      if (sx === null) return;
      const dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 40) go(dx < 0 ? cur + 1 : cur - 1);
      sx = null;
    };
    el.addEventListener("touchstart", ts, { passive: true });
    el.addEventListener("touchend", te, { passive: true });
    return () => { el.removeEventListener("touchstart", ts); el.removeEventListener("touchend", te); };
  }, [cur, go]);

  // keep the routes and detail photos of the products in view (active + both sides) warm, so one click opens at once
  useEffect(() => {
    if (!onScreen) return;
    const cn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    [cur, (cur + 1) % n, (cur - 1 + n) % n].forEach((i) => {
      const p = products[i];
      router.prefetch(`/products/${p.id}`);
      if (cn?.saveData) return;
      const img = new Image();
      img.decoding = "async";
      img.src = detailImage(p.img);
    });
  }, [cur, onScreen, n, products, router]);

  if (!n) return null;
  const active = products[cur];
  const txt = products[shown] ?? active;
  const href = `/products/${active.id}`;

  return (
    <div ref={secRef}>
      <div className="pcStage" ref={stageRef} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
        <div className="pcGhost" aria-hidden="true" style={{ opacity: out ? 0 : 1 }}>{txt.latin}</div>
        <button type="button" className="pcNav pcPrev" aria-label="السابق" onClick={() => go(cur - 1)}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
        </button>
        <button type="button" className="pcNav pcNext" aria-label="التالي" onClick={() => go(cur + 1)}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
        </button>
        {products.map((p, i) => {
          const d = (i - cur + n) % n;
          const pos = d === 0 ? "active" : d === 1 ? "side-l" : d === n - 1 ? "side-r" : "hidden";
          const c = cardImage(p.img);
          const isActive = pos === "active";
          return (
            <Link
              key={p.id}
              href={`/products/${p.id}`}
              scroll={false}
              prefetch={false}
              className="pcCard imgbtn"
              data-pos={pos}
              data-cut={isActive ? detailImage(p.img) : undefined}
              aria-label={isActive ? "اطلب " + p.name : p.name}
              aria-hidden={pos === "hidden" ? true : undefined}
              tabIndex={pos === "hidden" ? -1 : undefined}
              draggable={false}
              onClick={(e) => { if (!isActive) { e.preventDefault(); go(i); } }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={c} alt={p.alt} width={1000} height={1000} loading={i < 3 || i === n - 1 ? "eager" : "lazy"} decoding="async" draggable={false} />
            </Link>
          );
        })}
      </div>

      <div className="pcMeta">
        <div className={"pcFade" + (out ? " out" : "")} aria-live="polite">
          <div className="pcLatin">{txt.latin}</div>
          <div className="pcAr">{txt.name}</div>
          <p>{txt.short}</p>
          {txt.sizes.length > 0 && <div className="pcFrom">{txt.sizes.length > 1 ? "يبدأ من " : ""}<b><Was s={cheapest(txt.sizes)} />{money(cheapest(txt.sizes).price)}</b></div>}
        </div>
        <Link href={href} scroll={false} className="btn btn-green pcGo" data-cut={detailImage(active.img)} draggable={false}>
          اطلب دلوقتي<svg className="ar" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M19 12H5"></path><path d="M11 6l-6 6 6 6"></path></svg>
        </Link>
      </div>

      <div className="pcCount" aria-hidden="true">
        <span className="now">{ar2(cur + 1)}</span>
        <span className="track"><span className="fill" style={{ transform: `scaleX(${(cur + 1) / n})` }} /></span>
        <span className="total">{ar2(n)}</span>
      </div>
    </div>
  );
}
