"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { money } from "@/lib/st";
import { useScrollLock } from "@/lib/scrollLock";
import { useShop } from "@/components/ShopProvider";
import Related from "@/components/Related";
import { SaleBadge, Was } from "@/components/Price";
import { detailImage } from "@/lib/cardImage";
import { SHIPPING, FREE_SHIPPING_FROM, type Product } from "@/lib/products";

const shipLine = `الشحن ${money(SHIPPING)} · مجاني للطلبات من ${FREE_SHIPPING_FROM.toLocaleString("ar-EG", { useGrouping: false })} ج.م`;

/** Opens with the first size chosen, quantity 1, so the total and both buttons are live from the start. */
const firstPick = (n: number) => Array.from({ length: n }, (_, i) => (i === 0 ? 1 : 0));

/** Stagger slot of an entrance item (see .pdxIn in globals.css): --i steps 65ms, --j (size rows) steps 40ms. */
const slot = (i: number, j = 0) => ({ "--i": i, "--j": j }) as CSSProperties;

const CLOSE_MS = 450;
const CLOSE_MS_REDUCED = 200;

/**
 * Product detail: two panels (reference/product-detail.html). The object panel (green) and the commerce panel (ivory).
 * `overlay`: rendered by the intercepting route over the page it was opened from (close = history back, same scroll).
 * `page`: the URL was opened directly (close = /products).
 *
 * Entrance and exit are CSS only (globals.css, .pdx*). Nothing is gated on them: every control is live from the first frame.
 */
