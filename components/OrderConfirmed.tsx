"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { money } from "@/lib/st";
import { DELIVERY_NOTE, PHONE_DISPLAY, orderStoreKey, waHref, type OrderSummary } from "@/lib/contact";

/**
 * «تم استلام طلبك» (globals.css, .oc*). The drawn tick is the entrance; nothing closes or navigates on its own.
 * `initial` comes from the server; when it could not be read, the copy the checkout kept in sessionStorage is used.
 */
export default function OrderConfirmed({ id, shortRef, initial }: { id: string; shortRef: string; initial: OrderSummary | null }) {
  const [o, setO] = useState<OrderSummary | null>(initial);
  const [looked, setLooked] = useState(!!initial);
  useEffect(() => {
    if (initial) return;
    try { const raw = sessionStorage.getItem(orderStoreKey(id)); if (raw) setO(JSON.parse(raw) as OrderSummary); } catch {}
    setLooked(true);
  }, [id, initial]);

  const ar = (n: number) => n.toLocaleString("ar-EG");
  const wa = waHref(`أهلاً نقاوة، بخصوص طلبي رقم ${shortRef}`);

  if (looked && !o) {
    return (
      <main className="oc">
        <div className="hdSpacer" />
        <div className="ocCard">
          <h1 className="ocH">مش لاقيين الطلب ده</h1>
          <p className="ocP">لو لسه طالب، كلمنا على واتساب ومعاك رقم الطلب <b dir="ltr">{shortRef}</b> وهنراجعه معاك.</p>
          <div className="ocCtas">
            <a className="btn btn-gold" href={wa} target="_blank" rel="noopener noreferrer">كلمنا على واتساب</a>
            <Link className="btn btn-ghost" href="/#products">تسوّق تاني</Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="oc">
      <div className="hdSpacer" />
      <div className="ocCard">
        <svg className="ocTick" width="84" height="84" viewBox="0 0 76 76" fill="none" aria-hidden="true">
          <circle cx="38" cy="38" r="35" stroke="#D4B98A" strokeWidth="1.5" className="drawC"></circle>
          <path d="M24 39l10 10 19-21" stroke="#D4B98A" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="drawK"></path>
        </svg>
        <span className="ocEn ocUp" style={{ animationDelay: ".5s" }}>ORDER RECEIVED</span>
        <h1 className="ocH ocUp" style={{ animationDelay: ".62s" }}>تم استلام طلبك</h1>
        <p className="ocRef ocUp" style={{ animationDelay: ".72s" }}>رقم الطلب <b dir="ltr">{shortRef}</b></p>

        {o && (
          <div className="ocUp ocBody" style={{ animationDelay: ".85s" }}>
            <p className="ocCall">
              هنكلمك على <b dir="ltr">{o.phone}</b> خلال ٢٤ ساعة لتأكيد الطلب.
            </p>

            <section className="ocSec" aria-label="الطلب">
              <ul className="ocLines">
                {o.lines.map((l, i) => (
                  <li key={i}>
                    <span className="nm">{l.name}<small>{l.sizeLabel} × {ar(l.quantity)}</small></span>
                    <span className="pr">{money(l.unitPrice * l.quantity)}</span>
                  </li>
                ))}
              </ul>
              <div className="ocTot">
                <div><span>المنتجات</span><span>{money(o.subtotal)}</span></div>
                <div><span>الشحن</span><span>{o.shipping ? money(o.shipping) : "مجاني"}</span></div>
                <div className="g"><span>الإجمالي · الدفع عند الاستلام</span><span className="v">{money(o.total)}</span></div>
              </div>
            </section>

            <section className="ocSec ocAddr" aria-label="عنوان التوصيل">
              <span className="ocLab">التوصيل إلى</span>
              <span>{o.name}</span>
              <span>{o.address}</span>
              <span className="mut">{[o.area, o.governorate].filter(Boolean).join("، ")}</span>
              <span className="mut">{DELIVERY_NOTE}</span>
            </section>

            <p className="ocWa">
              عندك سؤال؟ كلمنا على واتساب{" "}
              <a href={wa} target="_blank" rel="noopener noreferrer" dir="ltr">{PHONE_DISPLAY}</a>
            </p>
          </div>
        )}

        <div className="ocCtas ocUp" style={{ animationDelay: "1s" }}>
          <Link className="btn btn-gold" href="/#products">تسوّق تاني</Link>
        </div>
      </div>
    </main>
  );
}
