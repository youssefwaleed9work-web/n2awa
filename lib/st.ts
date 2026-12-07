import type { CSSProperties } from "react";

/** Turns a CSS declaration string (copied verbatim from the reference design) into a React style object. */
export function st(css: string): CSSProperties {
  const out: Record<string, string> = {};
  let depth = 0, cur = "";
  const parts: string[] = [];
  for (const ch of css) {
    if (ch === "(") depth++;
    if (ch === ")") depth--;
    if (ch === ";" && depth === 0) { parts.push(cur); cur = ""; } else cur += ch;
  }
  parts.push(cur);
  for (const p of parts) {
    const i = p.indexOf(":");
    if (i < 0) continue;
    const k = p.slice(0, i).trim();
    const v = p.slice(i + 1).trim();
    if (!k) continue;
    let key = k;
    if (!k.startsWith("--")) {
      key = k.replace(/^-(webkit|moz|ms)-/, (_, m) => m[0].toUpperCase() + m.slice(1) + "-").replace(/-([a-z])/g, (_, c) => c.toUpperCase());
    }
    out[key] = v;
  }
  return out as CSSProperties;
}

export const money = (n: number) => n.toLocaleString("ar-EG") + " ج.م";
