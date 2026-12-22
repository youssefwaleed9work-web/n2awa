import { money } from "@/lib/st";
import { discountPct, type Size } from "@/lib/products";

/** The previous price, struck through, before the current one. Nothing unless /admin holds a real, higher previous price. */
export function Was({ s }: { s?: Size }) {
  if (!discountPct(s)) return null;
  return <s className="was"><span className="qSr">كان </span>{money(s!.compareAtPrice!)}</s>;
}

/** «−١٢٪», in the card's top corner; worked out from the same two prices the card shows. */
export function SaleBadge({ s }: { s?: Size }) {
  const pct = discountPct(s);
  if (!pct) return null;
  return <span className="saleTag" aria-label={`خصم ${pct.toLocaleString("ar-EG")}٪`}>−{pct.toLocaleString("ar-EG")}٪</span>;
}
