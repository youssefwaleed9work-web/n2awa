import type { Metadata } from "next";
import { isAdmin } from "@/lib/adminAuth";
import { adminDb } from "@/lib/firebaseAdmin";
import { productNames, toOrder } from "@/lib/adminData";
import LoginForm from "../../../LoginForm";
import InvoiceSheet from "./InvoiceSheet";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "فاتورة — نقاوة", robots: { index: false, follow: false } };

/** Printable A4 invoice for one order (orders only: enquiries are quote requests, not sales). */
export default async function Invoice({ params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) return <LoginForm />;
  const { id } = await params;

  let order = null, error = "";
  try {
    const [snap, p] = await Promise.all([adminDb().collection("orders").doc(id).get(), productNames()]);
    if (snap.exists) order = toOrder(snap, p.names);
  } catch (e) { error = e instanceof Error ? e.message : String(e); }

  if (!order) {
    return (
      <div className="inv">
        <div className="invMissing">
          <p style={{ margin: "0 0 14px", fontSize: 16 }}>{error ? "ما قدرناش نقرا الطلب." : "الطلب ده مش موجود."}</p>
          {error && <p style={{ margin: "0 0 14px", color: "#8A2E1F", direction: "ltr" }}>{error}</p>}
          <a className="adBtn" href="/admin">ارجع للطلبات</a>
        </div>
      </div>
    );
  }

  return <InvoiceSheet order={order} />;
}
