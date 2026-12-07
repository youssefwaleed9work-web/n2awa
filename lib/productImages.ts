import "server-only";
import { readdir } from "node:fs/promises";
import path from "node:path";

const KNOWN = ["ajwa-paste.jpg", "medjool-cut.jpg", "medjool-cutout.webp", "medjool-hero.jpg", "medjool.jpg", "saidi-cut.jpg", "saidi-cutout.webp", "saidi.jpg", "stuffed-almond.jpg", "stuffed-cashew.jpg", "stuffed-mix.jpg", "wadi.jpg"];

/** Image files committed under public/images/products, as site paths. */
export async function listProductImages(): Promise<string[]> {
  let files: string[];
  try { files = await readdir(path.join(process.cwd(), "public", "images", "products")); } catch { files = KNOWN; }
  return files.filter((f) => /\.(jpe?g|png|webp)$/i.test(f)).sort().map((f) => "/images/products/" + f);
}
