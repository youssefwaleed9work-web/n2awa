"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { st } from "@/lib/st";
import { useShop } from "@/components/ShopProvider";

export default function Header() {
  const { cartCount, bump, openCart, setMenu } = useShop();
  const head = useRef<HTMLElement>(null);
  // No React state: the class flips only when scrollY crosses the 40px threshold; the look lives in CSS (.siteHead.scrolled).
  useEffect(() => {
    const el = head.current;
    if (!el) return;
    let was: boolean | null = null;
    const on = () => {
      const now = window.scrollY > 40;
      if (now !== was) { was = now; el.classList.toggle("scrolled", now); }
    };
    window.addEventListener("scroll", on, { passive: true });
    on();
    return () => window.removeEventListener("scroll", on);
  }, []);
  const hd = st("position: sticky; top: 0; z-index: 30; height: 84px; margin-bottom: -84px");
  return (
    <header ref={head} className="siteHead" style={hd}>
      <nav className="siteNav" style={st("max-width: 1440px; margin: 0 auto; height: 84px; box-sizing: border-box; padding: 0 clamp(18px, 4vw, 64px); display: grid; grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr); align-items: center; gap: 20px")}>
        <div style={st("display: flex; align-items: center; gap: 34px")}>
          <button type="button" className="burger" onClick={() => setMenu(true)} aria-label="افتح القائمة" style={st("cursor: pointer; width: 44px; height: 44px; display: none; flex-direction: column; justify-content: center; align-items: flex-start; gap: 6px; padding: 0 10px; background: none; border: none")}>
            <span style={st("display: block; width: 22px; height: 1.5px; background: #F5F0E6")}></span><span style={st("display: block; width: 15px; height: 1.5px; background: #D4B98A")}></span>
          </button>
          <div className="navLinks" style={st("display: flex; align-items: center; gap: 28px; font-size: 14px")}>
            <Link href="/#products" className="navA" style={st("display: inline-flex; align-items: center; height: 40px; color: #E4DACA")}>التمور</Link>
            <Link href="/#about" className="navA" style={st("display: inline-flex; align-items: center; height: 40px; color: #E4DACA")}>ليه نقاوة</Link>
            <Link href="/#craft" className="navA" style={st("display: inline-flex; align-items: center; height: 40px; color: #E4DACA")}>رحلتنا</Link>
            <Link href="/#contact" className="navA" style={st("display: inline-flex; align-items: center; height: 40px; color: #E4DACA")}>هدايا الشركات</Link>
          </div>
        </div>
        <Link href="/#top" className="navLogo" style={st("font-family: Amiri, serif; font-weight: 700; font-size: 36px; color: #D4B98A; line-height: 1; text-align: center")}>نَقَــاوَة</Link>
        <div style={st("display: flex; align-items: center; justify-content: flex-end; gap: 10px")}>
          <Link href="/#order" className="navContact navPill" style={st("display: inline-flex; align-items: center; height: 40px; box-sizing: border-box; padding: 0 22px; border: 1px solid #D4B98A; color: #D4B98A; font-size: 13px; font-weight: 500")}>اطلب عرض سعر</Link>
          <span className="navContact navDiv" aria-hidden="true" style={st("width: 1px; height: 20px; margin: 0 10px; background: rgba(245,240,230,.18)")}></span>
          <button type="button" className="cartBtn" onClick={openCart} aria-label="السلة" style={st("cursor: pointer; position: relative; display: inline-flex; align-items: center; justify-content: center; width: 44px; height: 44px; min-width: 44px; padding: 0; background: none; border: none; color: #F5F0E6")}>
            <span style={st("position: relative; display: flex")}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4.5 8.5h15l-1.1 11.2a1.5 1.5 0 0 1-1.5 1.3H7.1a1.5 1.5 0 0 1-1.5-1.3z"></path><path d="M8.5 8.5V7a3.5 3.5 0 0 1 7 0v1.5"></path></svg>
              {cartCount > 0 && <span className={bump ? "bump" : ""} style={st("position: absolute; top: -7px; left: -9px; min-width: 19px; height: 19px; padding: 0 5px; box-sizing: border-box; border-radius: 10px; background: #D4B98A; color: #1F3B2D; font-size: 11px; font-weight: 700; display: flex; align-items: center; justify-content: center; box-shadow: 0 0 0 2px #1F3B2D")}>{cartCount}</span>}
            </span>
          </button>
          <Link href="/admin" prefetch={false} className="cartBtn adminBtn" aria-label="لوحة التحكم" style={st("position: relative; display: inline-flex; align-items: center; justify-content: center; width: 44px; height: 44px; min-width: 44px; color: #F5F0E6")}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="3.6"></circle><path d="M4.8 20.5c.9-3.7 3.8-5.9 7.2-5.9s6.3 2.2 7.2 5.9"></path></svg>
          </Link>
        </div>
      </nav>
    </header>
  );
}
