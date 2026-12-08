"use client";
import { useRef, useState, type ReactNode } from "react";
import { money } from "@/lib/st";
import { DELIVERY_NOTE, PHONE_RE, PHONE_RULE, latinDigits } from "@/lib/contact";
import { useShop, type Checkout } from "@/components/ShopProvider";
import { Arrow, Lines, ShipNudge } from "@/components/CartBits";

/**
 * Checkout (globals.css, .co*).
 * Desktop: form | green summary. The summary column is sticky, so the totals and «تأكيد الطلب» follow the form down.
 * ≤900px: a one-line collapsed summary at the top («١ قطعة · ١٥٤ ج.م» + chevron), the form, then a bar pinned to the bottom
 * of the screen with the total and «تأكيد الطلب».
 * Fields validate when the customer leaves them; pressing confirm on an incomplete form scrolls to and focuses the first
 * field that still needs something, instead of only printing an error.
 */

type Req = "name" | "phone" | "address";
const ORDER: Req[] = ["name", "phone", "address"];

function check(f: Checkout): Partial<Record<Req, string>> {
  const e: Partial<Record<Req, string>> = {};
  if (!f.name.trim()) e.name = "اكتب اسمك عشان نعرف نكلمك";
  const ph = latinDigits(f.phone).replace(/[\s-]/g, "");
  if (!ph) e.phone = "اكتب رقم موبايلك";
  else if (!PHONE_RE.test(ph)) e.phone = PHONE_RULE;
  if (!f.address.trim()) e.address = "اكتب العنوان بالتفصيل عشان المندوب يوصلك";
  return e;
}

const n = (x: number) => x.toLocaleString("ar-EG");

function Field({ id, label, req, error, wide, children }: { id: string; label: string; req?: boolean; error?: string; wide?: boolean; children: ReactNode }) {
  return (
    <div className={"coF" + (wide ? " wide" : "") + (error ? " bad" : "")}>
      <label htmlFor={id}>
        {label}
        {req ? <span className="coReq" aria-hidden="true">*</span> : <span className="coOpt">(اختياري)</span>}
      </label>
      {children}
      <p className="coErr" id={id + "-err"} aria-live="polite">{error}</p>
    </div>
  );
}

function Totals() {
  const { cartTotal, ship } = useShop();
  return (
    <div className="coTot">
      <div><span>المنتجات</span><span>{money(cartTotal)}</span></div>
      <div><span>الشحن</span><span>{ship ? money(ship) : cartTotal ? "مجاني" : "—"}</span></div>
      <div className="g"><span>الإجمالي</span><span className="v">{money(cartTotal + ship)}</span></div>
    </div>
  );
}

