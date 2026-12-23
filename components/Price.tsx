import { money } from "@/lib/st";
import { discountPct, type Size } from "@/lib/products";

/** The previous price, struck through, before the current one. Nothing unless /admin holds a real, higher previous price. */
export function Was({ s }: { s?: Size }) {
  if (!discountPct(s)) return null;
  return <s className="was"><span className="qSr">كان </span>{money(s!.compareAtPrice!)}</s>;
}

/** «−١٢٪», worked out from the same two prices shown with it. In the card's top corner; `inline`: after a size's name. */
export function SaleBadge({ s, inline }: { s?: Size; inline?: boolean }) {
  const pct = discountPct(s);
  if (!pct) return null;
  return <span className={"saleTag" + (inline ? " inline" : "")} aria-label={`خصم ${pct.toLocaleString("ar-EG")}٪`}>−{pct.toLocaleString("ar-EG")}٪</span>;
}
