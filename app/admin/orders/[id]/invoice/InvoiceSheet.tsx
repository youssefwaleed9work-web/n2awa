import type { AdminOrder } from "@/lib/adminData";
import { EMAIL } from "@/lib/contact";
import PrintButton from "./PrintButton";

const ar = (n: number) => n.toLocaleString("ar-EG");
const money = (n: number) => ar(n) + " ج.م";
const ref = (id: string) => "#" + id.slice(0, 6).toUpperCase();

/** The A4 invoice sheet (screen: a sheet on grey with a «طباعة» button; print: black on white, 14mm margins). */
export default function InvoiceSheet({ order }: { order: AdminOrder }) {
  const date = order.createdAt ? new Date(order.createdAt).toLocaleDateString("ar-EG", { day: "numeric", month: "long", year: "numeric" }) : "—";
  const place = [order.governorate, order.area].filter(Boolean).join(" · ");
  return (
    <div className="inv">
      <div className="invBar"><PrintButton /></div>
      <article className="invSheet">
        <header className="invHead">
          <div>
            <div className="invMark">نَقَــاوَة</div>
            <div className="invMarkSub">تمور مختارة</div>
          </div>
          <div className="invTitle">
            <h1>فاتورة</h1>
            <div className="no">{ref(order.id)}</div>
            <div className="date">{date}</div>
          </div>
        </header>

        <section className="invCust">
          <h2>العميل</h2>
          <dl>
          <dt>الاسم</dt><dd>{order.name || "—"}</dd>
          <dt>الموبايل</dt><dd dir="ltr" style={{ textAlign: "right" }}>{order.phone || "—"}</dd>
          <dt>المحافظة</dt><dd>{place || "—"}</dd>
          <dt>العنوان</dt><dd>{order.address || "—"}</dd>
          </dl>
        </section>

        <table className="invItems">
          <thead><tr><th>المنتج</th><th>الحجم</th><th>الكمية</th><th>سعر الوحدة</th><th>الإجمالي</th></tr></thead>
          <tbody>
            {order.cart.map((l, k) => (
              <tr key={k}><td>{l.name}</td><td>{l.sizeLabel}</td><td>{ar(l.quantity)}</td><td>{money(l.unitPrice)}</td><td>{money(l.unitPrice * l.quantity)}</td></tr>
            ))}
          </tbody>
        </table>

        <div className="invSums">
          <div><span>المنتجات</span><span>{money(order.subtotal)}</span></div>
          <div><span>الشحن</span><span>{order.shipping ? money(order.shipping) : "مجاني"}</span></div>
          <div className="tot"><span>الإجمالي</span><span>{money(order.total)}</span></div>
        </div>

        <p className="invPay">طريقة الدفع: الدفع عند الاستلام</p>

        <footer className="invFoot">
          <span>واتساب: <span dir="ltr">010 2351 0456</span></span>
          <span dir="ltr">{EMAIL}</span>
          <span className="thanks">شكرًا لثقتك في نقاوة</span>
        </footer>
      </article>
    </div>
  );
}
