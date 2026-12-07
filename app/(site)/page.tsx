import Hero from "@/components/home/Hero";
import About from "@/components/home/About";
import Products from "@/components/home/Products";
import Craft from "@/components/home/Craft";
import Corporate from "@/components/home/Corporate";
import OrderForm from "@/components/home/OrderForm";

export default function Home() {
  return (
    <>
      <Hero />
      <About />
      <Products />
      <Craft />
      <Corporate />
      <OrderForm />
    </>
  );
}
