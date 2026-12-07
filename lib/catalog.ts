import "server-only";
import { unstable_cache } from "next/cache";
import { adminDb } from "@/lib/firebaseAdmin";
import { FALLBACK_PRODUCTS, fromDoc, type Product, type ProductDoc } from "@/lib/products";

export const CATALOG_TAG = "products";
export const CATALOG_REVALIDATE = 300; // seconds

/** Reads the catalogue once per revalidate window (not once per page view). Throws on failure so a failure is never cached. */
const load = unstable_cache(
  async (): Promise<Product[]> => {
    const snap = await adminDb().collection("products").get();
    if (snap.empty) throw new Error("products collection is empty");
    return snap.docs
      .map((d) => d.data() as ProductDoc)
      .filter((d) => d.available !== false && d.nameAr && Array.isArray(d.sizes) && d.sizes.length > 0)
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
      .map(fromDoc);
  },
  ["catalog-v1"],
  { revalidate: CATALOG_REVALIDATE, tags: [CATALOG_TAG] },
);

export async function getProducts(): Promise<Product[]> {
  try { return await load(); } catch { return FALLBACK_PRODUCTS; }
}

export async function getProduct(id: string) {
  return (await getProducts()).find((p) => p.id === id) ?? null;
}
