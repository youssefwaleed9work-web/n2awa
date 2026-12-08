"use client";
import { useRef, useState, type ChangeEvent, type ReactNode } from "react";
import { submitDoc, warmFirestore } from "@/lib/submitDoc";
import { resizeLogo, readDataUrl } from "@/lib/resizeLogo";
import { useShop } from "@/components/ShopProvider";
import { PHONE_DISPLAY, PHONE_RE, PHONE_RULE, latinDigits, orderRef, waHref } from "@/lib/contact";

/**
 * «اطلب عرض سعر» (globals.css, .q*): the Ramadan corporate strip, then one card.
 * Desktop: a green side column (heading + contact list) beside the form. ≤760px: heading, form, and the contact list after
 * the form (the phone number is the fallback, not the entrance).
 * Required: name, phone, and the logo for a corporate request. Validated when a field is left and again on send; send on an
 * incomplete form scrolls to and focuses the first field that needs something.
 */

const EMPTY = { name: "", phone: "", org: "", email: "", variety: "", quantity: "", packages: "", deliveryDate: "", notes: "" };
type F = typeof EMPTY;
type Req = "name" | "phone" | "logo";

const Ico = ({ children }: { children: ReactNode }) => (
  <svg className="qIco" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);

function Field({ id, label, req, error, wide, children }: { id: string; label: string; req?: boolean; error?: string; wide?: boolean; children: ReactNode }) {
  return (
    <div className={"qF" + (wide ? " wide" : "") + (error ? " bad" : "")}>
      <label htmlFor={id}>{label}{req ? <span className="qReq" aria-hidden="true">*</span> : <span className="qOpt">(اختياري)</span>}</label>
      {children}
      <p className="qErr" id={id + "-err"} aria-live="polite">{error}</p>
    </div>
  );
}

