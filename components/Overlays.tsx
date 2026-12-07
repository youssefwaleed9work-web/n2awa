"use client";
import Link from "next/link";
import { st, money } from "@/lib/st";
import { useShop } from "@/components/ShopProvider";

const Arrow = () => (
  <svg className="ar" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M19 12H5"></path><path d="M11 6l-6 6 6 6"></path></svg>
);
const XIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"></path></svg>
);
const Logo30 = (c: string) => st(`font-family: Amiri, serif; font-weight: 700; font-size: 30px; color: ${c}`);

function Lines() {
  const { cart, setQty, removeLine, byId } = useShop();
  return (
    <>
      {cart.map((l) => {
        const p = byId(l.id), s = p.sizes[l.w] ?? { label: "", price: 0 };
        return (
          <div key={l.key} style={st("display: flex; gap: 14px; align-items: center; padding: 16px 0; border-bottom: 1px solid rgba(245,240,230,0.12)")}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="mask" src={p.img} alt="" style={st("width: 72px; height: 72px; object-fit: cover; display: block; flex: none")} />
            <div style={st("flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 4px")}>
              <span style={st("font-family: Amiri, serif; font-size: 22px; line-height: 1.2")}>{p.name}</span>
              <span style={st("font-size: 13px; color: #A9B5AD")}>{s.label} × {l.qty} · {money(s.price * l.qty)}</span>
            </div>
            <div style={st("display: flex; align-items: center; border: 1px solid rgba(245,240,230,0.3)")}>
              <button type="button" onClick={() => setQty(l.key, l.qty + 1)} aria-label="زوّد" style={st("cursor: pointer; width: 36px; height: 36px; background: none; border: none; color: #F5F0E6; font-size: 18px")}>+</button>
              <span style={st("min-width: 30px; text-align: center; font-size: 15px; color: #F5F0E6")} aria-live="polite">{l.qty}</span>
              <button type="button" onClick={() => setQty(l.key, l.qty - 1)} aria-label="قلّل" style={st("cursor: pointer; width: 36px; height: 36px; background: none; border: none; color: #F5F0E6; font-size: 18px")}>−</button>
            </div>
            <button type="button" onClick={() => removeLine(l.key)} aria-label="شيل من السلة" style={st("cursor: pointer; width: 36px; height: 36px; background: none; border: none; color: #A9B5AD")}><XIcon /></button>
          </div>
        );
      })}
    </>
  );
}

function Menu() {
  const { setMenu } = useShop();
  const close = () => setMenu(false);
  const items: [string, string][] = [["/#products", "التمور"], ["/#about", "ليه نقاوة"], ["/#craft", "رحلتنا"], ["/#contact", "هدايا الشركات"]];
  const it = (i: number, c: string, last: boolean) => st(`--i: ${i}; font-family: Amiri, serif; font-size: 40px; color: ${c}; padding: 10px 0${last ? "" : "; border-bottom: 1px solid rgba(245,240,230,0.1)"}`);
  return (
    <div role="dialog" aria-modal="true" aria-label="القائمة" style={st("position: fixed; inset: 0; z-index: 90; background: #1F3B2D; color: #F5F0E6; display: flex; flex-direction: column; padding: 22px 24px 40px; animation: dIn .35s both")}>
      <div style={st("display: flex; justify-content: space-between; align-items: center")}>
        <span style={st("font-family: Amiri, serif; font-weight: 700; font-size: 30px; color: #D4B98A")}>نَقَــاوَة</span>
        <button type="button" onClick={close} aria-label="اقفل القائمة" style={st("cursor: pointer; width: 44px; height: 44px; border-radius: 50%; border: 1px solid rgba(245,240,230,0.3); background: none; color: #F5F0E6; display: flex; align-items: center; justify-content: center")}><XIcon /></button>
      </div>
      <nav style={st("flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 8px")}>
        {items.map(([h, t], i) => <Link key={h} href={h} onClick={close} className="mItem" style={it(i, "#F5F0E6", false)}>{t}</Link>)}
        <Link href="/#order" onClick={close} className="mItem" style={it(4, "#D4B98A", true)}>اطلب عرض سعر</Link>
        <Link href="/admin" prefetch={false} onClick={close} className="mItem" style={st("--i: 5; display: inline-flex; align-items: center; gap: 10px; margin-top: 14px; padding: 18px 0 4px; border-top: 1px solid rgba(245,240,230,0.1); font-size: 15px; color: #A9B5AD")}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="3.6"></circle><path d="M4.8 20.5c.9-3.7 3.8-5.9 7.2-5.9s6.3 2.2 7.2 5.9"></path></svg>
          لوحة التحكم
        </Link>
      </nav>
      <span style={st("font-size: 14px; color: #A9B5AD")} dir="ltr">0101 234 5678 · hello@naqawa.com</span>
    </div>
  );
}

