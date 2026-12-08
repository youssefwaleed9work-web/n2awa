import "server-only";
import { readdir } from "node:fs/promises";
import path from "node:path";

const KNOWN = ["ajwa-paste.webp", "medjool-cut.jpg", "medjool-cutout.webp", "medjool-hero.jpg", "medjool.webp", "saidi-cut.jpg", "saidi-cutout.webp", "saidi.jpg", "stuffed-almond.webp", "stuffed-cashew.webp", "stuffed-mix.webp", "wadi.webp"];

/** Image files committed under public/images/products, as site paths. */
export async function listProductImages(): Promise<string[]> {
  let files: string[];
  try { files = await readdir(path.join(process.cwd(), "public", "images", "products")); } catch { files = KNOWN; }
  // a .png beside a same-named .webp is the cutout's fallback master, not a separate choice
  return files.filter((f) => /\.(jpe?g|webp)$/i.test(f) || (/\.png$/i.test(f) && !files.includes(f.replace(/\.png$/i, ".webp")))).sort().map((f) => "/images/products/" + f);
}
