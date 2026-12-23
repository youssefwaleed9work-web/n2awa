// One-off: the prices on the site are already 10% off. Stores the price before that discount as each size's `compareAtPrice`,
// Math.round(price / 0.9), so the site can show it. مجدول is not discounted: its document is never written.
// Run:  node --env-file=.env.local scripts/backfill-compare-at.mjs           (prints what it would write)
//       node --env-file=.env.local scripts/backfill-compare-at.mjs --write   (writes it)
// A size that already has a compareAtPrice is left alone, so re-running never overwrites a value edited in /admin.
import { cert, initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

const NOT_DISCOUNTED = new Set(["medjool"]);
const write = process.argv.includes("--write");

initializeApp({
  credential: cert({
    projectId: process.env.FIREBASE_ADMIN_PROJECT_ID,
    clientEmail: process.env.FIREBASE_ADMIN_CLIENT_EMAIL,
    privateKey: (process.env.FIREBASE_ADMIN_PRIVATE_KEY ?? "").replace(/\\n/g, "\n"),
  }),
});
const db = getFirestore();
const { docs } = await db.collection("products").get();
let n = 0;
for (const { id, ref } of docs) {
  if (NOT_DISCOUNTED.has(id)) { console.log("skip  ", id, "(not discounted)"); continue; }
  // a transaction: `sizes` is one array field, so a save in /admin at the same moment must not be lost
  const log = await db.runTransaction(async (tx) => {
    const lines = [];
    const sizes = ((await tx.get(ref)).data()?.sizes ?? []).map((s) => {
      if (s.compareAtPrice != null) { lines.push(`keep   ${id} · ${s.label}: ${s.price}, was ${s.compareAtPrice}`); return s; }
      const compareAtPrice = Math.round(s.price / 0.9);
      const pct = Math.round(((compareAtPrice - s.price) / compareAtPrice) * 100);
      lines.push(`${write ? "wrote " : "would "} ${id} · ${s.label}: ${s.price}, was ${compareAtPrice} (−${pct}%)`);
      return { ...s, compareAtPrice };
    });
    if (write && lines.some((l) => l.startsWith("wrote"))) tx.update(ref, { sizes });
    return lines;
  });
  n += log.filter((l) => !l.startsWith("keep")).length;
  console.log(log.join("\n"));
}
console.log(write ? `done — ${n} sizes written` : `dry run — ${n} sizes to write; add --write to apply`);
