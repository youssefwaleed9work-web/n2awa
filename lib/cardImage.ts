// Card photos have the radial mask baked into real alpha (scripts/bake-cards.mjs), so cards need no CSS mask at paint time.
// Any other image (e.g. one picked in /admin that has not been baked) falls back to the original file + the CSS .mask.
const BAKED = new Set(["wadi", "medjool", "stuffed-almond", "stuffed-cashew", "stuffed-mix", "ajwa-paste", "saidi"]);
export function cardImage(src: string): { src: string; mask: boolean } {
  const m = /^\/images\/products\/([\w-]+)\.jpg$/.exec(src);
  return m && BAKED.has(m[1]) ? { src: `/images/products/card/${m[1]}.webp`, mask: false } : { src, mask: true };
}

// Detail-view photo: a 1040px WebP variant of the same shot (scripts/bake-cards.mjs), original file for anything else.
const DETAIL = new Set(["saidi-cut", "medjool-cut", "wadi", "stuffed-almond", "stuffed-cashew", "stuffed-mix", "ajwa-paste", "medjool", "saidi"]);
export function detailImage(src: string): string {
  const m = /^\/images\/products\/([\w-]+)\.jpg$/.exec(src);
  return m && DETAIL.has(m[1]) ? `/images/products/detail/${m[1]}.webp` : src;
}
