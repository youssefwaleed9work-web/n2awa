"use client";
import { money } from "@/lib/st";
import { FREE_SHIPPING_FROM } from "@/lib/products";
import { useShop } from "@/components/ShopProvider";

export const Arrow = () => (
  <svg className="ar" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M19 12H5"></path><path d="M11 6l-6 6 6 6"></path></svg>
);
export const XIcon = ({ s = 16 }: { s?: number }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"></path></svg>
);

/** Cart lines (on green). `compact`: the checkout summary, where the name and size get the room and the stepper is 28px.
 *  `fresh`: keys of the lines just added, tinted gold for a moment (the drawer, when it opens on an add). */
export function Lines({ compact = false, fresh = [] }: { compact?: boolean; fresh?: string[] }) {
  const { cart, setQty, removeLine, byId } = useShop();
  return (
    <>
      {cart.map((l) => {
        const p = byId(l.id), s = p.sizes[l.w] ?? { label: "", price: 0 };
        return (
          <div key={l.key} className={"ln" + (compact ? " sm" : "") + (fresh.includes(l.key) ? " fresh" : "")}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="lnImg" src={p.img} alt="" />
            <div className="lnTx">
              <span className="lnNm">{p.name}</span>
              <span className="lnSz">{s.label}</span>
              <span className="lnPr">{money(s.price * l.qty)}</span>
            </div>
            <div className="lnStep">
              <button type="button" onClick={() => setQty(l.key, l.qty + 1)} aria-label={"زوّد " + p.name}>+</button>
              <span aria-live="polite">{l.qty.toLocaleString("ar-EG")}</span>
              <button type="button" onClick={() => setQty(l.key, l.qty - 1)} aria-label={"قلّل " + p.name} disabled={l.qty <= 1}>−</button>
            </div>
            <button type="button" className="lnX" onClick={() => removeLine(l.key)} aria-label={"شيل " + p.name + " من السلة"}><XIcon s={compact ? 13 : 16} /></button>
          </div>
        );
      })}
    </>
  );
}

/** «باقي ٢٣٠ ج.م وتوصل لشحن مجاني» with a thin progress bar; «الشحن مجاني ✓» once the subtotal reaches the threshold.
 *  An empty cart shows nothing, unless `always` (the product page). */
export function ShipNudge({ subtotal, always }: { subtotal: number; always?: boolean }) {
  if (subtotal <= 0 && !always) return null;
  const free = subtotal >= FREE_SHIPPING_FROM;
  return (
    <div className={"nudge" + (free ? " free" : "")} role="status">
      <span>{free ? "الشحن مجاني ✓" : `باقي ${money(FREE_SHIPPING_FROM - subtotal)} وتوصل لشحن مجاني`}</span>
      <span className="nudgeBar" aria-hidden="true"><i style={{ transform: `scaleX(${Math.min(1, subtotal / FREE_SHIPPING_FROM)})` }} /></span>
    </div>
  );
}
