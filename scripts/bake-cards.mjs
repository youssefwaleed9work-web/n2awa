// Bakes the radial `.mask` (radial-gradient(circle closest-side at 50% 50%, #000 88%, transparent 100%)) into the card
// photos as real alpha, so cards need no CSS mask at paint time. Output: public/images/products/card/<name>.webp (1000px).
// The photos are cropped so the dates fill ~80% of the frame; the old 50%→71% farthest-corner mask cut into them.
// Run: node scripts/bake-cards.mjs
import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";

const dir = "public/images/products", out = path.join(dir, "card"), SIZE = 1000;
fs.mkdirSync(out, { recursive: true });
const names = ["wadi", "medjool", "stuffed-almond", "stuffed-cashew", "stuffed-mix", "ajwa-paste", "saidi"];

// alpha plane: 1 up to 88% of the closest-side radius, linear to 0 at 100% (same interpolation as the CSS gradient)
const alpha = Buffer.alloc(SIZE * SIZE);
const rMax = SIZE / 2, r0 = 0.88 * rMax, r1 = rMax;
for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
  const r = Math.hypot(x + 0.5 - SIZE / 2, y + 0.5 - SIZE / 2);
  alpha[y * SIZE + x] = Math.round(255 * Math.min(1, Math.max(0, (r1 - r) / (r1 - r0))));
}
for (const n of names) {
  const src = path.join(dir, n + ".jpg");
  if (!fs.existsSync(src)) continue;
  const rgb = await sharp(src).resize(SIZE, SIZE, { fit: "cover" }).removeAlpha().raw().toBuffer();
  const rgba = Buffer.alloc(SIZE * SIZE * 4);
  for (let i = 0; i < SIZE * SIZE; i++) { rgba[i*4] = rgb[i*3]; rgba[i*4+1] = rgb[i*3+1]; rgba[i*4+2] = rgb[i*3+2]; rgba[i*4+3] = alpha[i]; }
  const f = path.join(out, n + ".webp");
  await sharp(rgba, { raw: { width: SIZE, height: SIZE, channels: 4 } }).webp({ quality: 82, alphaQuality: 100, effort: 5 }).toFile(f);
  console.log(n, fs.statSync(path.join(dir, n + ".jpg")).size >> 10, "KB jpg ->", fs.statSync(f).size >> 10, "KB webp");
}

// Detail-view photos: 1040px WebP (the overlay shows them at <=520 CSS px, so 2x is enough) -> public/images/products/detail/
const dOut = path.join(dir, "detail");
fs.mkdirSync(dOut, { recursive: true });
for (const n of ["saidi-cut", "medjool-cut", "wadi", "stuffed-almond", "stuffed-cashew", "stuffed-mix", "ajwa-paste", "medjool", "saidi"]) {
  const src = path.join(dir, n + ".jpg");
  if (!fs.existsSync(src)) continue;
  const f = path.join(dOut, n + ".webp");
  await sharp(src).resize(1040, 1040, { fit: "cover" }).webp({ quality: 80, effort: 5 }).toFile(f);
  console.log("detail", n, fs.statSync(src).size >> 10, "KB jpg ->", fs.statSync(f).size >> 10, "KB webp");
}
