"use client";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import { money } from "@/lib/st";
import { useShop } from "@/components/ShopProvider";
import { useScrollLock } from "@/lib/scrollLock";
import { useModal } from "@/lib/useModal";
import { XIcon } from "@/components/CartBits";
import { Was } from "@/components/Price";
import type { Product } from "@/lib/products";

const ADDED_MS = 1600;

/**
 * «أضف للسلة» on a product card (the /products grid, the home best sellers, the product page related strip). One size: adds it at quantity 1 straight away. More than one: opens the size picker.
 * Either way the cart drawer then opens over the page (ShopProvider.addPicks); the label still reads «اتضاف للسلة ✓» for a
 * moment so the button itself confirms it was this one.
 */
export default function CardAdd({ p, className = "btn btn-gold pAdd" }: { p: Product; className?: string }) {
  const { addPicks } = useShop();
  const [picking, setPicking] = useState(false);
  const [added, setAdded] = useState(false);
  const t = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(t.current), []);
  const flash = () => { setAdded(true); clearTimeout(t.current); t.current = setTimeout(() => setAdded(false), ADDED_MS); };

  const onClick = () => {
    if (!p.sizes.length) return;
    if (p.sizes.length === 1) { addPicks(p.id, [1]); flash(); }
    else setPicking(true);
  };

  return (
    <>
      <button type="button" className={className} onClick={onClick} disabled={!p.sizes.length} aria-haspopup={p.sizes.length > 1 ? "dialog" : undefined}>
        <span aria-live="polite">{added ? "اتضاف للسلة ✓" : "أضف للسلة"}</span>
      </button>
      {picking && createPortal(
        <SizePicker p={p} onClose={() => setPicking(false)} onAdd={(picks) => { setPicking(false); addPicks(p.id, picks); flash(); }} />,
        document.body,
      )}
    </>
  );
}

/** Desktop: centred modal (max 420px). ≤699px: bottom sheet. Styles in globals.css (.szp*); rows reuse the detail page's .pdxSize. */
function SizePicker({ p, onClose, onAdd }: { p: Product; onClose: () => void; onAdd: (picks: number[]) => void }) {
  const [sel, setSel] = useState(0);
  const [qty, setQty] = useState(1);
  const sheet = useRef<HTMLDivElement>(null);
  useScrollLock(true);
  useModal(sheet, onClose);

  // radio group keys: arrows move the selection (RTL: ← is "next")
  const onKey = (e: KeyboardEvent) => {
    const n = p.sizes.length;
    let d = 0;
    if (e.key === "ArrowDown" || e.key === "ArrowLeft") d = 1;
    else if (e.key === "ArrowUp" || e.key === "ArrowRight") d = -1;
    if (!d) return;
    e.preventDefault();
    const next = (sel + d + n) % n;
    setSel(next);
    sheet.current?.querySelectorAll<HTMLElement>('[role="radio"]')[next]?.focus();
  };

  const price = p.sizes[sel]?.price ?? 0;
  const add = () => onAdd(p.sizes.map((_, i) => (i === sel ? qty : 0)));

  return (
    <div className="szp">
      <div className="szpScrim" onClick={onClose} aria-hidden="true" />
      <div ref={sheet} className="szpSheet" role="dialog" aria-modal="true" aria-labelledby={"szp-" + p.id} tabIndex={-1}>
        <button type="button" className="szpX" onClick={onClose} aria-label="إغلاق"><XIcon s={15} /></button>
        <div className="szpHead">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="szpImg" src={p.img} alt="" width={72} height={72} />
          <h2 id={"szp-" + p.id} className="szpName">{p.name}</h2>
        </div>
        <div className="pdxLabel" id={"szpL-" + p.id}>اختار الحجم</div>
        <div className="szpList" role="radiogroup" aria-labelledby={"szpL-" + p.id} onKeyDown={onKey}>
          {p.sizes.map((s, i) => (
            <button
              key={s.label + i} type="button" role="radio" aria-checked={sel === i} tabIndex={sel === i ? 0 : -1}
              className={"pdxSize szpRow" + (sel === i ? " on" : "")} onClick={() => setSel(i)}
              data-autofocus={sel === i ? "" : undefined}
            >
              <span className="szpDot" aria-hidden="true" />
              <span className="nm">{s.label}</span>
              <span className="pr"><Was s={s} />{money(s.price)}</span>
            </button>
          ))}
        </div>
        <div className="szpQty">
          <span className="szpQtyL">الكمية</span>
          <span className="pdxStep">
            <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} disabled={qty <= 1} aria-label="أقل">–</button>
            <span className="q" aria-live="polite">{qty.toLocaleString("ar-EG")}</span>
            <button type="button" onClick={() => setQty((q) => Math.min(99, q + 1))} aria-label="أكتر">+</button>
          </span>
        </div>
        <button type="button" className="pdxB pdxMain szpAdd" onClick={add}>
          <span>أضف للسلة · {money(price * qty)}</span>
        </button>
      </div>
    </div>
  );
}