export default function ProductDetail({ product: cur, mode }: { product: Product; mode: "overlay" | "page" }) {
  const router = useRouter();
  const { addPicks, buyNow } = useShop();
  const [picks, setPicks] = useState<number[]>(() => firstPick(cur.sizes.length));
  const [closing, setClosing] = useState(false);
  useScrollLock(true);
  // The click-feedback veil (html.opening) is frozen under the overlay by CSS while the panels come in, and removed once they
  // are opaque, so the page never flashes between the veil and the entrance.
  useEffect(() => {
    const root = document.documentElement;
    const t = setTimeout(() => root.classList.remove("opening"), 750);
    return () => { clearTimeout(t); root.classList.remove("opening"); };
  }, []);

  const leave = () => { if (mode === "overlay") router.back(); else router.push("/products"); };
  // Close: the ivory panel wipes back out (.45s, or a .2s fade under reduced motion), then the route changes.
  const closingRef = useRef(false);
  const close = () => {
    if (closingRef.current) return;
    closingRef.current = true;
    setClosing(true);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setTimeout(leave, reduced ? CLOSE_MS_REDUCED : CLOSE_MS);
  };
  const closeRef = useRef(close);
  closeRef.current = close;
  useEffect(() => {
    // a related product opened from a directly loaded page sits over it: Escape closes only the one on top
    const k = (e: KeyboardEvent) => { if (e.key === "Escape" && Array.from(document.querySelectorAll(".pdx")).at(-1) === rootRef.current) closeRef.current(); };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);

  // The purchase bar is sticky at the bottom of the ivory panel (desktop: the panel scrolls; ≤900px: the page scrolls and the
  // bar sits on the bottom of the screen). A fade above it says "there is more below" until the content has been scrolled
  // to its end.
  const rootRef = useRef<HTMLDivElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const [atEnd, setAtEnd] = useState(true);
  useEffect(() => {
    const root = rootRef.current, end = endRef.current, bar = barRef.current;
    if (!root || !end || !bar) return;
    let raf = 0;
    const measure = () => {
      raf = 0;
      const b = bar.getBoundingClientRect();
      setAtEnd(end.getBoundingClientRect().top <= b.top + 2);
    };
    const queue = () => { if (!raf) raf = requestAnimationFrame(measure); };
    root.addEventListener("scroll", queue, { capture: true, passive: true });
    window.addEventListener("resize", queue);
    const ro = new ResizeObserver(queue);
    ro.observe(bar); ro.observe(end.parentElement ?? end);
    queue();
    return () => {
      cancelAnimationFrame(raf); ro.disconnect();
      root.removeEventListener("scroll", queue, { capture: true });
      window.removeEventListener("resize", queue);
    };
  }, []);

  const step = (i: number, d: number) => setPicks((p) => { const n = p.slice(); n[i] = Math.max(0, Math.min(99, (n[i] ?? 0) + d)); return n; });
  const boxes = picks.reduce((a, b) => a + b, 0);
  const total = picks.reduce((a, q, i) => a + q * (cur.sizes[i]?.price ?? 0), 0);

  // «أضف للسلة» stays exactly where it is (people add a second size, or keep reading): the boxes go into the cart, the label
  // reads «اتضاف للسلة ✓» for 1.6s, and the steppers return to their opening state so a second add can't duplicate the first.
  const [added, setAdded] = useState(false);
  const addedT = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(addedT.current), []);
  const onAdd = () => {
    if (!boxes) return;
    addPicks(cur.id, picks);
    setPicks(firstPick(cur.sizes.length));
    setAdded(true);
    clearTimeout(addedT.current);
    addedT.current = setTimeout(() => setAdded(false), 1600);
  };
  const onBuy = () => {
    if (!boxes) return;
    buyNow(cur.id, picks);
    if (mode === "overlay") router.back(); else setPicks(firstPick(cur.sizes.length));
  };

  // entrance order: crumbs, eyebrow, name, lead, notes, rule, size list, shipping line, related strip
  let k = 0;
  const sCrumbs = k++, sEyebrow = k++, sName = k++, sLead = k++, sNotes = cur.notes ? k++ : -1, sRule = k++, sSizes = k++, sShip = k++, sRel = k++;

  return (
    <div ref={rootRef} role="dialog" aria-modal="true" aria-label={cur.name} className={"pdx" + (closing ? " closing" : "")} data-mode={mode}>
      <button type="button" className="pdxClose" onClick={close} aria-label="إغلاق">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12" /></svg>
      </button>
      <div className="pdxSheet">
        <section className="pdxObj">
          <div className="pdxMark">نَقَــاوَة</div>
          <div className="pdxWater" aria-hidden="true">{cur.latin}</div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="pdxImg" src={detailImage(cur.img)} alt={cur.alt} width={1040} height={1040} decoding="async" fetchPriority="high" />
        </section>

        <section className="pdxBuy">
          <div className="pdxBody">
            <nav className="pdxCrumbs pdxIn" style={slot(sCrumbs)} aria-label="مسار التصفح">
              <ol>
                <li><Link href="/">الرئيسية</Link></li>
                <li><Link href="/products">المنتجات</Link></li>
                <li aria-current="page">{cur.name}</li>
              </ol>
            </nav>
            <div className="pdxEyebrow pdxIn" style={slot(sEyebrow)}>{cur.latin}</div>
            <h1 className="pdxIn" style={slot(sName)}>{cur.name}</h1>
            <p className="pdxLead pdxIn" style={slot(sLead)}>{cur.lead}</p>
            {cur.notes && <p className="pdxNotes pdxIn" style={slot(sNotes)}>{cur.notes}</p>}
            <div className="pdxRule pdxIn" style={slot(sRule)} />

            <div className="pdxLabelRow pdxIn" style={slot(sSizes)}><div className="pdxLabel">اختار الحجم والكمية</div></div>
            <ul className="pdxSizes">
              {cur.sizes.map((s, i) => {
                const q = picks[i] ?? 0;
                return (
                  <li key={s.label + i} className={"pdxSize pdxIn" + (q > 0 ? " on" : "")} style={slot(sSizes, i)} onClick={(e) => { if (!(e.target as Element).closest("button") && !q) step(i, 1); }}>
                    <span className="nm">{s.label}<SaleBadge s={s} inline /></span>
                    <span className="pr"><Was s={s} />{money(s.price)}</span>
                    <span className="pdxStep">
                      <button type="button" onClick={() => step(i, -1)} aria-label={"أقل " + s.label}>–</button>
                      <span className={"q" + (q === 0 ? " zero" : "")} aria-live="polite">{q.toLocaleString("ar-EG")}</span>
                      <button type="button" onClick={() => step(i, 1)} aria-label={"أكتر " + s.label}>+</button>
                    </span>
                  </li>
                );
              })}
            </ul>
            <p className="pdxShip pdxIn" style={slot(sShip)}>{shipLine}</p>
            <Related id={cur.id} replace={mode === "overlay"} style={slot(sRel)} />
            <div ref={endRef} aria-hidden="true" />
          </div>

          {/* always on screen: sticky at the bottom of the panel (desktop) or of the screen (≤900px) */}
          <div ref={barRef} className={"pdxBar" + (atEnd ? " end" : "")}>
            <div className="pdxBarRow">
              <div className="pdxTotals">
                <span className="t">{boxes ? boxes.toLocaleString("ar-EG") + " علبة" : "اختار حجم"}</span>
                <span className="v" aria-live="polite">{money(total)}</span>
              </div>
              <button type="button" className="pdxB pdxMain" disabled={!boxes} onClick={onAdd} aria-live="polite"><span>{added ? "اتضاف للسلة ✓" : "أضف للسلة"}</span></button>
            </div>
            <button type="button" className="pdxB pdxAlt" disabled={!boxes} onClick={onBuy}><span>اشتري دلوقتي</span></button>
          </div>
        </section>
      </div>
    </div>
  );
}