function CartDrawer() {
  const { cart, cartCount, cartTotal, closeCart, justAdded, goCheckout } = useShop();
  return (
    <div style={st("position: fixed; inset: 0; z-index: 60")}>
      <button type="button" onClick={closeCart} aria-label="اقفل السلة" style={st("position: absolute; inset: 0; width: 100%; border: none; background: rgba(10,20,15,0.55); cursor: pointer; animation: dIn .3s both")}></button>
      <div role="dialog" aria-modal="true" aria-label="السلة" style={st("position: absolute; top: 0; bottom: 0; left: 0; width: min(440px, 100%); background: #1F3B2D; color: #F5F0E6; display: flex; flex-direction: column; animation: drawerIn .45s cubic-bezier(.2,.7,.2,1) both")}>
        <div style={st("display: flex; justify-content: space-between; align-items: center; padding: 24px 28px; border-bottom: 1px solid rgba(245,240,230,0.12)")}>
          <span style={st("font-family: Amiri, serif; font-size: 28px")}>السلة <span style={st("font-family: 'IBM Plex Sans Arabic', sans-serif; font-size: 14px; color: #A9B5AD")}>({cartCount})</span></span>
          <button type="button" onClick={closeCart} aria-label="اقفل" style={st("cursor: pointer; width: 44px; height: 44px; border-radius: 50%; border: 1px solid rgba(245,240,230,0.3); background: none; color: #F5F0E6; display: flex; align-items: center; justify-content: center")}><XIcon /></button>
        </div>
        {justAdded && <div style={st("margin: 18px 28px 0; padding: 12px 16px; background: rgba(212,185,138,0.12); color: #D4B98A; font-size: 14px")}>اتضاف للسلة ✓</div>}
        <div style={st("flex: 1; overflow-y: auto; direction: ltr")}><div style={st("direction: rtl; padding: 8px 28px")}>
          {cart.length === 0 && <p style={st("margin: 30px 0; font-family: Amiri, serif; font-size: 24px")}>السلة فاضية</p>}
          <Lines />
        </div></div>
        <div style={st("padding: 22px 28px 28px; border-top: 1px solid rgba(245,240,230,0.12); display: flex; flex-direction: column; gap: 12px")}>
          <div style={st("display: flex; justify-content: space-between; align-items: baseline")}><span style={st("color: #C9D2CB")}>الإجمالي</span><span style={st("font-family: Amiri, serif; font-size: 28px; color: #D4B98A")}>{money(cartTotal)}</span></div>
          <button type="button" className="btn btn-gold" onClick={goCheckout} style={st("width: 100%")}>إتمام الطلب<Arrow /></button>
          <button type="button" onClick={closeCart} style={st("cursor: pointer; min-height: 48px; background: none; border: 1px solid rgba(245,240,230,0.35); color: #F5F0E6; font-size: 15px; font-family: inherit")}>كمّل تسوّق</button>
        </div>
      </div>
    </div>
  );
}

function Thanks() {
  const { thanksSub, dismissThanks } = useShop();
  return (
    <div role="status" aria-live="polite" style={st("position: fixed; inset: 0; z-index: 80; display: flex; align-items: center; justify-content: center; padding: 24px")}>
      <button type="button" onClick={dismissThanks} aria-label="اقفل" style={st("position: absolute; inset: 0; width: 100%; border: none; cursor: pointer; background: rgba(10,22,16,0.55); backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px); animation: dIn .4s both")}></button>
      <div style={st("position: relative; width: min(460px, 100%); background: #1F3B2D; color: #F5F0E6; border: 1px solid rgba(212,185,138,0.45); padding: 48px 36px 40px; display: flex; flex-direction: column; align-items: center; text-align: center; gap: 14px; overflow: hidden; box-shadow: 0 40px 80px -30px rgba(0,0,0,.6); animation: popIn .7s cubic-bezier(.2,.9,.25,1.15) both")}>
        <svg width="76" height="76" viewBox="0 0 76 76" fill="none" aria-hidden="true"><circle cx="38" cy="38" r="35" stroke="#D4B98A" strokeWidth="1.5" className="drawC"></circle><path d="M24 39l10 10 19-21" stroke="#D4B98A" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="drawK"></path></svg>
        <span style={st("font-family: 'Cormorant Garamond', serif; letter-spacing: 8px; font-size: 13px; color: #D4B98A; margin-top: 8px; animation: upIn .6s .5s both")}>THANK YOU</span>
        <p style={st("margin: 0; font-family: Amiri, serif; font-size: 34px; line-height: 1.4; animation: upIn .6s .65s both")}>وصلنا طلبك.<br />شكرًا لثقتك في نقاوة.</p>
        <span style={st("font-size: 14px; color: #C9D2CB; animation: upIn .6s .8s both")}>{thanksSub}</span>
        <span style={st("position: absolute; bottom: 0; right: 0; height: 2px; width: 100%; background: #D4B98A; transform-origin: right; animation: drain 4s linear both")}></span>
      </div>
    </div>
  );
}

