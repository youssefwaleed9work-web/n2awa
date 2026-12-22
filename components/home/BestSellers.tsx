import Link from "next/link";
import { ProductsGrid } from "@/components/ProductCards";
import { getProducts } from "@/lib/catalog";
import { bestSellers } from "@/lib/products";

/** «الأكثر مبيعاً» (globals.css, .bs*): four products in the /products card. Which four: bestSellers() in lib/products.ts. */
export default async function BestSellers() {
  const items = bestSellers(await getProducts());
  if (!items.length) return null;
  return (
    <section id="best-sellers" className="bs">
      <div className="bsIn">
        <div className="secHead sr">
          <span className="secEn">BEST SELLERS</span>
          <h2>الأكثر مبيعاً</h2>
        </div>
        <ProductsGrid products={items} four />
        <Link href="/products" className="bsAll">كل المنتجات ←</Link>
      </div>
    </section>
  );
}