export default function OrderForm() {
  const { inq, setInq, showThanks } = useShop();
  const [f, setF] = useState<F>(EMPTY);
  const [logo, setLogo] = useState<{ name: string; data: string } | null>(null);
  const [logoErr, setLogoErr] = useState("");
  const [touched, setTouched] = useState<Partial<Record<Req, boolean>>>({});
  const [err, setErr] = useState("");
  const [sending, setSending] = useState(false);
  const refs = { name: useRef<HTMLInputElement>(null), phone: useRef<HTMLInputElement>(null), logo: useRef<HTMLInputElement>(null) };
  const corp = inq === "corp";
  const set = (k: keyof F) => (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setF((s) => ({ ...s, [k]: k === "phone" ? latinDigits(e.target.value) : e.target.value }));

  const ph = latinDigits(f.phone).replace(/[\s-]/g, "");
  const errs: Partial<Record<Req, string>> = {};
  if (!f.name.trim()) errs.name = "اكتب اسمك";
  if (!ph) errs.phone = "اكتب رقم موبايلك";
  else if (!PHONE_RE.test(ph)) errs.phone = PHONE_RULE;
  if (corp && !logo) errs.logo = logoErr || "ارفع لوجو شركتك عشان نطبعه على الباكدجات";
  const shown = (k: Req) => (touched[k] ? errs[k] ?? "" : k === "logo" ? logoErr : "");
  const blur = (k: Req) => () => setTouched((t) => ({ ...t, [k]: true }));
  const aria = (k: Req) => ({ "aria-required": true, "aria-invalid": !!shown(k), "aria-describedby": `q-${k}-err` });

  const onLogo = async (e: ChangeEvent<HTMLInputElement>) => {
    const input = e.target;
    const file = input.files?.[0];
    setLogoErr(""); setTouched((t) => ({ ...t, logo: true }));
    if (!file) return setLogo(null);
    const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
    const resizable = ["image/png", "image/jpeg", "image/svg+xml", "image/webp"].includes(file.type) || ["png", "jpg", "jpeg", "svg", "webp"].includes(ext);
    try {
      if (resizable) setLogo({ name: file.name, data: await resizeLogo(file) });
      else if (file.size <= 700 * 1024) setLogo({ name: file.name, data: await readDataUrl(file) });
      else throw new Error("big");
    } catch (x) {
      setLogo(null); input.value = "";
      setLogoErr(x instanceof Error && x.message === "big"
        ? "الملف ده أكبر من ٧٠٠ كيلوبايت. ابعتلنا اللوجو على واتساب " + PHONE_DISPLAY + " أو ارفع نسخة PNG أو JPG."
        : "ما قدرناش نقرا الملف ده. جرّب ملف PNG أو JPG، أو ابعت اللوجو على واتساب.");
    }
  };

  const send = async () => {
    if (sending) return;
    const first = (["name", "phone", "logo"] as Req[]).find((k) => errs[k]);
    if (first) {
      setTouched({ name: true, phone: true, logo: true });
      const el = refs[first].current;
      const target = first === "logo" ? el?.closest("label") ?? el : el;
      target?.scrollIntoView({ behavior: "smooth", block: "center" });
      el?.focus({ preventScroll: true });
      return;
    }
    setErr(""); setSending(true);
    try {
      const doc: Record<string, unknown> = {
        type: inq, contactName: f.name.trim(), phone: ph,
        organization: f.org.trim(), email: f.email.trim(), notes: f.notes.trim(),
      };
      if (corp) { doc.packages = f.packages.trim(); doc.deliveryDate = f.deliveryDate; doc.logo = logo!.data; doc.logoName = logo!.name; }
      else { doc.variety = f.variety.trim(); doc.quantity = f.quantity.trim(); }
      const ref = await submitDoc("inquiries", doc);
      showThanks("هنكلمك قريب بعرض السعر.", orderRef(ref.id));
      setF(EMPTY); setLogo(null); setTouched({});
    } catch {
      setErr("حصلت مشكلة وإحنا بنبعت الطلب. جرّب تاني بعد شوية أو كلمنا على واتساب.");
    } finally { setSending(false); }
  };

  const pick = (t: "bulk" | "corp") => { setInq(t); setErr(""); };

  return (
    <section id="order" className="ordSec">
      <div className="ordWrap">
        {/* the Ramadan corporate offer, folded into the top of the quote form */}
        <div id="contact" className="corpStrip sr">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="bgA" src="/images/corporate/corporate-1.jpg" alt="" aria-hidden="true" loading="lazy" decoding="async" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="bgB" src="/images/corporate/corporate-2.jpg" alt="" aria-hidden="true" loading="lazy" decoding="async" />
          <div className="corpShade" aria-hidden="true" />
          <div className="corpIn">
            <span className="corpEn">RAMADAN GIFTING</span>
            <span className="corpChip"><b>خصم ١٠٪</b>على هدايا الشركات</span>
            <p className="corpLine">باكدجات هدايا رمضان فاخرة بلوجو شركتك، من عشرات لآلاف، ونسلّمها قبل رمضان.</p>
            {!corp && <button type="button" className="corpPick" onClick={() => pick("corp")}>اطلب عرض للشركات ↓</button>}
          </div>
        </div>

        <div className="qCard sr">
          <div className="qHead">
            <span className="qEn">ORDERS</span>
            <h2>اطلب عرض سعر</h2>
            <p>للكميات الكبيرة أو هدايا الشركات. ابعتلنا التفاصيل وهنرد عليك بعرض سعر.</p>
          </div>

          <form className="qForm" noValidate onSubmit={(e) => { e.preventDefault(); void send(); }} onFocus={warmFirestore}>
            <div className="qType">
              <span className="qTypeLab" id="q-type">نوع الطلب</span>
              <div className={"qSeg" + (corp ? " two" : "")} role="radiogroup" aria-labelledby="q-type">
                <span className="qSegInd" aria-hidden="true" />
                {([["bulk", "كميات كبيرة"], ["corp", "هدايا شركات"]] as const).map(([id, t]) => (
                  <button key={id} type="button" role="radio" aria-checked={inq === id} className={inq === id ? "on" : ""} onClick={() => pick(id)}>{t}</button>
                ))}
              </div>
              <span className="qTypeHint">{corp ? "باكدجات هدايا رمضان بلوجو شركتك · خصم ١٠٪" : "للمحلات والمطاعم والفنادق والتجار"}</span>
            </div>

            <div className="qGrid">
              <Field id="q-name" label="الاسم" req error={shown("name")}>
                <input ref={refs.name} id="q-name" className="qIn" type="text" autoComplete="name" value={f.name} onChange={set("name")} onBlur={blur("name")} {...aria("name")} />
              </Field>
              <Field id="q-phone" label="رقم الموبايل" req error={shown("phone")}>
                <input ref={refs.phone} id="q-phone" className="qIn" type="tel" inputMode="numeric" autoComplete="tel" dir="ltr" placeholder="01xxxxxxxxx" maxLength={16}
                  value={f.phone} onChange={set("phone")} onBlur={blur("phone")} {...aria("phone")} />
              </Field>
              <Field id="q-org" label={corp ? "اسم الشركة" : "اسم المحل أو الشركة"}>
                <input id="q-org" className="qIn" type="text" autoComplete="organization" value={f.org} onChange={set("org")} />
              </Field>
              <Field id="q-email" label="الإيميل">
                <input id="q-email" className="qIn" type="email" autoComplete="email" dir="ltr" value={f.email} onChange={set("email")} />
              </Field>
              {!corp ? (
                <>
                  <Field id="q-variety" label="الصنف">
                    <input id="q-variety" className="qIn" type="text" placeholder="مثلاً: مجدول ومحشي لوز" value={f.variety} onChange={set("variety")} />
                  </Field>
                  <Field id="q-qty" label="الكمية التقريبية">
                    <input id="q-qty" className="qIn" type="text" placeholder="مثلاً: ٢٠٠ كيلو شهريًا" value={f.quantity} onChange={set("quantity")} />
                  </Field>
                </>
              ) : (
                <>
                  <Field id="q-packages" label="عدد الباكدجات">
                    <input id="q-packages" className="qIn" type="text" placeholder="مثلاً: ٣٠٠ باكدج" value={f.packages} onChange={set("packages")} />
                  </Field>
                  <Field id="q-date" label="ميعاد التسليم">
                    <input id="q-date" className="qIn" type="date" value={f.deliveryDate} onChange={set("deliveryDate")} />
                  </Field>
                  <div className={"qF wide" + (shown("logo") ? " bad" : "")}>
                    <label className={"qDrop" + (logo ? " ok" : "")}>
                      <span className="qDropI"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#D4B98A" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 16V4M7 9l5-5 5 5"></path><path d="M4 16v4h16v-4"></path></svg></span>
                      <span className="qDropT">
                        <b>{logo ? "✓ " + logo.name : <>ارفع لوجو شركتك<span className="qReq" aria-hidden="true">*</span></>}</b>
                        <span>PNG أو JPG أو PDF أو AI · هنطبعه على كل باكدج</span>
                      </span>
                      <input ref={refs.logo} type="file" accept="image/*,.pdf,.ai,.svg,.eps" onChange={onLogo} {...aria("logo")} />
                    </label>
                    <p className="qErr" id="q-logo-err" aria-live="polite">{shown("logo")}</p>
                  </div>
                </>
              )}
              <Field id="q-notes" label="تفاصيل إضافية" wide>
                <textarea id="q-notes" className="qIn" rows={3} value={f.notes} onChange={set("notes")} />
              </Field>
            </div>

            {err && <div role="alert" className="qSendErr">{err}</div>}
            <button type="submit" className="btn btn-green qGo" disabled={sending} aria-busy={sending}>
              {sending ? "بنبعت…" : "ابعت الطلب"}
              {!sending && <svg className="ar" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M19 12H5"></path><path d="M11 6l-6 6 6 6"></path></svg>}
            </button>
            <span className="qNote">هنرد عليك بعرض سعر في أسرع وقت.</span>
          </form>

          <ul className="qContacts" aria-label="تواصل معانا">
            <li>
              <Ico><path d="M4 20l1.3-4A8 8 0 1 1 8 18.7z"></path><path d="M9 9.5c.5 2 2.5 4 4.5 4.5l1.2-1.2 2 1-.5 1.7c-3.6.3-7.9-4-7.6-7.6l1.7-.5 1 2z"></path></Ico>
              <span className="l">واتساب</span>
              <a className="v" href={waHref()} target="_blank" rel="noopener noreferrer" dir="ltr">{PHONE_DISPLAY}</a>
            </li>
            <li>
              <Ico><rect x="3" y="5" width="18" height="14" rx="1"></rect><path d="M3 7l9 6 9-6"></path></Ico>
              <span className="l">إيميل</span>
              <a className="v" href="mailto:hello@naqawa.com" dir="ltr">hello@naqawa.com</a>
            </li>
            <li>
              <Ico><circle cx="12" cy="12" r="9"></circle><path d="M12 7v5l3 2"></path></Ico>
              <span className="l">مواعيد الرد</span>
              <span className="v">يوميًا من ١٠ ص لـ ١٠ م</span>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
