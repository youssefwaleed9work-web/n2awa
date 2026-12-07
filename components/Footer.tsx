import Link from "next/link";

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
        <Link href="/#products" className="ftA">التمور</Link>
        <Link href="/products" className="ftA">كل المنتجات</Link>
        <Link href="/#contact" className="ftA">هدايا الشركات</Link>
      </nav>
      <nav className="ftCol" aria-label="نقاوة">
        <h2 className="ftH">نقاوة</h2>
        <Link href="/#about" className="ftA">ليه نقاوة</Link>
        <Link href="/#craft" className="ftA">رحلتنا</Link>
        <Link href="/#order" className="ftA">اطلب عرض سعر</Link>
      </nav>
      <div className="ftCol">
        <h2 className="ftH">تواصل</h2>
        <a href="https://wa.me/201012345678" className="ftA" dir="ltr" target="_blank" rel="noopener noreferrer">0101 234 5678</a>
        <a href="mailto:hello@naqawa.com" className="ftA" dir="ltr">hello@naqawa.com</a>
        <span className="ftT">يوميًا من ١٠ ص لـ ١٠ م</span>
      </div>
    </div>
    <div className="ftBar"><span>© 2026 نقاوة</span></div>
  </div>
</footer>
  );
}
