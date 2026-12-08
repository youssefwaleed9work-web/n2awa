"use client";
import { useState } from "react";
import { submitDoc, warmFirestore } from "@/lib/submitDoc";
import { st } from "@/lib/st";
import { resizeLogo, readDataUrl } from "@/lib/resizeLogo";
import { useShop } from "@/components/ShopProvider";
import { PHONE_DISPLAY, orderRef } from "@/lib/contact";

const lab = "display: flex; flex-direction: column; gap: 8px; font-size: 14px; font-weight: 500; color: #3E443E";

const Icon = ({ children }: { children: React.ReactNode }) => (
  <span style={st("flex: none; width: 44px; height: 44px; border-radius: 50%; border: 1px solid rgba(212,185,138,0.45); display: flex; align-items: center; justify-content: center")}>
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#D4B98A" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
  </span>
);

export default function OrderForm() {
  const { inq, setInq, showThanks } = useShop();
  const [f, setF] = useState({ name: "", phone: "", org: "", email: "", variety: "", quantity: "", packages: "", deliveryDate: "", notes: "" });
  const [logo, setLogo] = useState<{ name: string; data: string } | null>(null);
  const [err, setErr] = useState("");
  const [sending, setSending] = useState(false);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setF((s) => ({ ...s, [k]: e.target.value }));
  const corp = inq === "corp";

  const onLogo = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.target;
    const file = input.files?.[0];
    setErr("");
    if (!file) return setLogo(null);
    const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
    const resizable = ["image/png", "image/jpeg", "image/svg+xml", "image/webp"].includes(file.type) || ["png", "jpg", "jpeg", "svg", "webp"].includes(ext);
    try {
      if (resizable) {
        setLogo({ name: file.name, data: await resizeLogo(file) });
      } else if (file.size <= 700 * 1024) {
        setLogo({ name: file.name, data: await readDataUrl(file) });
      } else {
        throw new Error("big");
      }
    } catch (x) {
      setLogo(null); input.value = "";
      setErr(x instanceof Error && x.message === "big"
        ? "الملف ده أكبر من ٧٠٠ كيلوبايت. ابعتلنا اللوجو على واتساب " + PHONE_DISPLAY + " أو ارفع نسخة PNG أو JPG."
        : "ما قدرناش نقرا الملف ده. جرّب ملف PNG أو JPG، أو ابعت اللوجو على واتساب.");
    }
  };

  const send = async () => {
    if (sending) return;
    const ph = f.phone.replace(/\s/g, "");
    if (!f.name.trim()) return setErr("من فضلك اكتب اسمك.");
    if (!/^01[0-9]{9}$/.test(ph)) return setErr("رقم الموبايل لازم يكون ١١ رقم ويبدأ بـ 01.");
    if (corp && !logo) return setErr("ارفع لوجو شركتك عشان نطبعه على الباكدجات.");
    setErr(""); setSending(true);
    try {
      const doc: Record<string, unknown> = {
        type: inq, contactName: f.name.trim(), phone: ph,
        organization: f.org.trim(), email: f.email.trim(), notes: f.notes.trim(),
      };
      if (corp) {
        doc.packages = f.packages.trim(); doc.deliveryDate = f.deliveryDate;
        doc.logo = logo!.data;
        doc.logoName = logo!.name;
      } else { doc.variety = f.variety.trim(); doc.quantity = f.quantity.trim(); }
      const ref = await submitDoc("inquiries", doc);
      showThanks("هنكلمك قريب بعرض السعر.", orderRef(ref.id));
      setF({ name: "", phone: "", org: "", email: "", variety: "", quantity: "", packages: "", deliveryDate: "", notes: "" });
      setLogo(null);
    } catch {
      setErr("حصلت مشكلة وإحنا بنبعت الطلب. جرّب تاني بعد شوية أو كلمنا على واتساب.");
    } finally { setSending(false); }
  };

  const types = [{ id: "bulk" as const, t: "كميات كبيرة" }, { id: "corp" as const, t: "هدايا شركات" }];
  const logoLabel = logo ? "✓ " + logo.name : "ارفع لوجو شركتك";
  return (
    <section id="order" className="ordSec">
      <div className="ordWrap">
        {/* the Ramadan corporate offer, folded into the top of the quote form (it used to be a section of its own) */}
        <div id="contact" className="corpStrip sr">
          <img className="bgA" src="/images/corporate/corporate-1.jpg" alt="" aria-hidden="true" loading="lazy" decoding="async" />
          <img className="bgB" src="/images/corporate/corporate-2.jpg" alt="" aria-hidden="true" loading="lazy" decoding="async" />
          <div className="corpShade" aria-hidden="true" />
          <div className="corpIn">
            <span className="corpEn">RAMADAN GIFTING</span>
            <span className="corpChip"><b>خصم ١٠٪</b>على هدايا الشركات</span>
            <p className="corpLine">باكدجات هدايا رمضان فاخرة بلوجو شركتك، من عشرات لآلاف، ونسلّمها قبل رمضان.</p>
            {!corp && <button type="button" className="corpPick" onClick={() => { setInq("corp"); setErr(""); }}>اطلب عرض للشركات ↓</button>}
          </div>
        </div>
        <div className="sr" style={st("display: flex; flex-wrap: wrap; background: #FFFFFF; box-shadow: 0 50px 100px -50px rgba(31,59,45,.45); overflow: hidden")}>
          <aside style={st("flex: 1 1 340px; min-width: 0; background: radial-gradient(ellipse 80% 60% at 80% 0%, rgba(212,185,138,0.16), transparent 70%), #1F3B2D; color: #F5F0E6; padding: clamp(32px, 4vw, 56px); display: flex; flex-direction: column; gap: 30px")}>
            <div style={st("display: flex; flex-direction: column; gap: 14px")}>
              <span style={st("font-family: 'Cormorant Garamond', serif; letter-spacing: 6px; font-size: 13px; color: #D4B98A")}>ORDERS</span>
              <h2 style={st("margin: 0; font-family: Amiri, serif; font-weight: 400; font-size: clamp(40px, 4.4vw, 56px); line-height: 1.2")}>اطلب عرض سعر</h2>
              <p style={st("margin: 0; font-size: 16px; line-height: 2; color: #C9D2CB")}>للكميات الكبيرة أو هدايا الشركات. ابعتلنا التفاصيل وهنرد عليك بعرض سعر.</p>
            </div>
            <div style={st("display: flex; flex-direction: column; gap: 18px")}>
              <div style={st("display: flex; align-items: center; gap: 14px")}><Icon><path d="M4 20l1.3-4A8 8 0 1 1 8 18.7z"></path><path d="M9 9.5c.5 2 2.5 4 4.5 4.5l1.2-1.2 2 1-.5 1.7c-3.6.3-7.9-4-7.6-7.6l1.7-.5 1 2z"></path></Icon><span style={st("display: flex; flex-direction: column; gap: 2px")}><span style={st("font-size: 13px; color: #A9B5AD")}>واتساب</span><span style={st("font-size: 16px; color: #F5F0E6")}><span dir="ltr">{PHONE_DISPLAY}</span></span></span></div>
              <div style={st("display: flex; align-items: center; gap: 14px")}><Icon><rect x="3" y="5" width="18" height="14" rx="1"></rect><path d="M3 7l9 6 9-6"></path></Icon><span style={st("display: flex; flex-direction: column; gap: 2px")}><span style={st("font-size: 13px; color: #A9B5AD")}>إيميل</span><span style={st("font-size: 16px; color: #F5F0E6")}>hello@naqawa.com</span></span></div>
              <div style={st("display: flex; align-items: center; gap: 14px")}><Icon><circle cx="12" cy="12" r="9"></circle><path d="M12 7v5l3 2"></path></Icon><span style={st("display: flex; flex-direction: column; gap: 2px")}><span style={st("font-size: 13px; color: #A9B5AD")}>مواعيد الرد</span><span style={st("font-size: 16px; color: #F5F0E6")}>يوميًا من ١٠ ص لـ ١٠ م</span></span></div>
            </div>
          </aside>
          <form style={st("flex: 1.5 1 440px; min-width: 0; padding: clamp(28px, 4vw, 56px); display: flex; flex-direction: column; gap: 26px")} onSubmit={(e) => e.preventDefault()} onFocus={warmFirestore}>
            <div style={st("display: flex; flex-direction: column; gap: 10px")}>
              <span style={st("font-size: 14px; font-weight: 500; color: #3E443E")}>نوع الطلب</span>
              <div style={st("display: flex; padding: 4px; background: #F3EEE5; border-radius: 999px")} role="radiogroup" aria-label="نوع الطلب">
                {types.map((it) => {
                  const on = inq === it.id;
                  return <button key={it.id} type="button" role="radio" aria-checked={on} onClick={() => { setInq(it.id); setErr(""); }} style={st(`cursor: pointer; flex: 1; min-height: 48px; border: none; border-radius: 999px; background: ${on ? "#1F3B2D" : "transparent"}; color: ${on ? "#F5F0E6" : "#5C625C"}; font-family: inherit; font-size: 15px; font-weight: 500; transition: background .35s, color .35s`)}>{it.t}</button>;
                })}
              </div>
              <span style={st("font-size: 13px; color: #7A7F78")}>{corp ? "باكدجات هدايا رمضان بلوجو شركتك · خصم ١٠٪" : "للمحلات والمطاعم والفنادق والتجار"}</span>
            </div>
            <div style={st("display: grid; grid-template-columns: repeat(auto-fit, minmax(min(220px, 100%), 1fr)); gap: 18px 20px")}>
              <label style={st(lab)}>الاسم<input className="fld" type="text" autoComplete="name" value={f.name} onChange={set("name")} /></label>
              <label style={st(lab)}>رقم الموبايل<input className="fld" type="tel" inputMode="numeric" autoComplete="tel" dir="ltr" placeholder="01xxxxxxxxx" style={st("text-align: right")} value={f.phone} onChange={set("phone")} /></label>
              <label style={st(lab)}>{corp ? "اسم الشركة" : "اسم المحل أو الشركة"}<input className="fld" type="text" autoComplete="organization" value={f.org} onChange={set("org")} /></label>
              <label style={st(lab)}>الإيميل <span style={st("font-weight: 400; color: #7A7F78")}>(اختياري)</span><input className="fld" type="email" autoComplete="email" dir="ltr" style={st("text-align: right")} value={f.email} onChange={set("email")} /></label>
              {!corp && (
                <>
                  <label style={st(lab)}>الصنف <span style={st("font-weight: 400; color: #7A7F78")}>(اختياري)</span><input className="fld" type="text" placeholder="مثلاً: مجدول ومحشي لوز" value={f.variety} onChange={set("variety")} /></label>
                  <label style={st(lab)}>الكمية التقريبية<input className="fld" type="text" placeholder="مثلاً: ٢٠٠ كيلو شهريًا" value={f.quantity} onChange={set("quantity")} /></label>
                </>
              )}
              {corp && (
                <>
                  <label style={st(lab)}>عدد الباكدجات<input className="fld" type="text" placeholder="مثلاً: ٣٠٠ باكدج" value={f.packages} onChange={set("packages")} /></label>
                  <label style={st(lab)}>ميعاد التسليم<input className="fld" type="date" value={f.deliveryDate} onChange={set("deliveryDate")} /></label>
                  <label className="drop" style={st(`position: relative; grid-column: 1 / -1; cursor: pointer; display: flex; align-items: center; gap: 16px; padding: 18px 20px; border: 1.5px dashed ${logo ? "#1F3B2D" : "#C9B48A"}; background: ${logo ? "#EEF3EF" : "#FBF8F2"}; transition: border-color .3s, background .3s`)}>
                    <span style={st("flex: none; width: 48px; height: 48px; border-radius: 50%; background: #1F3B2D; display: flex; align-items: center; justify-content: center")}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#D4B98A" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 16V4M7 9l5-5 5 5"></path><path d="M4 16v4h16v-4"></path></svg></span>
                    <span style={st("flex: 1; display: flex; flex-direction: column; gap: 3px")}><span style={st("font-size: 15px; font-weight: 600; color: #1F3B2D")}>{logoLabel}</span><span style={st("font-size: 13px; color: #6A6F68")}>PNG أو JPG أو PDF أو AI · هنطبعه على كل باكدج</span></span>
                    <input type="file" accept="image/*,.pdf,.ai,.svg,.eps" onChange={onLogo} style={st("position: absolute; width: 1px; height: 1px; opacity: 0")} />
                  </label>
                </>
              )}
              <label style={st(lab + "; grid-column: 1 / -1")}>تفاصيل إضافية <span style={st("font-weight: 400; color: #7A7F78")}>(اختياري)</span><textarea className="fld" rows={3} style={st("height: auto; padding: 12px 14px; resize: vertical")} value={f.notes} onChange={set("notes")} /></label>
            </div>
            {err && <div role="alert" style={st("background: #FBEDEA; color: #8A2E1F; padding: 12px 16px; font-size: 14px")}>{err}</div>}
            <button type="button" className="btn btn-green" onClick={send} disabled={sending} style={st("width: 100%" + (sending ? "; opacity: .7; cursor: wait" : ""))}>ابعت الطلب<svg className="ar" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M19 12H5"></path><path d="M11 6l-6 6 6 6"></path></svg></button>
            <span style={st("text-align: center; font-size: 13px; color: #7A7F78")}>هنرد عليك بعرض سعر في أسرع وقت.</span>
          </form>
        </div>
      </div>
    </section>
  );
}
