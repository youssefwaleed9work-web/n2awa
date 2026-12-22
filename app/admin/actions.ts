"use server";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath, updateTag } from "next/cache";
import { listProductImages } from "@/lib/productImages";
import type { ProductDoc } from "@/lib/products";
import { CATALOG_TAG } from "@/lib/catalog";
import { REVIEWS_TAG } from "@/lib/reviews";
import { COOKIE, credentialsOk, isAdmin, rateLimited, recordFail, sessionToken } from "@/lib/adminAuth";
import { adminDb } from "@/lib/firebaseAdmin";
import { FieldValue } from "firebase-admin/firestore";
import { STATUSES, productNames, toInquiry, toOrder, type AdminInquiry, type AdminOrder } from "@/lib/adminData";

export async function login(_prev: unknown, fd: FormData) {
  const h = await headers();
  const ip = (h.get("x-forwarded-for")?.split(",")[0] ?? h.get("x-real-ip") ?? "unknown").trim();
  if (rateLimited(ip)) return { error: "محاولات كتير غلط. استنى دقيقة وجرّب تاني." };
  if (!credentialsOk(String(fd.get("email") ?? ""), String(fd.get("password") ?? ""))) {
    recordFail(ip);
    return { error: "بيانات الدخول غير صحيحة" };
  }
  (await cookies()).set(COOKIE, sessionToken(), { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/admin", maxAge: 60 * 60 * 12 });
  redirect("/admin");
}

export async function logout() {
  (await cookies()).delete({ name: COOKIE, path: "/admin" });
  redirect("/admin");
}

type Res = { ok: boolean; error?: string };

// ---------------- orders & enquiries ----------------

export type DashboardData =
  | { ok: true; orders: AdminOrder[]; inquiries: AdminInquiry[]; productCount: number; reviewCount: number }
  | { ok: false; error: string };

/** Everything the dashboard shows, newest first, as plain serialisable objects. */
export async function loadDashboard(): Promise<DashboardData> {
  if (!(await isAdmin())) return { ok: false, error: "انتهت الجلسة. سجّل دخول تاني." };
  try {
    const db = adminDb();
    const [o, i, p, r] = await Promise.all([
      db.collection("orders").orderBy("createdAt", "desc").limit(200).get(),
      db.collection("inquiries").orderBy("createdAt", "desc").limit(200).get(),
      productNames(),
      db.collection("reviews").count().get(),
    ]);
    return { ok: true, orders: o.docs.map((d) => toOrder(d, p.names)), inquiries: i.docs.map(toInquiry), productCount: p.count, reviewCount: r.data().count };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : String(e) };
  }
}

/** Saves an order's status (called straight from the status menu) and appends it to the order's statusHistory. */
export async function updateOrderStatus(id: string, status: string): Promise<Res & { at?: number }> {
  if (!(await isAdmin())) return { ok: false, error: "انتهت الجلسة. سجّل دخول تاني." };
  if (!id || !(STATUSES as readonly string[]).includes(status)) return { ok: false, error: "حالة غير صالحة" };
  try {
    const at = Date.now();
    await adminDb().collection("orders").doc(id).update({ status, statusHistory: FieldValue.arrayUnion({ status, at }) });
    return { ok: true, at };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : String(e) };
  }
}

// ---------------- products ----------------

const need = async () => { if (!(await isAdmin())) redirect("/admin"); };
const str = (v: unknown, max = 2000) => String(v ?? "").trim().slice(0, max);

export async function saveProduct(input: {
  id: string; nameAr: string; nameLatin: string; short: string; lead: string; notes: string;
  cardImage: string; detailImage: string; available: boolean; sizes: { label: string; price: number; compareAtPrice: number | null }[];
  isBestSeller: boolean; bestSellerOrder: number | null;
}): Promise<Res> {
  await need();
  const id = str(input.id, 60);
  if (!/^[a-z0-9-]+$/.test(id)) return { ok: false, error: "id غير صالح" };
  const nameAr = str(input.nameAr, 80), nameLatin = str(input.nameLatin, 80);
  if (!nameAr || !nameLatin) return { ok: false, error: "الاسم العربي واللاتيني مطلوبين." };
  const sizes = (input.sizes ?? []).map((s) => ({ label: str(s.label, 80), price: Number(s.price), compareAtPrice: s.compareAtPrice == null ? null : Number(s.compareAtPrice) }));
  if (!sizes.length) return { ok: false, error: "لازم يبقى فيه حجم واحد على الأقل." };
  if (sizes.some((s) => !s.label || !Number.isFinite(s.price) || s.price <= 0)) return { ok: false, error: "كل حجم محتاج اسم وسعر أكبر من صفر." };
  if (sizes.some((s) => s.compareAtPrice !== null && !(Number.isFinite(s.compareAtPrice) && s.compareAtPrice > s.price))) return { ok: false, error: "السعر قبل الخصم لازم يكون أعلى من السعر الحالي، أو سيبه فاضي." };
  const bestSellerOrder = input.bestSellerOrder == null ? null : Number(input.bestSellerOrder);
  if (bestSellerOrder !== null && !Number.isFinite(bestSellerOrder)) return { ok: false, error: "ترتيب الأكثر مبيعاً لازم يكون رقم." };
  const imgs = await listProductImages();
  if (!imgs.includes(input.cardImage) || !imgs.includes(input.detailImage)) return { ok: false, error: "الصورة لازم تكون من الملفات الموجودة في المشروع." };
  const ref = adminDb().collection("products").doc(id);
  if (!(await ref.get()).exists) return { ok: false, error: "المنتج مش موجود." };
  await ref.update({ nameAr, nameLatin, short: str(input.short), lead: str(input.lead), notes: str(input.notes), cardImage: input.cardImage, detailImage: input.detailImage, available: !!input.available, sizes, isBestSeller: !!input.isBestSeller, bestSellerOrder });
  revalidatePath("/admin/products");
  return { ok: true };
}

