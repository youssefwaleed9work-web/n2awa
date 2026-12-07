"use client";
import { st } from "@/lib/st";
import { useShop } from "@/components/ShopProvider";

export default function Corporate() {
  const { setInq } = useShop();
  return (
<>
{/* CORPORATE RAMADAN GIFTING */}
<section id="contact" style={st("background: #1F3B2D; color: #F5F0E6")}>
  <div style={st("position: relative; height: clamp(560px, 50vw, 720px); overflow: hidden")}>
    <img className="bgA" src="/images/corporate/corporate-1.jpg" alt="" aria-hidden="true" style={st("position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; display: block")} />
    <img className="bgB" src="/images/corporate/corporate-2.jpg" alt="" aria-hidden="true" style={st("position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; display: block")} />
    <div aria-hidden="true" style={st("position: absolute; inset: 0; background: linear-gradient(180deg, rgba(16,32,23,0.80) 0%, rgba(16,32,23,0.45) 45%, rgba(31,59,45,1) 100%)")}></div>
    <div className="sr" style={st("position: relative; height: 100%; max-width: 760px; margin: 0 auto; padding: 0 24px; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; gap: 22px")}>
      <span style={st("font-family: 'Cormorant Garamond', serif; letter-spacing: 6px; font-size: 14px; color: #D4B98A")}>RAMADAN GIFTING</span>
      <span style={st("display: inline-flex; align-items: center; gap: 10px; padding: 8px 18px; border: 1px solid #D4B98A; background: rgba(212,185,138,0.14); color: #F5F0E6; font-size: 15px")}><span style={st("font-family: Amiri, serif; font-weight: 700; font-size: 22px; color: #D4B98A")}>خصم ١٠٪</span>على هدايا الشركات</span>
      <h2 style={st("margin: 0; font-family: Amiri, serif; font-weight: 400; font-size: clamp(44px, 5.6vw, 80px); line-height: 1.15")}>باكدجات هدايا رمضان<br />للشركات</h2>
      <p style={st("margin: 0; max-width: 540px; font-size: 19px; line-height: 1.9; color: #E4E9E5")}>باكدجات هدايا رمضان فاخرة بلوجو شركتك، تهديها لفريقك وعملائك.</p>
      <a href="#order" className="btn btn-gold" onClick={() => setInq("corp")} style={st("margin-top: 10px")}>اطلب عرض سعر<svg className="ar" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M19 12H5"></path><path d="M11 6l-6 6 6 6"></path></svg></a>
    </div>
  </div>
  <div className="sr" style={st("max-width: 1100px; margin: 0 auto; padding: 10px clamp(24px, 4vw, 64px) 120px; display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: clamp(20px, 4vw, 56px); text-align: center")}>
    <div style={st("display: flex; flex-direction: column; gap: 6px; padding: 26px 0; border-top: 1px solid rgba(212,185,138,0.35)")}><span style={st("font-family: Amiri, serif; font-size: 26px; color: #F5F0E6")}>بلوجو شركتك</span><span style={st("font-size: 15px; color: #A9B5AD")}>بنطبع لوجو شركتك على كل باكدج</span></div>
    <div style={st("display: flex; flex-direction: column; gap: 6px; padding: 26px 0; border-top: 1px solid rgba(212,185,138,0.35)")}><span style={st("font-family: Amiri, serif; font-size: 26px; color: #F5F0E6")}>أي عدد تحتاجه</span><span style={st("font-size: 15px; color: #A9B5AD")}>من عشرات الباكدجات لآلاف</span></div>
    <div style={st("display: flex; flex-direction: column; gap: 6px; padding: 26px 0; border-top: 1px solid rgba(212,185,138,0.35)")}><span style={st("font-family: Amiri, serif; font-size: 26px; color: #F5F0E6")}>تسليم في ميعادك</span><span style={st("font-size: 15px; color: #A9B5AD")}>نجهّز ونسلّم قبل رمضان</span></div>
  </div>
</section>
</>
  );
}
