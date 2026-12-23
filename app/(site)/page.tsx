import Hero from "@/components/home/Hero";
import Products from "@/components/home/Products";
import BestSellers from "@/components/home/BestSellers";
import Reviews from "@/components/home/Reviews";
import OrderForm from "@/components/home/OrderForm";
import RamadanPopup from "@/components/home/RamadanPopup";
import JsonLd from "@/components/JsonLd";
import { pageMeta, websiteLd } from "@/lib/seo";

export const metadata = pageMeta({
  title: "نقاوة — تمور مختارة",
  description: "تمور مختارة ومفروزة قبل ما تتعبّى: وادي ومجدول وتمر محشي لوز وكاجو وعجوي مفروم. اطلب أونلاين والدفع عند الاستلام، وبنشحن لكل محافظات مصر.",
  path: "/", image: "/images/og/home.jpg", imageAlt: "تمور نقاوة",
});

// Shop first: hero → products → best sellers → reviews → corporate offer + quote form → footer.
export default function Home() {
  return (
    <>
      <JsonLd data={websiteLd} />
      <Hero />
      <Products />
      <BestSellers />
      <Reviews />
      <OrderForm />
      <RamadanPopup />
    </>
  );
}
