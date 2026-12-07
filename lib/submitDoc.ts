// The Firebase SDK is ~440 KB. It is only needed when a form is submitted, so it is loaded on demand (and warmed on the
// first interaction with a form) instead of being bundled into every page.
export async function submitDoc(coll: "orders" | "inquiries", data: Record<string, unknown>) {
  const [{ addDoc, collection, serverTimestamp }, { db }] = await Promise.all([import("firebase/firestore"), import("@/lib/firebase")]);
  return addDoc(collection(db, coll), { ...data, createdAt: serverTimestamp() });
}
export function warmFirestore() { void import("firebase/firestore"); void import("@/lib/firebase"); }
