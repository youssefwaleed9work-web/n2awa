"use client";
import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent } from "react";
import type { Review } from "@/lib/reviews";

const DRIFT_MS = 5000;
/** Arrow / drift slide, and the momentum after a drag. */
const SLIDE_MS = 500, GLIDE_MS = 400;
/** How far a release at 1px/ms carries on before settling. */
const GLIDE_REACH = 130;
/** A press that moves less than this is a click, not a drag. */
const DRAG_FROM = 5;

/**
 * The reviews row: a horizontal scroll container with scroll-snap, moved by dragging (mouse and touch), the arrows, ← → or a
 * trackpad. It drifts one card every 5s (turning back at each end) until the visitor moves it themselves, then never again.
 * RTL: the first card is on the right and scrollLeft runs from 0 down to -max, so positions here are |scrollLeft|.
 * While we move the row, .free switches the snapping off; it always ends exactly on a snap position, so nothing jumps after.
 */
export default function ReviewsCarousel({ reviews }: { reviews: Review[] }) {
  const root = useRef<HTMLDivElement>(null);
  const view = useRef<HTMLDivElement>(null);
  const raf = useRef(0);
  const target = useRef<number | null>(null); // where a running slide will end
  const touched = useRef(false); // the visitor has moved the row: no more drift
  const hover = useRef(false);
  const drag = useRef<null | { id: number; x: number; from: number; moved: boolean; trail: { t: number; x: number }[] }>(null);
  const swallowClick = useRef(false);
  const [edge, setEdge] = useState({ start: true, end: false, fits: false });

  const pos = () => Math.abs(view.current?.scrollLeft ?? 0);
  const setPos = (p: number) => { if (view.current) view.current.scrollLeft = -p; };
  const max = () => { const v = view.current; return v ? v.scrollWidth - v.clientWidth : 0; };
  /** Where the row can rest: each card at the start edge, the last ones clamped to the end of the row. */
  const stops = () => {
    const cards = Array.from(view.current?.querySelectorAll<HTMLElement>(".rvItem") ?? []);
    if (!cards.length) return [0];
    const first = cards[0].getBoundingClientRect().right, m = max();
    return [...new Set(cards.map((c) => Math.min(m, Math.round(first - c.getBoundingClientRect().right))))];
  };
  const nearest = (p: number) => stops().reduce((a, s) => (Math.abs(s - p) < Math.abs(a - p) ? s : a));
  const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const halt = () => { cancelAnimationFrame(raf.current); target.current = null; };
  const slideTo = (to: number, ms: number) => {
    const v = view.current;
    if (!v) return;
    halt();
    v.classList.add("free");
    const from = pos(), t0 = performance.now(), dur = reduced() ? 0 : ms;
    target.current = to;
    const tick = (now: number) => {
      const k = dur ? Math.min(1, Math.max(0, (now - t0) / dur)) : 1;
      setPos(from + (to - from) * (1 - (1 - k) ** 3));
      if (k < 1) { raf.current = requestAnimationFrame(tick); return; }
      target.current = null;
      v.classList.remove("free");
    };
    raf.current = requestAnimationFrame(tick);
  };
  /** One card on (1) or back (-1), counted from where a running slide is heading. False at the end of the row. */
  const step = (d: 1 | -1) => {
    const p = target.current ?? pos(), s = stops();
    const to = d > 0 ? s.find((x) => x > p + 2) : s.filter((x) => x < p - 2).at(-1);
    if (to === undefined) return false;
    slideTo(to, SLIDE_MS);
    return true;
  };
  const userStep = (d: 1 | -1) => { touched.current = true; step(d); };

  // which arrows can move, and whether there is anything to scroll at all
  useEffect(() => {
    const v = view.current;
    if (!v) return;
    const read = () => {
      const p = pos(), m = max(), next = { start: p <= 2, end: p >= m - 2, fits: m <= 2 };
      setEdge((e) => (e.start === next.start && e.end === next.end && e.fits === next.fits ? e : next));
    };
    read();
    v.addEventListener("scroll", read, { passive: true });
    const ro = new ResizeObserver(read);
    ro.observe(v);
    return () => { v.removeEventListener("scroll", read); ro.disconnect(); cancelAnimationFrame(raf.current); };
  }, [reviews.length]);

  // a trackpad / shift+wheel scroll is the visitor's too
  useEffect(() => {
    const v = view.current;
    if (!v) return;
    const wheel = (e: WheelEvent) => {
      if (!e.shiftKey && Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      touched.current = true;
      halt();
      v.classList.remove("free");
    };
    v.addEventListener("wheel", wheel, { passive: true });
    return () => v.removeEventListener("wheel", wheel);
  }, []);

  // the drift: the 5s start over after a hover, or once the row is back on screen
  useEffect(() => {
    const el = root.current;
    if (!el || reduced()) return;
    let t: ReturnType<typeof setTimeout> | undefined, seen = false, dir: 1 | -1 = 1;
    const arm = () => {
      clearTimeout(t);
      if (touched.current || hover.current || !seen) return;
      t = setTimeout(() => {
        if (touched.current) return;
        if (!document.hidden && !drag.current && !document.documentElement.classList.contains("scrollLocked") && !step(dir)) { dir = dir === 1 ? -1 : 1; step(dir); }
        arm();
      }, DRIFT_MS);
    };
    const over = (e: globalThis.PointerEvent) => { if (e.pointerType === "mouse") { hover.current = true; arm(); } };
    const out = () => { hover.current = false; arm(); };
    el.addEventListener("pointerenter", over);
    el.addEventListener("pointerleave", out);
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; arm(); }, { threshold: 0.4 });
    io.observe(el);
    return () => { clearTimeout(t); io.disconnect(); el.removeEventListener("pointerenter", over); el.removeEventListener("pointerleave", out); };
  }, []);

  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || !e.isPrimary || edge.fits) return;
    halt();
    swallowClick.current = false;
    drag.current = { id: e.pointerId, x: e.clientX, from: pos(), moved: false, trail: [{ t: e.timeStamp, x: e.clientX }] };
    e.currentTarget.classList.add("free", "held"); // before the browser can start a text selection
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || e.pointerId !== d.id) return;
    const dx = e.clientX - d.x;
    if (!d.moved) {
      if (Math.abs(dx) < DRAG_FROM) return;
      d.moved = true;
      touched.current = true;
      e.currentTarget.setPointerCapture(d.id);
    }
    setPos(Math.min(max(), Math.max(0, d.from + dx))); // the row follows the pointer: right is "on" in RTL
    d.trail.push({ t: e.timeStamp, x: e.clientX });
    while (d.trail.length > 2 && e.timeStamp - d.trail[0].t > 100) d.trail.shift();
  };
  const up = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || e.pointerId !== d.id) return;
    drag.current = null;
    e.currentTarget.classList.remove("held");
    swallowClick.current = d.moved;
    const a = d.trail[0], b = d.trail[d.trail.length - 1];
    // held still before letting go: no momentum
    const speed = d.moved && b.t > a.t && e.timeStamp - b.t < 80 ? (b.x - a.x) / (b.t - a.t) : 0;
    slideTo(nearest(pos() + speed * GLIDE_REACH), GLIDE_MS);
  };
  const click = (e: MouseEvent) => { if (swallowClick.current) { swallowClick.current = false; e.preventDefault(); e.stopPropagation(); } };
  const key = (e: KeyboardEvent) => {
    if ((e.key !== "ArrowLeft" && e.key !== "ArrowRight") || e.altKey || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    e.stopPropagation();
    userStep(e.key === "ArrowLeft" ? 1 : -1);
  };

  return (
    <div ref={root} className="rvStage">
      <div ref={view} className="rvView" role="region" aria-label="آراء العملاء، حرّك بالأسهم" tabIndex={0} onKeyDown={key}
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onClickCapture={click} onDragStart={(e) => e.preventDefault()}>
        <ul className="rvTrack">
          {reviews.map((r) => (
            <li key={r.id} className="rvItem">
              <figure className="rvCard">
                {/* Arabic order: ” opens (top right), “ closes (bottom left) */}
                <span className="rvQ open" aria-hidden="true">”</span>
                <blockquote>{r.text}</blockquote>
                <i className="rvLine" aria-hidden="true" />
                <figcaption>{r.name}</figcaption>
                <span className="rvQ close" aria-hidden="true">“</span>
              </figure>
            </li>
          ))}
        </ul>
      </div>
      {!edge.fits && (
        <>
          <button type="button" className="rvNav prev" aria-label="الرأي السابق" disabled={edge.start} onClick={() => userStep(-1)}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
          </button>
          <button type="button" className="rvNav next" aria-label="الرأي التالي" disabled={edge.end} onClick={() => userStep(1)}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
          </button>
        </>
      )}
    </div>
  );
}
