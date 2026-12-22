import "server-only";
import type { DocumentSnapshot } from "firebase-admin/firestore";
import { adminDb } from "@/lib/firebaseAdmin";

/** Plain, serialisable shapes of the Firestore docs the admin shows (Timestamps become epoch ms). */

export const STATUSES = ["new", "confirmed", "shipped", "delivered", "cancelled"] as const;

export type AdminLine = { productId: string; name: string; sizeLabel: string; quantity: number; unitPrice: number };
export type StatusStep = { status: string; at: number };
export type AdminOrder = {
  id: string; createdAt: number; name: string; phone: string; governorate: string; area: string; address: string; notes: string;
  cart: AdminLine[]; subtotal: number; shipping: number; total: number; status: string; history: StatusStep[];
};
export type AdminInquiry = {
  /** orderDetails: free text describing the order. Enquiries from before it existed have none: "" (shown as «—»). */
  id: string; createdAt: number; type: "bulk" | "corp"; contactName: string; phone: string; email: string; orderDetails: string;
};
export type AdminReview = { id: string; name: string; text: string; order: number; published: boolean };
export type NavCounts = { orders?: number; inquiries?: number; products?: number; reviews?: number };

const ms = (v: unknown) => (v as { toMillis?: () => number } | undefined)?.toMillis?.() ?? (typeof v === "number" ? v : 0);
const s = (v: unknown) => (v == null ? "" : String(v));
const n = (v: unknown) => (Number.isFinite(Number(v)) ? Number(v) : 0);

/** productId → Arabic name, so cart lines read «صعيدي · علبة خشب ٩٠٠ جم × ١» instead of ids. */
export async function productNames() {
  const p = await adminDb().collection("products").get();
  return { names: new Map(p.docs.map((d) => [d.id, s(d.data().nameAr) || d.id])), count: p.size };
}

export function toOrder(d: DocumentSnapshot, names: Map<string, string>): AdminOrder {
  const x = d.data() ?? {};
  const cart = Array.isArray(x.cart) ? x.cart : [];
  const status = (STATUSES as readonly string[]).includes(x.status) ? x.status : "new";
  const history = (Array.isArray(x.statusHistory) ? x.statusHistory : [])
    .map((h: Record<string, unknown>) => ({ status: s(h.status), at: ms(h.at) }))
    .filter((h: StatusStep) => h.status && h.at)
    .sort((a: StatusStep, b: StatusStep) => a.at - b.at);
  return {
    id: d.id, createdAt: ms(x.createdAt), name: s(x.name), phone: s(x.phone), governorate: s(x.governorate), area: s(x.area),
    address: s(x.address), notes: s(x.notes), subtotal: n(x.subtotal), shipping: n(x.shipping), total: n(x.total), status, history,
    cart: cart.map((l: Record<string, unknown>) => ({
      productId: s(l.productId), name: names.get(s(l.productId)) ?? s(l.productId), sizeLabel: s(l.sizeLabel), quantity: n(l.quantity), unitPrice: n(l.unitPrice),
    })),
  };
}

export function toInquiry(d: DocumentSnapshot): AdminInquiry {
  const x = d.data() ?? {};
  return {
    id: d.id, createdAt: ms(x.createdAt), type: x.type === "corp" ? "corp" : "bulk", contactName: s(x.contactName), phone: s(x.phone), email: s(x.email),
    orderDetails: s(x.orderDetails),
  };
}

export function toReview(d: DocumentSnapshot): AdminReview {
  const x = d.data() ?? {};
  return { id: d.id, name: s(x.name), text: s(x.text), order: n(x.order), published: x.published === true };
}

/** Sidebar badges for pages that don't load the lists themselves (cheap aggregate counts). */
export async function navCounts(): Promise<NavCounts> {
  try {
    const db = adminDb();
    const [o, i, p, r] = await Promise.all(["orders", "inquiries", "products", "reviews"].map((c) => db.collection(c).count().get()));
    return { orders: o.data().count, inquiries: i.data().count, products: p.data().count, reviews: r.data().count };
  } catch {
    return {};
  }
}

export const adminEmail = () => process.env.ADMIN_EMAIL ?? "";
