import type { MetadataRoute } from "next";
import { getProducts } from "@/lib/catalog";
import { SITE_URL } from "@/lib/site";
import { productPath } from "@/lib/seo";

// Re-read the catalogue on the same window as the pages, so a product added in the admin shows up here without a redeploy.
export const revalidate = 300;

/** Public pages only: home, /products, one entry per product, /corporate and /quote. /admin and /order/* are left out (and blocked in robots.ts). */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await getProducts();
  return [
    { url: SITE_URL },
    { url: `${SITE_URL}/products` },
    ...products.map((p) => ({ url: SITE_URL + productPath(p.id) })),
    { url: `${SITE_URL}/corporate` },
    { url: `${SITE_URL}/quote` },
  ];
}
