"use client";
import { useState, type CSSProperties, type ReactNode } from "react";
import { FREE_SHIPPING_FROM } from "@/lib/products";
import { ANNC_KEY as KEY } from "@/lib/announce";

/**
 * The gold announcement strip above the header (globals.css, .annc*). Not sticky: it scrolls away and the header then sticks
 * to the top as before.
 * The marquee is CSS only: one track holding the message set in two identical halves, moved by exactly -50% so the loop
 * point can't jump. The track is pinned to the left edge (globals.css), so the right side never runs out of text. Each half repeats the set so it is always wider than the screen. Hover pauses it; under reduced
 * motion only the first message shows, centred and still.
 * × hides the bar for the rest of the browsing session (sessionStorage). A script in the site layout (lib/announce.ts)
 * applies that before the bar is painted, so a dismissed bar never flashes on the next page load. A blocked storage API
 * just means the bar stays.
 */

/** Sets per half: one half (~900px a set) must stay wider than the widest screen. The CSS duration scales with it. */
const SETS_PER_HALF = 6;

const Ico = ({ children }: { children: ReactNode }) => (
  <svg className="anncIco" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);
const TRUCK = <Ico><path d="M2.5 6.5h11v9h-11z" /><path d="M13.5 9.5h4l3 3.2v2.8h-7" /><circle cx="6.5" cy="17" r="1.7" /><circle cx="17" cy="17" r="1.7" /></Ico>;
const PIN = <Ico><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z" /><circle cx="12" cy="10" r="2.3" /></Ico>;
const SPARK = <Ico><path d="M12 3c.6 4.4 2.6 6.4 7 7-4.4.6-6.4 2.6-7 7-.6-4.4-2.6-6.4-7-7 4.4-.6 6.4-2.6 7-7z" /></Ico>;

const freeFrom = FREE_SHIPPING_FROM.toLocaleString("ar-EG", { useGrouping: false });
const MESSAGES: [ReactNode, string][] = [
  [TRUCK, `الشحن مجاني للطلبات فوق ${freeFrom} ج.م`],
  [PIN, "بنشحن لكل محافظات مصر"],
  [SPARK, "بلح موسم ٢٠٢٦ — مفروز قبل ما يتعبّى"],
];

function Half() {
  return (
    <div className="anncHalf">
      {Array.from({ length: SETS_PER_HALF }, (_, s) =>
        MESSAGES.map(([icon, text], i) => (
          <span key={`${s}-${i}`} className="anncMsg">{icon}<span>{text}</span><i className="anncDot" /></span>
        )),
      )}
    </div>
  );
}

export default function AnnounceBar() {
  const [closed, setClosed] = useState(false);
  if (closed) return null;
  const close = () => {
    setClosed(true);
    document.documentElement.classList.add("anncOff"); // gives the hero its full height back
    try { sessionStorage.setItem(KEY, "1"); } catch { /* storage blocked: closed for this page view only */ }
  };
  return (
    <div className="annc" role="region" aria-label="إعلانات">
      <ul className="anncSr">{MESSAGES.map(([, t]) => <li key={t}>{t}</li>)}</ul>
      <div className="anncView" aria-hidden="true">
        <div className="anncTrack" style={{ "--anncSets": SETS_PER_HALF } as CSSProperties}><Half /><Half /></div>
        <span className="anncStill">{MESSAGES[0][0]}<span>{MESSAGES[0][1]}</span></span>
      </div>
      <button type="button" className="anncX" onClick={close} aria-label="اقفل الشريط">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
      </button>
    </div>
  );
}
