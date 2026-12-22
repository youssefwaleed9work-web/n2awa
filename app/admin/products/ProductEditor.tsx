"use client";
import { useState, useTransition } from "react";
import { moveProduct, saveProduct } from "../actions";
import type { ProductDoc } from "@/lib/products";
import { productPhoto } from "@/lib/cardImage";

const inp = { width: "100%", padding: 6, boxSizing: "border-box", fontSize: 14 } as const;
const lbl = { display: "block", fontSize: 12, color: "#555", marginBottom: 2 } as const;

export default function ProductEditor({ product, images, first, last }: { product: ProductDoc; images: string[]; first: boolean; last: boolean }) {
  const [f, setF] = useState({
    nameAr: product.nameAr, nameLatin: product.nameLatin, short: product.short, lead: product.lead, notes: product.notes,
    cardImage: productPhoto(product.cardImage), detailImage: productPhoto(product.detailImage), available: product.available !== false,
    isBestSeller: product.isBestSeller === true, bestSellerOrder: product.bestSellerOrder == null ? "" : String(product.bestSellerOrder),
  });
  const [sizes, setSizes] = useState(product.sizes.map((s) => ({ label: s.label, price: String(s.price), compareAt: s.compareAtPrice == null ? "" : String(s.compareAtPrice) })));
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setF((s) => ({ ...s, [k]: e.target.value }));
  const setSize = (i: number, k: "label" | "price" | "compareAt", v: string) => setSizes((a) => a.map((s, j) => (j === i ? { ...s, [k]: v } : s)));

  const save = () => start(async () => {
    setMsg(null);
    const r = await saveProduct({ id: product.id, ...f, bestSellerOrder: f.bestSellerOrder.trim() === "" ? null : Number(f.bestSellerOrder),
      sizes: sizes.map((s) => ({ label: s.label, price: Number(s.price), compareAtPrice: s.compareAt.trim() === "" ? null : Number(s.compareAt) })) });
    setMsg(r.ok ? { ok: true, text: "اتحفظ ✓" } : { ok: false, text: r.error ?? "حصل خطأ" });
  });

  return (
    <section style={{ background: "#fff", padding: 16, marginBottom: 14, border: "1px solid #ddd", opacity: f.available ? 1 : 0.75 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10, gap: 8, flexWrap: "wrap" }}>
        <b>{product.order}. {product.nameAr} <code style={{ fontWeight: 400, color: "#777" }}>{product.id}</code></b>
        <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
          <form action={moveProduct}><input type="hidden" name="id" value={product.id} /><input type="hidden" name="dir" value="up" /><button disabled={first} style={{ cursor: "pointer" }} title="Move up">↑</button></form>
          <form action={moveProduct}><input type="hidden" name="id" value={product.id} /><input type="hidden" name="dir" value="down" /><button disabled={last} style={{ cursor: "pointer" }} title="Move down">↓</button></form>
          <label style={{ marginInlineStart: 12 }}><input type="checkbox" checked={f.available} onChange={(e) => setF((s) => ({ ...s, available: e.target.checked }))} /> available</label>
          <label style={{ marginInlineStart: 12 }}><input type="checkbox" checked={f.isBestSeller} onChange={(e) => setF((s) => ({ ...s, isBestSeller: e.target.checked }))} /> best seller</label>
          <label title="Position in «الأكثر مبيعاً» on the home page (needs at least 4 best sellers)">order <input style={{ ...inp, width: 56, display: "inline-block" }} type="number" min={1} dir="ltr" value={f.bestSellerOrder} onChange={set("bestSellerOrder")} /></label>
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 10 }}>
        <div><label style={lbl}>nameAr</label><input style={inp} value={f.nameAr} onChange={set("nameAr")} /></div>
        <div><label style={lbl}>nameLatin</label><input style={inp} dir="ltr" value={f.nameLatin} onChange={set("nameLatin")} /></div>
        <div style={{ gridColumn: "1 / -1" }}><label style={lbl}>short</label><input style={inp} value={f.short} onChange={set("short")} /></div>
        <div style={{ gridColumn: "1 / -1" }}><label style={lbl}>lead</label><textarea style={inp} rows={3} value={f.lead} onChange={set("lead")} /></div>
        <div style={{ gridColumn: "1 / -1" }}><label style={lbl}>notes</label><input style={inp} value={f.notes} onChange={set("notes")} /></div>
        <div><label style={lbl}>cardImage (home row + grid)</label>
          <select style={inp} value={f.cardImage} onChange={set("cardImage")}>{images.map((i) => <option key={i}>{i}</option>)}</select>
          {/* eslint-disable-next-line @next/next/no-img-element */}<img src={f.cardImage} alt="" style={{ width: 64, height: 64, objectFit: "cover", marginTop: 4 }} /></div>
        <div><label style={lbl}>detailImage (product page)</label>
          <select style={inp} value={f.detailImage} onChange={set("detailImage")}>{images.map((i) => <option key={i}>{i}</option>)}</select>
          {/* eslint-disable-next-line @next/next/no-img-element */}<img src={f.detailImage} alt="" style={{ width: 64, height: 64, objectFit: "cover", marginTop: 4 }} /></div>
      </div>
      <div style={{ marginTop: 12 }}>
        <label style={lbl}>sizes (label · price EGP · previous price EGP, only if there was a real one — leave empty for no discount)</label>
        {sizes.map((s, i) => (
          <div key={i} style={{ display: "flex", gap: 6, marginBottom: 6 }}>
            <input style={{ ...inp, flex: 1 }} value={s.label} onChange={(e) => setSize(i, "label", e.target.value)} placeholder="٩٠٠ جم (علبة خشب)" />
            <input style={{ ...inp, width: 90 }} type="number" min={1} dir="ltr" value={s.price} onChange={(e) => setSize(i, "price", e.target.value)} aria-label="price" />
            <input style={{ ...inp, width: 90 }} type="number" min={1} dir="ltr" value={s.compareAt} onChange={(e) => setSize(i, "compareAt", e.target.value)} placeholder="—" aria-label="compareAtPrice" />
            <button type="button" onClick={() => setSizes((a) => a.filter((_, j) => j !== i))} style={{ cursor: "pointer" }} title="Remove size">✕</button>
          </div>
        ))}
        <button type="button" onClick={() => setSizes((a) => [...a, { label: "", price: "", compareAt: "" }])} style={{ cursor: "pointer" }}>+ add size</button>
      </div>
      <div style={{ marginTop: 12, display: "flex", gap: 12, alignItems: "center" }}>
        <button type="button" onClick={save} disabled={pending} style={{ padding: "8px 18px", cursor: "pointer", background: "#1F3B2D", color: "#fff", border: 0 }}>{pending ? "…" : "Save"}</button>
        {msg && <span style={{ color: msg.ok ? "#1d6b3a" : "#8a2e1f" }}>{msg.text}</span>}
      </div>
    </section>
  );
}
