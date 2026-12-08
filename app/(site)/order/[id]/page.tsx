import type { Metadata } from "next";
import { connection } from "next/server";
import OrderConfirmed from "@/components/OrderConfirmed";
import { adminDb } from "@/lib/firebaseAdmin";
import { getProducts } from "@/lib/catalog";
import { orderRef, type OrderSummary } from "@/lib/contact";

export const metadata: Metadata = { title: "تم استلام طلبك — نقاوة", robots: { index: false, follow: false } };

const str = (v: unknown) => (v == null ? "" : String(v));
const num = (v: unknown) => (Number.isFinite(Number(v)) ? Number(v) : 0);

/**
 * The order is read with the Admin SDK (the public Firestore rules keep orders write-only). The URL carries the full,
 * unguessable Firestore id; only the customer who placed the order gets it. If the read is not possible the page falls back
 * to the copy the checkout kept in sessionStorage (see OrderConfirmed).
 */
async function loadOrder(id: string): Promise<OrderSummary | null> {
  if (!/^[A-Za-z0-9]{12,40}$/.test(id)) return null;
  try {
    const d = await adminDb().collection("orders").doc(id).get();
    if (!d.exists) return null;
    const x = d.data() ?? {};
    const names = new Map((await getProducts()).map((p) => [p.id, p.name]));
    const cart: Record<string, unknown>[] = Array.isArray(x.cart) ? x.cart : [];
    return {
      id, name: str(x.name), phone: str(x.phone), governorate: str(x.governorate), area: str(x.area), address: str(x.address),
      lines: cart.map((l) => ({ name: names.get(str(l.productId)) ?? str(l.productId), sizeLabel: str(l.sizeLabel), quantity: num(l.quantity), unitPrice: num(l.unitPrice) })),
      subtotal: num(x.subtotal), shipping: num(x.shipping), total: num(x.total),
    };
  } catch {
    return null;
  }
}

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  await connection(); // per request: never prerendered or cached
  const { id } = await params;
  return <OrderConfirmed id={id} shortRef={orderRef(id)} initial={await loadOrder(id)} />;
}
