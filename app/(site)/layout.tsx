import type { ReactNode } from "react";
import { st } from "@/lib/st";
import { getProducts } from "@/lib/catalog";
import ShopProvider from "@/components/ShopProvider";
import Intro from "@/components/Intro";
import Header from "@/components/Header";
import AnnounceBar from "@/components/AnnounceBar";
import { ANNC_BOOT } from "@/lib/announce";
import Footer from "@/components/Footer";
import PerfBits from "@/components/PerfBits";

export const revalidate = 300;

export default async function SiteLayout({ children, modal }: { children: ReactNode; modal: ReactNode }) {
  const products = await getProducts();
  return (
    <div dir="rtl" style={st("font-family: 'IBM Plex Sans Arabic', sans-serif; color: #F5F0E6; background: #1F3B2D; width: 100%")}>
      <ShopProvider products={products}>
        <Intro />
        <script dangerouslySetInnerHTML={{ __html: ANNC_BOOT }} />
        <AnnounceBar />
        <Header />
        {children}
        <Footer />
        {modal}
        <PerfBits />
      </ShopProvider>
    </div>
  );
}
