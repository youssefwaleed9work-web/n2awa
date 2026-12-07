import Link from "next/link";
import ProductCarousel from "@/components/home/ProductCarousel";
import { getProducts } from "@/lib/catalog";

// «كل المنتجات» is rendered twice: in the heading row (desktop) and under the counter (≤880px); CSS shows one of them.
function AllLink() {
  return (
    <Link href="/products" className="pcAll">كل المنتجات
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M19 12H5m7-7l-7 7 7 7" /></svg>
    </Link>
  );
}

export default async function Products() {
  const products = await getProducts();
  return (
    <section id="products" data-pauseoff="" className="pcSec">
      <div className="pcWrap">
        <div className="pcHead">
          <div className="pcEyebrow">The Selection</div>
          <h2>منتجاتنا</h2>
          <AllLink />
        </div>
        <ProductCarousel products={products} />
        <div className="pcAllM"><AllLink /></div>
      </div>
    </section>
  );
}
