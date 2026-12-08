"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";

/**
 * The «ليه نقاوة؟» spread (globals.css, .cr* / .pts*). This component arms the reveal for the whole section: once the list
 * comes into view the photo settles from 1.05 to 1, the rows rise in 90ms apart, and each row's hairline draws from the
 * start (right) edge. Fires once; without JS everything is simply shown (the hidden state is only armed after mount).
 */
export default function Thread({ steps }: { steps: [string, string][] }) {
  const ref = useRef<HTMLUListElement>(null);
  const [state, setState] = useState<"static" | "armed" | "on">("static");
  useEffect(() => {
    const el = ref.current;
    const sec = el?.closest(".cr");
    if (!el || !sec || typeof IntersectionObserver === "undefined") return;
    setState("armed"); sec.classList.add("armed");
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setState("on"); sec.classList.add("on"); io.disconnect(); }
    }, { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <ul ref={ref} className={"pts" + (state === "static" ? "" : " armed") + (state === "on" ? " on" : "")}>
      {steps.map(([t, d], i) => (
        <li key={t} className="pt" style={{ "--k": i } as CSSProperties}>
          <span className="ptRule" aria-hidden="true" />
          <b className="ptT">{t}</b>
          <span className="ptD">{d}</span>
        </li>
      ))}
    </ul>
  );
}
