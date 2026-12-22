import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProductDetail from "@/components/ProductDetail";
import JsonLd from "@/components/JsonLd";
import { breadcrumbLd, pageMeta, productLd, productOg, productPath } from "@/lib/seo";
import { cheapest } from "@/lib/products";
import { money } from "@/lib/st";
import { getProduct, getProducts } from "@/lib/catalog";

export const revalidate = 300;

export async function generateStaticParams() {
  return (await getProducts()).map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const p = await getProduct((await params).id);
  if (!p) return { title: "نقاوة" };
  return pageMeta({
    title: `${p.name} — نقاوة`,
    description: `${p.lead || p.short} ${p.sizes.length > 1 ? "الأسعار من" : "السعر"} ${money(cheapest(p.sizes).price)}، والدفع عند الاستلام.`.trim(),
    path: productPath(p.id), image: productOg(p), imageAlt: p.alt,
  });
}

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const p = await getProduct((await params).id);
  if (!p) notFound();
  return (
    <>
      <JsonLd data={productLd(p)} />
      <JsonLd data={breadcrumbLd(p)} />
      <ProductDetail key={p.id} product={p} mode="page" />
    </>
  );
}
