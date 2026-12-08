"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";

/**
 * Four points as a divided row (globals.css, .pts*). Desktop: four columns, vertical hairlines between them. ≤760px: a list with
 * horizontal hairlines. No numbers, no icons: the structure is the rules. On first reveal the dividers draw (.9s, 120ms apart,
 * in reading order) and each column's text fades up 150ms behind its own divider. Fires once; without JS everything is
 * simply shown (the hidden state is only armed after mount).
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
    <ul ref={ref} className={"pts" + (state === "static" ? "" : " armed") + (state === "on" ? " on" : "")}>
      {steps.map(([t, d], i) => (
        <li key={t} className="pt" style={{ "--k": i } as CSSProperties}>
          {i > 0 && <span className="ptRule" aria-hidden="true" />}
          <b className="ptT">{t}</b>
          <span className="ptD">{d}</span>
        </li>
      ))}
    </ul>
  );
}
