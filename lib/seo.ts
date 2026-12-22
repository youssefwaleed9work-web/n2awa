import type { Metadata } from "next";
import { EMAIL } from "@/lib/contact";
import { SITE_URL } from "@/lib/site";
import type { Product } from "@/lib/products";

export const abs = (path: string) => SITE_URL + path;
export const productPath = (id: string) => `/products/${encodeURIComponent(id)}`;

/** Title, description, canonical, Open Graph and Twitter card of a route. (Next merges openGraph shallowly: set it whole.) */
export function pageMeta({ title, description, path, image, imageAlt }: { title: string; description: string; path: string; image: string; imageAlt: string }): Metadata {
  const images = [{ url: image, alt: imageAlt }];
  return {
    title, description,
    alternates: { canonical: path },
    openGraph: { type: "website", siteName: "نقاوة", locale: "ar_EG", title, description, url: path, images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

/** Share image of a product: its cutout on the brand green (public/images/og). A photo added later is shared as it is. */
const OG = new Set(["wadi", "medjool", "stuffed-almond", "stuffed-cashew", "stuffed-mix", "ajwa-paste"]);
export function productOg(p: Product) {
  const m = /\/([\w-]+)\.webp$/.exec(p.img);
  return m && OG.has(m[1]) ? `/images/og/${m[1]}.jpg` : p.img;
}

const ORG_ID = abs("/#organization");
/** On every public page. `sameAs` lists the brand's official profiles: add their URLs here. Left out while there are none. */
const PROFILES: string[] = [];
export const organizationLd = {
  "@type": "Organization", "@id": ORG_ID, name: "نقاوة", alternateName: "Naqawa", url: SITE_URL,
  logo: abs("/images/og/logo.png"), email: EMAIL,
  ...(PROFILES.length ? { sameAs: PROFILES } : {}),
};
export const websiteLd = { "@type": "WebSite", "@id": abs("/#website"), name: "نقاوة", alternateName: "Naqawa", url: SITE_URL, inLanguage: "ar", publisher: { "@id": ORG_ID } };

/** One offer per size, at the price the cart charges. compareAtPrice is deliberately not marked up. */
export const productLd = (p: Product) => ({
  "@type": "Product", name: p.name, alternateName: p.latin, description: p.lead || p.short, image: [abs(p.img)], sku: p.id, brand: { "@type": "Brand", name: "نقاوة" },
  offers: p.sizes.map((s) => ({
    "@type": "Offer", name: `${p.name} — ${s.label}`, price: s.price, priceCurrency: "EGP",
    availability: "https://schema.org/InStock", // hidden products (available: false) never reach the site
    itemCondition: "https://schema.org/NewCondition", url: abs(productPath(p.id)), seller: { "@id": ORG_ID },
  })),
});
export const breadcrumbLd = (p: Product) => ({
  "@type": "BreadcrumbList",
  itemListElement: ([["الرئيسية", "/"], ["المنتجات", "/products"], [p.name, productPath(p.id)]] as const)
    .map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: abs(path) })),
});
