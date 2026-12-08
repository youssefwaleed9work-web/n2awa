"use client";
import Link from "next/link";
import { st, money } from "@/lib/st";
import { PHONE_DISPLAY } from "@/lib/contact";
import { useShop } from "@/components/ShopProvider";
import CheckoutView from "@/components/Checkout";
import { Arrow, XIcon, Lines, ShipNudge } from "@/components/CartBits";

function Menu() {
  const { setMenu } = useShop();
  const close = () => setMenu(false);
  // same order as the home page: products → why us → corporate offer + quote form
  const items: [string, string][] = [["/#products", "التمور"], ["/#why", "ليه نقاوة"], ["/#contact", "هدايا الشركات"]];
  const it = (i: number, c: string, last: boolean) => st(`--i: ${i}; font-family: Amiri, serif; font-size: 40px; color: ${c}; padding: 10px 0${last ? "" : "; border-bottom: 1px solid rgba(245,240,230,0.1)"}`);
  return (
    <div role="dialog" aria-modal="true" aria-label="القائمة" style={st("position: fixed; inset: 0; z-index: 90; background: #1F3B2D; color: #F5F0E6; display: flex; flex-direction: column; padding: 22px 24px 40px; animation: dIn .35s both")}>
      <div style={st("display: flex; justify-content: space-between; align-items: center")}>
        <span style={st("font-family: Amiri, serif; font-weight: 700; font-size: 30px; color: #D4B98A")}>نَقَــاوَة</span>
        <button type="button" onClick={close} aria-label="اقفل القائمة" style={st("cursor: pointer; width: 44px; height: 44px; border-radius: 50%; border: 1px solid rgba(245,240,230,0.3); background: none; color: #F5F0E6; display: flex; align-items: center; justify-content: center")}><XIcon /></button>
      </div>
      <nav style={st("flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 8px")}>
        {items.map(([h, t], i) => <Link key={h} href={h} onClick={close} className="mItem" style={it(i, "#F5F0E6", false)}>{t}</Link>)}
        <Link href="/#order" onClick={close} className="mItem" style={it(3, "#D4B98A", true)}>اطلب عرض سعر</Link>
        <Link href="/admin" prefetch={false} onClick={close} className="mItem" style={st("--i: 4; display: inline-flex; align-items: center; gap: 10px; margin-top: 14px; padding: 18px 0 4px; border-top: 1px solid rgba(245,240,230,0.1); font-size: 15px; color: #A9B5AD")}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="3.6"></circle><path d="M4.8 20.5c.9-3.7 3.8-5.9 7.2-5.9s6.3 2.2 7.2 5.9"></path></svg>
          لوحة التحكم
        </Link>
      </nav>
      <span style={st("font-size: 14px; color: #A9B5AD")} dir="ltr">{PHONE_DISPLAY} · hello@naqawa.com</span>
    </div>
  );
}

function CartDrawer() {
  const { cart, cartCount, cartTotal, closeCart, justAdded, goCheckout, goShop } = useShop();
  const empty = cart.length === 0;
  return (
    <div style={st("position: fixed; inset: 0; z-index: 60")}>
      <button type="button" onClick={closeCart} aria-label="اقفل السلة" style={st("position: absolute; inset: 0; width: 100%; border: none; background: rgba(10,20,15,0.55); cursor: pointer; animation: dIn .3s both")}></button>
      <div role="dialog" aria-modal="true" aria-label="السلة" style={st("position: absolute; top: 0; bottom: 0; left: 0; width: min(440px, 100%); background: #1F3B2D; color: #F5F0E6; display: flex; flex-direction: column; animation: drawerIn .45s cubic-bezier(.2,.7,.2,1) both")}>
        <div style={st("display: flex; justify-content: space-between; align-items: center; padding: 24px 28px; border-bottom: 1px solid rgba(245,240,230,0.12)")}>
          <span style={st("font-family: Amiri, serif; font-size: 28px")}>السلة <span style={st("font-family: 'IBM Plex Sans Arabic', sans-serif; font-size: 14px; color: #A9B5AD")}>({cartCount.toLocaleString("ar-EG")})</span></span>
          <button type="button" onClick={closeCart} aria-label="اقفل" style={st("cursor: pointer; width: 44px; height: 44px; border-radius: 50%; border: 1px solid rgba(245,240,230,0.3); background: none; color: #F5F0E6; display: flex; align-items: center; justify-content: center")}><XIcon /></button>
        </div>
        {empty ? (
          <div className="cartEmpty">
            <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#D4B98A" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4.5 8.5h15l-1.1 11.2a1.5 1.5 0 0 1-1.5 1.3H7.1a1.5 1.5 0 0 1-1.5-1.3z"></path><path d="M8.5 8.5V7a3.5 3.5 0 0 1 7 0v1.5"></path></svg>
            <p className="cartEmptyH">السلة لسه فاضية</p>
            <p className="cartEmptyP">اختار من تمورنا، وهتلاقي اللي اخترته هنا.</p>
            <button type="button" className="btn btn-gold" onClick={goShop}>تسوّق التمور<Arrow /></button>
          </div>
        ) : (
          <>
            {justAdded && <div style={st("margin: 18px 28px 0; padding: 12px 16px; background: rgba(212,185,138,0.12); color: #D4B98A; font-size: 14px")}>اتضاف للسلة ✓</div>}
            <div style={st("flex: 1; overflow-y: auto; direction: ltr")}><div style={st("direction: rtl; padding: 8px 28px")}>
              <Lines />
            </div></div>
            <div style={st("padding: 20px 28px 28px; border-top: 1px solid rgba(245,240,230,0.12); display: flex; flex-direction: column; gap: 12px")}>
              <ShipNudge subtotal={cartTotal} />
              <div style={st("display: flex; justify-content: space-between; align-items: baseline")}><span style={st("color: #C9D2CB")}>الإجمالي</span><span style={st("font-family: Amiri, serif; font-size: 28px; color: #D4B98A")}>{money(cartTotal)}</span></div>
              <button type="button" className="btn btn-gold" onClick={goCheckout} style={st("width: 100%")}>إتمام الطلب<Arrow /></button>
              <button type="button" onClick={closeCart} style={st("cursor: pointer; min-height: 48px; background: none; border: 1px solid rgba(245,240,230,0.35); color: #F5F0E6; font-size: 15px; font-family: inherit")}>كمّل تسوّق</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default function Overlays() {
  const { menu, cartOpen, view } = useShop();
  return (
    <>
      {menu && <Menu />}
      {cartOpen && <CartDrawer />}
      {view === "order" && <CheckoutView />}
    </>
  );
}
