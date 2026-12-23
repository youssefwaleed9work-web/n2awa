"use client";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { XIcon } from "@/components/CartBits";
import { FREE_SHIPPING_LINE } from "@/lib/products";
import { useScrollLock } from "@/lib/scrollLock";
import { useModal } from "@/lib/useModal";

const KEY = "naqawa-ramadan-seen"; // localStorage: when it was last shown (epoch ms)
const QUIET_MS = 7 * 24 * 60 * 60 * 1000;
const DELAY_MS = 1200;
const CLOSE_MS = 180; // matches .promo.closing in globals.css

let shown = false; // this page load, for browsers that block storage
function seenLately() {
  if (shown) return true;
  try { return Date.now() - Number(localStorage.getItem(KEY) ?? 0) < QUIET_MS; } catch { return false; }
}
function markSeen() {
  shown = true;
  try { localStorage.setItem(KEY, String(Date.now())); } catch { /* storage blocked: `shown` covers this page load */ }
}

/** The page is loaded and the entrance (the green intro, then the hero's own text) has played out. */
async function homeSettled() {
  if (document.readyState !== "complete") await new Promise((r) => window.addEventListener("load", r, { once: true }));
  const entrance = Array.from(document.querySelectorAll(".intro, .hero .enter")).flatMap((el) => el.getAnimations());
  await Promise.allSettled(entrance.map((a) => a.finished));
}

/** Something is already open over the page (or opening), or the visitor is typing: not the moment. */
const busy = () => {
  const c = document.documentElement.classList;
  return c.contains("scrollLocked") || c.contains("opening") || /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName ?? "");
};

/**
 * First-visit Ramadan popup (globals.css, .promo*). Rendered by the home page only, 1.2s after it settles, and then not again
 * for 7 days. The home page stays mounted under a product overlay and under the checkout, hence the pathname and busy() checks.
 */
export default function RamadanPopup() {
  const home = usePathname() === "/";
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!home) { setOpen(false); return; }
    if (seenLately()) return;
    let off = false;
    let t: ReturnType<typeof setTimeout> | undefined;
    const tryOpen = () => {
      if (off) return;
      if (busy()) { t = setTimeout(tryOpen, DELAY_MS); return; }
      markSeen();
      setOpen(true);
    };
    void homeSettled().then(() => { if (!off) t = setTimeout(tryOpen, DELAY_MS); });
    return () => { off = true; clearTimeout(t); };
  }, [home]);

  return open && home ? createPortal(<Popup onClosed={() => setOpen(false)} />, document.body) : null;
}

function Popup({ onClosed }: { onClosed: () => void }) {
  const card = useRef<HTMLDivElement>(null);
  const [closing, setClosing] = useState(false);
  const close = () => setClosing(true);
  useEffect(() => {
    if (!closing) return;
    const t = setTimeout(onClosed, CLOSE_MS);
    return () => clearTimeout(t);
  }, [closing]);
  // Released as the exit starts, not when it ends: the button also navigates, and a lock released after the new page is up
  // would put the old scroll offset back on it.
  useScrollLock(!closing);
  useModal(card, close);

  return (
    <div className={"promo" + (closing ? " closing" : "")}>
      <div className="promoScrim" onClick={close} aria-hidden="true" />
      <div ref={card} className="promoCard" role="dialog" aria-modal="true" aria-labelledby="promo-h" aria-describedby="promo-p" tabIndex={-1}>
        <button type="button" className="promoX" onClick={close} aria-label="إغلاق"><XIcon s={15} /></button>
        {/* the file the carousel has already loaded, so it is there with the card */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="promoImg" src="/images/products/wadi.webp" alt="" width={120} height={120} />
        <span className="secEn">RAMADAN</span>
        <h2 id="promo-h" className="promoH">الحق خصومات رمضان</h2>
        <p id="promo-p" className="promoP">خصم ١٠٪ على كل التمور، والأسعار اللي على الموقع بعد الخصم.</p>
        <Link href="/products" className="btn btn-gold promoGo" onClick={close}>تسوّق دلوقتي</Link>
        <span className="promoShip">{FREE_SHIPPING_LINE}</span>
      </div>
    </div>
  );
}