export async function createProduct(fd: FormData) {
  await need();
  const id = str(fd.get("id"), 60).toLowerCase(), nameAr = str(fd.get("nameAr"), 80), nameLatin = str(fd.get("nameLatin"), 80);
  if (!/^[a-z0-9-]+$/.test(id) || !nameAr || !nameLatin) return;
  const col = adminDb().collection("products");
  if ((await col.doc(id).get()).exists) return;
  const all = await col.get();
  const order = all.docs.reduce((m, d) => Math.max(m, Number(d.data().order) || 0), 0) + 1;
  const img = (await listProductImages())[0] ?? "";
  const doc: ProductDoc = { id, nameAr, nameLatin, short: "", lead: "", notes: "", specsR: [], specsL: [], cardImage: img, detailImage: img, sizes: [], order, available: false, isBestSeller: false, bestSellerOrder: null };
  await col.doc(id).set(doc);
  revalidatePath("/admin/products");
}

export async function moveProduct(fd: FormData) {
  await need();
  const id = str(fd.get("id")), dir = fd.get("dir") === "up" ? -1 : 1;
  const col = adminDb().collection("products");
  const docs = (await col.get()).docs.sort((a, b) => (Number(a.data().order) || 0) - (Number(b.data().order) || 0));
  const i = docs.findIndex((d) => d.id === id), j = i + dir;
  if (i < 0 || j < 0 || j >= docs.length) return;
  // normalise to 1..n, then swap the two neighbours
  const ids = docs.map((d) => d.id); [ids[i], ids[j]] = [ids[j], ids[i]];
  const batch = adminDb().batch();
  ids.forEach((pid, k) => batch.update(col.doc(pid), { order: k + 1 }));
  await batch.commit();
  revalidatePath("/admin/products");
}

/** Makes the public site pick up catalogue changes immediately instead of waiting for the ~5 min cache window. */
export async function refreshSite() {
  await need();
  updateTag(CATALOG_TAG);
  revalidatePath("/", "layout");
}

// ---------------- reviews ----------------
// Unlike products, a change here is live at once: unpublishing a review has to take it off the site straight away.

const reviewsCol = () => adminDb().collection("reviews");
const reviewsChanged = () => { updateTag(REVIEWS_TAG); revalidatePath("/admin/reviews"); };
const reviewFields = (input: { name: string; text: string }) => ({ name: str(input.name, 80), text: str(input.text, 1000) });
const NO_REVIEW = "الاسم ونص الرأي مطلوبين.";

export async function saveReview(input: { id: string; name: string; text: string }): Promise<Res> {
  await need();
  const f = reviewFields(input), id = str(input.id, 60);
  if (!id || !f.name || !f.text) return { ok: false, error: NO_REVIEW };
  try { await reviewsCol().doc(id).update(f); } catch (e) { return { ok: false, error: e instanceof Error ? e.message : String(e) }; }
  reviewsChanged();
  return { ok: true };
}

/** Added unpublished, at the end of the list. */
export async function addReview(input: { name: string; text: string }): Promise<Res> {
  await need();
  const f = reviewFields(input);
  if (!f.name || !f.text) return { ok: false, error: NO_REVIEW };
  try {
    const order = (await reviewsCol().get()).docs.reduce((m, d) => Math.max(m, Number(d.data().order) || 0), 0) + 1;
    await reviewsCol().add({ ...f, order, published: false, createdAt: FieldValue.serverTimestamp() });
  } catch (e) { return { ok: false, error: e instanceof Error ? e.message : String(e) }; }
  reviewsChanged();
  return { ok: true };
}

export async function publishReview(id: string, published: boolean): Promise<Res> {
  await need();
  try { await reviewsCol().doc(str(id, 60)).update({ published: !!published }); } catch (e) { return { ok: false, error: e instanceof Error ? e.message : String(e) }; }
  reviewsChanged();
  return { ok: true };
}

export async function moveReview(id: string, dir: "up" | "down"): Promise<Res> {
  await need();
  try {
    const ids = (await reviewsCol().get()).docs.sort((a, b) => (Number(a.data().order) || 0) - (Number(b.data().order) || 0)).map((d) => d.id);
    const i = ids.indexOf(id), j = i + (dir === "up" ? -1 : 1);
    if (i < 0 || j < 0 || j >= ids.length) return { ok: true };
    [ids[i], ids[j]] = [ids[j], ids[i]];
    const batch = adminDb().batch();
    ids.forEach((rid, k) => batch.update(reviewsCol().doc(rid), { order: k + 1 }));
    await batch.commit();
  } catch (e) { return { ok: false, error: e instanceof Error ? e.message : String(e) }; }
  reviewsChanged();
  return { ok: true };
}
