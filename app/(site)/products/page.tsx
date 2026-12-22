import { st } from "@/lib/st";
import { ProductsGrid } from "@/components/ProductCards";
import { getProducts } from "@/lib/catalog";
import { pageMeta } from "@/lib/seo";

export const revalidate = 300;

export const metadata = pageMeta({
  title: "كل المنتجات — نقاوة",
  description: "كل تمور نقاوة بالأحجام والأسعار: وادي، مجدول، محشو لوز، محشو كاجو، محشو ميكس، وعجوي مفروم. اختار الحجم واطلب أونلاين، والدفع عند الاستلام.",
  path: "/products", image: "/images/og/products.jpg", imageAlt: "منتجات نقاوة",
});

export default async function AllProducts() {
  const products = await getProducts();
  return (
    <main id="top" style={st("position: relative; background: #233F2E; overflow: hidden; min-height: 100vh")}>
      <div className="hdSpacer" />
      <div style={st("position: relative; max-width: 1280px; margin: 0 auto; padding: 130px clamp(24px, 4vw, 64px) 140px; display: flex; flex-direction: column; align-items: center; gap: 56px")}>
        <div className="sr" style={st("display: flex; flex-direction: column; align-items: center; gap: 12px; text-align: center")}>
          <span style={st("font-family: 'Cormorant Garamond', serif; letter-spacing: 6px; font-size: 14px; color: #D4B98A")}>ALL PRODUCTS</span>
          <h1 style={st("margin: 0; font-family: Amiri, serif; font-weight: 400; font-size: clamp(44px, 5vw, 64px); color: #F5F0E6")}>كل المنتجات</h1>
        </div>
        <ProductsGrid products={products} />
      </div>
    </main>
  );
}
