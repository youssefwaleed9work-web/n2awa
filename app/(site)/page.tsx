import type { Metadata } from "next";
import Hero from "@/components/home/Hero";
import Products from "@/components/home/Products";
import Craft from "@/components/home/Craft";
import OrderForm from "@/components/home/OrderForm";

export const metadata: Metadata = { alternates: { canonical: "/" } };

// Shop first: hero → products → why us (the journey) → corporate offer + quote form → footer.
// «ليه نقاوة؟» was folded into Craft (its two strongest lines); the rest repeated the journey, so it is gone.
export default function Home() {
  return (
    <>
      <Hero />
      <Products />
      <Craft />
      <OrderForm />
    </>
  );
}
