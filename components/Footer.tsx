import Link from "next/link";
import { EMAIL, mailHref } from "@/lib/contact";

// Layout and type live in globals.css (.ft*): brand + three link columns on one row, stacking on smaller screens.
export default function Footer() {
  return (
<footer className="ft sr">
  <div className="ftIn">
    <div className="ftGrid">
      <div className="ftBrand">
        <span className="ftMark">نَقَــاوَة</span>
        <span className="ftLine">خِيار الشيء وأفضله</span>
        <span className="ftEn" dir="ltr">NAQAWA · AN EXPERT&apos;S CHOICE</span>
      </div>
      <nav className="ftCol" aria-label="تسوّق">
        <h2 className="ftH">تسوّق</h2>
        <Link href="/products" className="ftA">كل المنتجات</Link>
        <Link href="/#best-sellers" className="ftA">الأكثر مبيعاً</Link>
        <Link href="/corporate" className="ftA">هدايا الشركات</Link>
      </nav>
      <nav className="ftCol" aria-label="نقاوة">
        <h2 className="ftH">نقاوة</h2>
        <Link href="/" className="ftA">الرئيسية</Link>
        <Link href="/quote" className="ftA">اطلب عرض سعر</Link>
      </nav>
      <div className="ftCol">
        <h2 className="ftH">تواصل</h2>
        <a href={mailHref} className="ftA" dir="ltr">{EMAIL}</a>
        <span className="ftT">يوميًا من ١٠ ص لـ ١٠ م</span>
      </div>
    </div>
    <div className="ftBar"><span>© 2026 نقاوة</span></div>
  </div>
</footer>
  );
}