const grpHead = (t: string, en: string) => (
  <div style={st("display: flex; align-items: baseline; justify-content: space-between; gap: 12px")}><h3 style={st("margin: 0; font-family: Amiri, serif; font-weight: 700; font-size: 26px; color: #1F3B2D")}>{t}</h3><span style={st("font-family: 'Cormorant Garamond', serif; letter-spacing: 4px; font-size: 12px; color: #7A6134")}>{en}</span></div>
);
const lab = "display: flex; flex-direction: column; gap: 8px; font-size: 13px; color: #5C625C";
const grp = "display: flex; flex-direction: column; gap: 22px; padding: 34px 0; border-top: 1px solid #E3DACB";
const grid = "display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 18px";

function CheckoutView() {
  const { cart, cartCount, cartTotal, ship, closeView, form, setForm, err, sending, placeOrder } = useShop();
  const shipTxt = ship ? money(ship) : cartTotal ? "مجاني" : "—";
  return (
    <div role="dialog" aria-modal="true" aria-label="إتمام الطلب" style={st("direction: ltr; position: fixed; inset: 0; z-index: 50; background: #F5F0E6; color: #1F2A24; overflow-y: auto; animation: dIn .4s ease both")}>
      <div style={st("direction: rtl; min-height: 100%; display: flex; flex-wrap: wrap")}>
        <div style={st("flex: 1.45 1 520px; min-width: 0; padding: 30px clamp(20px, 5vw, 80px) 72px")}>
          <div style={st("display: flex; justify-content: space-between; align-items: center; gap: 16px")}>
            <span style={Logo30("#1F3B2D")}>نَقَــاوَة</span>
            <a href="#products" onClick={closeView} style={st("display: inline-flex; align-items: center; min-height: 44px; border-bottom: 1px solid #1F3B2D; color: #1F3B2D; font-size: 14px")}>كمّل تسوّق</a>
          </div>
          <div style={st("padding: 56px 0 30px; display: flex; flex-direction: column; gap: 6px")}>
            <span style={st("font-family: 'Cormorant Garamond', serif; letter-spacing: 6px; font-size: 13px; color: #7A6134")}>CHECKOUT</span>
            <h2 style={st("margin: 0; font-family: Amiri, serif; font-weight: 400; font-size: clamp(40px, 4.6vw, 58px); line-height: 1.2; color: #1F3B2D")}>إتمام الطلب</h2>
          </div>
          <form style={st("display: flex; flex-direction: column")} onSubmit={(e) => e.preventDefault()}>
            <div style={st(grp)}>
              {grpHead("بيانات التواصل", "CONTACT")}
              <div style={st(grid)}>
                <label style={st(lab)}>الاسم بالكامل<input className="fld" type="text" autoComplete="name" value={form.name} onChange={(e) => setForm({ name: e.target.value })} /></label>
                <label style={st(lab)}>رقم الموبايل<input className="fld" type="tel" inputMode="numeric" autoComplete="tel" placeholder="01xxxxxxxxx" dir="ltr" style={st("text-align: right")} value={form.phone} onChange={(e) => setForm({ phone: e.target.value })} /></label>
              </div>
            </div>
            <div style={st(grp)}>
              {grpHead("عنوان التوصيل", "DELIVERY")}
              <div style={st(grid)}>
                <label style={st(lab)}>المحافظة<select className="fld" value={form.governorate} onChange={(e) => setForm({ governorate: e.target.value })}><option>القاهرة</option><option>الجيزة</option><option>الإسكندرية</option><option>محافظة تانية</option></select></label>
                <label style={st(lab)}>المنطقة<input className="fld" type="text" value={form.area} onChange={(e) => setForm({ area: e.target.value })} /></label>
                <label style={st(lab + "; grid-column: 1 / -1")}>العنوان بالتفصيل<input className="fld" type="text" autoComplete="street-address" placeholder="الشارع، رقم العمارة، الدور، الشقة" value={form.address} onChange={(e) => setForm({ address: e.target.value })} /></label>
                <label style={st(lab + "; grid-column: 1 / -1")}>ملاحظات للمندوب (اختياري)<input className="fld" type="text" value={form.notes} onChange={(e) => setForm({ notes: e.target.value })} /></label>
              </div>
            </div>
            <div style={st("display: flex; flex-direction: column; gap: 4px; padding: 26px 0 0; border-top: 1px solid #E3DACB")}>
              <span style={st("font-size: 15px; font-weight: 500; color: #1F3B2D")}>الدفع عند الاستلام</span>
              <span style={st("font-size: 13px; line-height: 1.8; color: #6A6F68")}>الدفع بعد ما نكلمك ونأكد الطلب.</span>
            </div>
          </form>
        </div>
        <aside style={st("flex: 1 1 400px; min-width: 0; background: #1F3B2D; color: #F5F0E6; padding: clamp(32px, 4vw, 56px) clamp(24px, 4vw, 48px) 56px; display: flex; flex-direction: column; gap: 22px")}>
          <div style={st("display: flex; justify-content: space-between; align-items: baseline; margin-top: 60px")}><span style={st("font-family: 'Cormorant Garamond', serif; letter-spacing: 6px; font-size: 13px; color: #D4B98A")}>YOUR ORDER</span><span style={st("font-size: 13px; color: #A9B5AD")}>{cartCount} قطعة</span></div>
          {cart.length === 0 && (
            <div style={st("padding: 30px 0; display: flex; flex-direction: column; gap: 14px; border-top: 1px solid rgba(245,240,230,0.12)")}><span style={st("font-family: Amiri, serif; font-size: 26px")}>السلة فاضية</span><a href="#products" onClick={closeView} style={st("align-self: flex-start; border-bottom: 1px solid #D4B98A; padding-bottom: 4px")}>اختار من منتجاتنا</a></div>
          )}
          <div style={st("display: flex; flex-direction: column; border-top: 1px solid rgba(245,240,230,0.12)")}><Lines /></div>
          <a href="#products" onClick={closeView} style={st("align-self: flex-start; font-size: 14px; border-bottom: 1px solid rgba(212,185,138,0.6); padding-bottom: 3px")}>+ أضف منتج تاني</a>
          <div style={st("display: flex; flex-direction: column; gap: 12px; padding-top: 18px; border-top: 1px solid rgba(245,240,230,0.15); font-size: 15px")}>
            <div style={st("display: flex; justify-content: space-between")}><span style={st("color: #C9D2CB")}>المنتجات</span><span>{money(cartTotal)}</span></div>
            <div style={st("display: flex; justify-content: space-between")}><span style={st("color: #C9D2CB")}>الشحن</span><span>{shipTxt}</span></div>
            <div style={st("display: flex; justify-content: space-between; align-items: baseline; padding-top: 16px; border-top: 1px solid rgba(245,240,230,0.15)")}><span>الإجمالي</span><span style={st("font-family: Amiri, serif; font-size: 32px; color: #D4B98A")}>{money(cartTotal + ship)}</span></div>
          </div>
          {err && <div role="alert" style={st("border-right: 2px solid #E8A08F; padding: 4px 14px; font-size: 14px; line-height: 1.8; color: #F3C9BF")}>{err}</div>}
          <button type="button" className="btn btn-gold" onClick={placeOrder} disabled={sending} style={st("width: 100%" + (sending ? "; opacity: .7; cursor: wait" : ""))}>تأكيد الطلب<Arrow /></button>
        </aside>
      </div>
    </div>
  );
}

export default function Overlays() {
  const { menu, cartOpen, view, thanks } = useShop();
  return (
    <>
      {menu && <Menu />}
      {cartOpen && <CartDrawer />}
      {thanks && <Thanks />}
            {view === "order" && <CheckoutView />}
    </>
  );
}
