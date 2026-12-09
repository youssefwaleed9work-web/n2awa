import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProductDetail from "@/components/ProductDetail";
import { getProduct, getProducts } from "@/lib/catalog";

export const revalidate = 300;

export async function generateStaticParams() {
  return (await getProducts()).map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const p = await getProduct((await params).id);
  if (!p) return { title: "نقاوة" };
  return { title: `${p.name} — نقاوة`, alternates: { canonical: `/products/${encodeURIComponent(p.id)}` } };
}

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const p = await getProduct((await params).id);
  if (!p) notFound();
  return <ProductDetail product={p} mode="page" />;
}
