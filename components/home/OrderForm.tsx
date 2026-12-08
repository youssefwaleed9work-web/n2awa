"use client";
import { useEffect, useRef, useState, type ChangeEvent, type ReactNode } from "react";
import { submitDoc, warmFirestore } from "@/lib/submitDoc";
import { useShop } from "@/components/ShopProvider";
import { PHONE_DISPLAY, PHONE_RE, PHONE_RULE, latinDigits, orderRef, waHref } from "@/lib/contact";

/**
 * «اطلب عرض سعر» (globals.css, .ordSec / .q*): the Ramadan corporate strip, then one centred card on the deep green:
 * heading, the type toggle, and the same fields for both types: name*, phone*, order details*, email (optional).
 * Under the card, outside it: the contact items in one row, then «إزاي بنشتغل» as one line.
 * Writes { type, contactName, phone, orderDetails, email } to `inquiries`; firestore.rules requires the first four
 * (plus createdAt, added by submitDoc). Fields validate when left and on send. Once sent, the card's body becomes the
 * confirmation in place: nothing closes on its own and the page doesn't move.
 */

const EMPTY = { name: "", phone: "", details: "", email: "" };
type F = typeof EMPTY;
type Req = "name" | "phone" | "details";

function Field({ id, label, req, error, wide, children }: { id: string; label: string; req?: boolean; error?: string; wide?: boolean; children: ReactNode }) {
  return (
    <div className={"qF" + (wide ? " wide" : "") + (error ? " bad" : "")}>
      <label htmlFor={id}>{label}{req ? <span className="qReq" aria-hidden="true">*</span> : <span className="qChip">اختياري</span>}</label>
      {children}
      <p className="qErr" id={id + "-err"} aria-live="polite">{error}</p>
    </div>
  );
}

const Ico = ({ children }: { children: ReactNode }) => (
  <svg className="qIco" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);

export default function OrderForm() {
  const { inq, setInq } = useShop();
  const [f, setF] = useState<F>(EMPTY);
  const [touched, setTouched] = useState<Partial<Record<Req, boolean>>>({});
  const [err, setErr] = useState("");
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState<null | { ref: string; phone: string }>(null);
  const refs = { name: useRef<HTMLInputElement>(null), phone: useRef<HTMLInputElement>(null), details: useRef<HTMLTextAreaElement>(null) };
  const doneRef = useRef<HTMLHeadingElement>(null);
  const corp = inq === "corp";
  const set = (k: keyof F) => (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setF((s) => ({ ...s, [k]: k === "phone" ? latinDigits(e.target.value) : e.target.value }));

  const ph = latinDigits(f.phone).replace(/[\s-]/g, "");
  const errs: Partial<Record<Req, string>> = {};
  if (!f.name.trim()) errs.name = "اكتب اسمك";
  if (!ph) errs.phone = "اكتب رقم موبايلك";
  else if (!PHONE_RE.test(ph)) errs.phone = PHONE_RULE;
  if (!f.details.trim()) errs.details = "اكتب تفاصيل الطلبية: الأصناف والكميات";
  const shown = (k: Req) => (touched[k] ? errs[k] ?? "" : "");
  const blur = (k: Req) => () => setTouched((t) => ({ ...t, [k]: true }));
  const aria = (k: Req) => ({ "aria-required": true, "aria-invalid": !!shown(k), "aria-describedby": `q-${k}-err` });

  // the confirmation replaces the form in place: bring its heading into view and announce it
  useEffect(() => {
    if (!done) return;
    const h = doneRef.current;
    h?.focus({ preventScroll: true });
    h?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [done]);

  const send = async () => {
    if (sending) return;
    const first = (["name", "phone", "details"] as Req[]).find((k) => errs[k]);
    if (first) {
      setTouched({ name: true, phone: true, details: true });
      const el = refs[first].current;
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
      el?.focus({ preventScroll: true });
      return;
    }
    setErr(""); setSending(true);
    try {
      const ref = await submitDoc("inquiries", {
        type: inq, contactName: f.name.trim(), phone: ph, orderDetails: f.details.trim(), email: f.email.trim(),
      });
      setDone({ ref: orderRef(ref.id), phone: ph });
      setF(EMPTY); setTouched({});
    } catch {
      setErr("حصلت مشكلة وإحنا بنبعت الطلب. جرّب تاني بعد شوية أو كلمنا على واتساب.");
    } finally { setSending(false); }
  };

  const pick = (t: "bulk" | "corp") => { setInq(t); setErr(""); };

  return (
    <section id="order" className="ordSec">
      <div className="ordWrap">
        {/* the Ramadan corporate offer, folded into the top of the quote section */}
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
            {!corp && !done && <button type="button" className="corpPick" onClick={() => pick("corp")}>اطلب عرض للشركات ↓</button>}
          </div>
        </div>

        <div className="qCard">
          <div className="qHead">
            <span className="qEn">REQUEST A QUOTE</span>
            <h2>اطلب عرض سعر</h2>
            <p>للكميات الكبيرة أو هدايا الشركات. ابعتلنا التفاصيل وهنرد عليك بعرض سعر.</p>
          </div>

          {done ? (
            <div className="qDone" role="status">
              <svg width="72" height="72" viewBox="0 0 76 76" fill="none" aria-hidden="true">
                <circle cx="38" cy="38" r="35" stroke="#D4B98A" strokeWidth="1.5" className="drawC"></circle>
                <path d="M24 39l10 10 19-21" stroke="#D4B98A" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="drawK"></path>
              </svg>
              <h3 ref={doneRef} tabIndex={-1}>وصلنا طلبك</h3>
              <p className="qDoneRef">رقم الطلب <b dir="ltr">{done.ref}</b></p>
              <p className="qDoneCall">هنكلمك على <b dir="ltr">{done.phone}</b> خلال ٢٤ ساعة.</p>
              <button type="button" className="qMore" onClick={() => setDone(null)}>ابعت طلب تاني</button>
            </div>
          ) : (
            <form className="qForm" noValidate onSubmit={(e) => { e.preventDefault(); void send(); }} onFocus={warmFirestore}>
              <div className="qType">
                <div className="qSeg" data-two={corp || undefined} role="radiogroup" aria-label="نوع الطلب">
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
                <Field id="q-details" label="تفاصيل الطلبية" req wide error={shown("details")}>
                  <textarea ref={refs.details} id="q-details" className="qIn" rows={4} placeholder="مثلاً: ١٠٠ علبة مجدول ٢ كيلو، و٢٠٠ علبة وادي ٨٠٠ جم"
                    value={f.details} onChange={set("details")} onBlur={blur("details")} {...aria("details")} />
                </Field>
                <Field id="q-email" label="الإيميل" wide>
                  <input id="q-email" className="qIn" type="email" autoComplete="email" dir="ltr" placeholder="name@company.com" value={f.email} onChange={set("email")} />
                </Field>
              </div>

              {err && <div role="alert" className="qSendErr">{err}</div>}
              <button type="submit" className="btn btn-gold qGo" disabled={sending} aria-busy={sending}>
                {sending ? "بنبعت…" : "ابعت الطلب"}
                {!sending && <svg className="ar" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M19 12H5"></path><path d="M11 6l-6 6 6 6"></path></svg>}
              </button>
            </form>
          )}
        </div>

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
        <p className="qHow"><span className="qSr">إزاي بنشتغل: </span><span>ابعتلنا التفاصيل</span><i aria-hidden="true" /><span>بنكلمك خلال ٢٤ ساعة</span><i aria-hidden="true" /><span>بتستلم عرض سعر مكتوب</span></p>
      </div>
    </section>
  );
}