export default function CheckoutView() {
  const { cart, cartCount, cartTotal, ship, form, setForm, err, sending, placeOrder, goShop } = useShop();
  const [touched, setTouched] = useState<Partial<Record<Req, boolean>>>({});
  const [open, setOpen] = useState(false);
  const refs = { name: useRef<HTMLInputElement>(null), phone: useRef<HTMLInputElement>(null), address: useRef<HTMLInputElement>(null) };
  const errs = check(form);
  const shown = (k: Req) => (touched[k] ? errs[k] : undefined);
  const blur = (k: Req) => () => setTouched((t) => ({ ...t, [k]: true }));
  const aria = (k: Req) => ({ "aria-required": true, "aria-invalid": !!shown(k), "aria-describedby": `co-${k}-err` });
  const empty = cart.length === 0;
  const total = cartTotal + ship;

  const confirm = () => {
    if (sending || empty) return;
    const first = ORDER.find((k) => errs[k]);
    if (first) {
      setTouched({ name: true, phone: true, address: true });
      const el = refs[first].current;
      if (el) { el.scrollIntoView({ behavior: "smooth", block: "center" }); el.focus({ preventScroll: true }); }
      return;
    }
    void placeOrder();
  };

  const missing = ORDER.filter((k) => errs[k]).length;
  const confirmBtn = (tone: "btn-gold" | "btn-green") => (
    <button type="button" className={"btn coGo " + tone} onClick={confirm} disabled={sending || empty} aria-busy={sending}>
      {sending ? "بنبعت الطلب…" : "تأكيد الطلب"}{!sending && <Arrow />}
    </button>
  );
  const errBox = err ? <div role="alert" className="coSendErr">{err}</div> : null;

  return (
    <div role="dialog" aria-modal="true" aria-label="إتمام الطلب" className="co">
      <div className="coIn">
        <div className="coMain">
          <div className="coTop">
            <span className="coLogo">نَقَــاوَة</span>
            <button type="button" className="coBack" onClick={goShop}>كمّل تسوّق</button>
          </div>

          {/* ≤900px: the order, collapsed to one line, before the form */}
          <div className="coSum">
            <button type="button" className="coSumBtn" aria-expanded={open} aria-controls="coSumBody" onClick={() => setOpen((o) => !o)}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4.5 8.5h15l-1.1 11.2a1.5 1.5 0 0 1-1.5 1.3H7.1a1.5 1.5 0 0 1-1.5-1.3z"></path><path d="M8.5 8.5V7a3.5 3.5 0 0 1 7 0v1.5"></path></svg>
              <span className="coSumTx">{empty ? "السلة فاضية" : `${n(cartCount)} قطعة · ${money(total)}`}</span>
              <span className="coSumMore">{open ? "اخفي الطلب" : "شوف الطلب"}</span>
              <svg className="coChev" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
            </button>
            <div id="coSumBody" className="coSumBody" hidden={!open}>
              <Lines compact />
              <button type="button" className="coAdd" onClick={goShop}>+ أضف منتج تاني</button>
              <ShipNudge subtotal={cartTotal} />
              <Totals />
            </div>
          </div>

          <div className="coHead">
            <span>CHECKOUT</span>
            <h2>إتمام الطلب</h2>
            <p className="coLegend"><span className="coReq" aria-hidden="true">*</span> خانات لازم تتملي</p>
          </div>

          <form className="coForm" noValidate onSubmit={(e) => { e.preventDefault(); confirm(); }}>
            <fieldset className="coGrp">
              <legend><span>بيانات التواصل</span><i>CONTACT</i></legend>
              <div className="coGrid">
                <Field id="co-name" label="الاسم بالكامل" req error={shown("name")}>
                  <input ref={refs.name} id="co-name" className="fld" type="text" name="name" autoComplete="name" enterKeyHint="next"
                    value={form.name} onChange={(e) => setForm({ name: e.target.value })} onBlur={blur("name")} {...aria("name")} />
                </Field>
                <Field id="co-phone" label="رقم الموبايل" req error={shown("phone")}>
                  <input ref={refs.phone} id="co-phone" className="fld" type="tel" name="tel" inputMode="numeric" autoComplete="tel" enterKeyHint="next"
                    placeholder="01xxxxxxxxx" dir="ltr" maxLength={16} style={{ textAlign: "right" }}
                    value={form.phone} onChange={(e) => setForm({ phone: latinDigits(e.target.value) })} onBlur={blur("phone")} {...aria("phone")} />
                </Field>
              </div>
            </fieldset>
            <fieldset className="coGrp">
              <legend><span>عنوان التوصيل</span><i>DELIVERY</i></legend>
              <div className="coGrid">
                <Field id="co-gov" label="المحافظة" req>
                  <select id="co-gov" className="fld" name="address-level1" autoComplete="address-level1" value={form.governorate} onChange={(e) => setForm({ governorate: e.target.value })}>
                    <option>القاهرة</option><option>الجيزة</option><option>الإسكندرية</option><option>محافظة تانية</option>
                  </select>
                </Field>
                <Field id="co-area" label="المنطقة">
                  <input id="co-area" className="fld" type="text" name="address-level2" autoComplete="address-level2" enterKeyHint="next" placeholder="مثلاً: مدينة نصر"
                    value={form.area} onChange={(e) => setForm({ area: e.target.value })} />
                </Field>
                <Field id="co-address" label="العنوان بالتفصيل" req wide error={shown("address")}>
                  <input ref={refs.address} id="co-address" className="fld" type="text" name="address-line1" autoComplete="address-line1" enterKeyHint="next"
                    placeholder="الشارع، رقم العمارة، الدور، الشقة"
                    value={form.address} onChange={(e) => setForm({ address: e.target.value })} onBlur={blur("address")} {...aria("address")} />
                </Field>
                <Field id="co-notes" label="ملاحظات للمندوب" wide>
                  <input id="co-notes" className="fld" type="text" name="notes" autoComplete="off" enterKeyHint="done"
                    value={form.notes} onChange={(e) => setForm({ notes: e.target.value })} />
                </Field>
              </div>
            </fieldset>
            <div className="coPay">
              <span>الدفع عند الاستلام</span>
              <span>الدفع بعد ما نكلمك ونأكد الطلب.</span>
            </div>
          </form>

          {/* ≤900px: pinned to the bottom of the screen */}
          <div className="coBar">
            {errBox}
            <div className="coBarRow">
              <div className="coBarTot"><span>الإجمالي</span><b>{money(total)}</b></div>
              {confirmBtn("btn-green")}
            </div>
            <p className="coShipNote">{DELIVERY_NOTE}</p>
          </div>
        </div>

        <aside className="coSide" aria-label="طلبك">
          <div className="coSideIn">
            <div className="coSideHead"><span>YOUR ORDER</span><span>{n(cartCount)} قطعة</span></div>
            {empty && (
              <div className="coEmpty"><span>السلة فاضية</span><button type="button" onClick={goShop}>اختار من منتجاتنا</button></div>
            )}
            <div className="coLines"><Lines compact /></div>
            {!empty && <button type="button" className="coAdd" onClick={goShop}>+ أضف منتج تاني</button>}
            <ShipNudge subtotal={cartTotal} />
            <Totals />
            {errBox}
            {confirmBtn("btn-gold")}
            <p className="coShipNote">{DELIVERY_NOTE}</p>
            {missing > 0 && Object.values(touched).some(Boolean) && <p className="coLeft">باقي {missing === 1 ? "خانة واحدة" : missing === 2 ? "خانتين" : n(missing) + " خانات"} لازم تتملي</p>}
          </div>
        </aside>
      </div>
    </div>
  );
}
