import "server-only";
import { unstable_cache } from "next/cache";
import { adminDb } from "@/lib/firebaseAdmin";

export const REVIEWS_TAG = "reviews";
export type Review = { id: string; name: string; text: string };

/** Published reviews in their /admin order. Every change in /admin expires the tag (app/admin/actions.ts). */
const load = unstable_cache(
  async (): Promise<Review[]> => {
    const snap = await adminDb().collection("reviews").get();
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as { name?: string; text?: string; order?: number; published?: boolean }) }))
      .filter((r) => r.published === true && r.name && r.text)
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
      .map((r) => ({ id: r.id, name: r.name!, text: r.text! }));
  },
  ["reviews-v1"],
  { revalidate: 300, tags: [REVIEWS_TAG] },
);

/** [] when there are none or they can't be read: the section then doesn't render. */
export async function getReviews(): Promise<Review[]> {
  try { return await load(); } catch { return []; }
}
