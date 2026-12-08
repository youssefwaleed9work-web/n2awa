import Link from "next/link";
import { preload } from "react-dom";
import AutoVideo from "@/components/AutoVideo";
export default function Hero() {
  // the hero poster is the LCP element (CSS background + video poster): fetch it at high priority from the document head
  preload("/videos/hero-poster.jpg", { as: "image", fetchPriority: "high" });
  // Layout lives in globals.css (.hero*): height bounded by the viewport (svh on phones), bottom-anchored content.
  return (
<>
{/* HERO: full-bleed video */}
<section className="hero">
  <AutoVideo src="/videos/hero.mp4" poster="/videos/hero-poster.jpg" stillIfBlocked aria-hidden="true" className="heroVid" />
  <div aria-hidden="true" className="heroShade"></div>
  <div id="top" className="heroInner">
    <span className="heroEyebrow enter e1">WADI · MEDJOOL</span>
    <h1 className="heroTitle enter e2">أجود التمور</h1>
    <div className="heroCtas enter e3">
      <Link href="/products" className="btn btn-gold">تسوّق التمور<svg className="ar" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M19 12H5"></path><path d="M11 6l-6 6 6 6"></path></svg></Link>
      <a href="#contact" className="btn btn-glass">هدايا رمضان للشركات<svg className="ar" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M19 12H5"></path><path d="M11 6l-6 6 6 6"></path></svg></a>
    </div>
  </div>
</section>
</>
  );
}
