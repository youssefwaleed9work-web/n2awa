"use client";
import { useEffect } from "react";

/** Opens the print dialog once the page (and its fonts) are ready; the button covers browsers that block the automatic call. */
export default function PrintButton() {
  useEffect(() => {
    let done = false;
    const go = () => { if (!done) { done = true; window.print(); } };
    const t = setTimeout(go, 1500); // fallback if fonts never report ready
    document.fonts?.ready.then(() => setTimeout(go, 150)).catch(() => {});
    return () => { done = true; clearTimeout(t); };
  }, []);
  return <button type="button" className="adBtn primary" onClick={() => window.print()}>طباعة</button>;
}
