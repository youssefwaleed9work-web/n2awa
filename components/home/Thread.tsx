"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";

/**
 * Four steps on one gold hairline (globals.css, .thr*). Desktop: horizontal, the line through the numerals. ≤760px: vertical,
 * down the start (right) edge. On first reveal the line draws from the start edge (1.1s), then each node fills and its step
 * fades up, 200ms apart. Fires once. Without JS everything is simply shown (the hidden state is only armed after mount).
 */
export default function Thread({ steps }: { steps: [string, string][] }) {
  const ref = useRef<HTMLOListElement>(null);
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
    <ol ref={ref} className={"thr" + (state === "static" ? "" : " armed") + (state === "on" ? " on" : "")}>
      <span className="thrLine" aria-hidden="true" />
      {steps.map(([t, d], i) => (
        <li key={t} className="thrStep" style={{ "--k": i } as CSSProperties}>
          <span className="thrTop">
            <span className="thrNode" aria-hidden="true" />
            <span className="thrNum" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
          </span>
          <b className="thrT">{t}</b>
          <span className="thrD">{d}</span>
        </li>
      ))}
    </ol>
  );
}
