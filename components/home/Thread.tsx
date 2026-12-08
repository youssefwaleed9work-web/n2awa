"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";

const NUM = ["٠١", "٠٢", "٠٣", "٠٤", "٠٥", "٠٦"];

/**
 * The four numbered points of «ليه نقاوة؟» (globals.css, .pts*). One gold hairline runs across the row at the numerals'
 * height; each numeral sits on it, with the section's own green padding either side, so the rule passes behind it.
 * The hairline is drawn as one segment per column, edge to edge, so it reads as a single line and still works when the
 * row wraps to two columns or one.
 * On first reveal the line draws from the start edge over 1.1s (each segment taking its share in turn), each numeral fades
 * in as the line reaches it, and its title and copy rise 16px behind it. Fires once; without JS everything is simply shown.
 */
export default function Thread({ steps }: { steps: [string, string][] }) {
  const ref = useRef<HTMLUListElement>(null);
  const [state, setState] = useState<"static" | "armed" | "on">("static");
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    setState("armed");
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setState("on"); io.disconnect(); } }, { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <ul ref={ref} className={"pts" + (state === "static" ? "" : " armed") + (state === "on" ? " on" : "")} style={{ "--n": steps.length } as CSSProperties}>
      {steps.map(([t, d], i) => (
        <li key={t} className="pt" style={{ "--k": i } as CSSProperties}>
          <span className="ptRule" aria-hidden="true" />
          <span className="ptN" aria-hidden="true">{NUM[i]}</span>
          <b className="ptT">{t}</b>
          <span className="ptD">{d}</span>
        </li>
      ))}
    </ul>
  );
}
