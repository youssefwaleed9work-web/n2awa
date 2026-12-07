// One-off: uploads the fallback catalogue (lib/products.ts) to the Firestore `products` collection.
// Run:  node --env-file=.env.local scripts/seed-products.mjs
// Re-running overwrites those documents with the code values (use --keep-existing to skip ids that already exist).
import { cert, initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { FALLBACK_PRODUCTS, toDoc } from "../lib/products.ts";

initializeApp({
  credential: cert({
    projectId: process.env.FIREBASE_ADMIN_PROJECT_ID,
    clientEmail: process.env.FIREBASE_ADMIN_CLIENT_EMAIL,
    privateKey: (process.env.FIREBASE_ADMIN_PRIVATE_KEY ?? "").replace(/\\n/g, "\n"),
  }),
});
const db = getFirestore();
const keep = process.argv.includes("--keep-existing");
for (const [i, p] of FALLBACK_PRODUCTS.entries()) {
  const ref = db.collection("products").doc(p.id);
  if (keep && (await ref.get()).exists) { console.log("skip  ", p.id); continue; }
  await ref.set(toDoc(p, i + 1));
  console.log("wrote ", p.id, "order", i + 1);
}
console.log("done —", FALLBACK_PRODUCTS.length, "products");
