import { notFound } from "next/navigation";
import ProductDetail from "@/components/ProductDetail";
import { getProduct, getProducts } from "@/lib/catalog";

export const revalidate = 300;

// Without this the intercepted route is rendered on demand (a server round trip on every open). Prerendered, it is a cached static payload.
export async function generateStaticParams() {
  return (await getProducts()).map((p) => ({ id: p.id }));
}

export default async function ProductOverlay({ params }: { params: Promise<{ id: string }> }) {
  const p = await getProduct((await params).id);
  if (!p) notFound();
  return <ProductDetail key={p.id} product={p} mode="overlay" />;
}
