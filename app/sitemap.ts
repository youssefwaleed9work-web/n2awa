import type { MetadataRoute } from "next";
import { getProducts } from "@/lib/catalog";
import { SITE_URL } from "@/lib/site";

// Re-read the catalogue on the same window as the pages, so a product added in the admin shows up here without a redeploy.
export const revalidate = 300;

/** Public pages only: home, /products and one entry per product. /admin and /order/* are left out (and blocked in robots.ts). */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await getProducts();
  return [
    { url: SITE_URL },
    { url: `${SITE_URL}/products` },
    ...products.map((p) => ({ url: `${SITE_URL}/products/${encodeURIComponent(p.id)}` })),
  ];
}
