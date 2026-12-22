import OrderForm from "@/components/home/OrderForm";
import { CORP_LINE, CorpPhotos } from "@/components/home/Corp";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "هدايا رمضان للشركات — نقاوة",
  description: "باكدجات تمور فاخرة لهدايا رمضان بلوجو شركتك، من عشرات لآلاف، وبنسلّمها قبل رمضان. خصم ١٠٪ على هدايا الشركات. ابعت التفاصيل ويوصلك عرض سعر مكتوب.",
  path: "/corporate", image: "/images/og/corporate.jpg", imageAlt: "هدايا رمضان للشركات من نقاوة",
});

export default function CorporatePage() {
  return (
    <main id="top">
      <header className="pgHead photo">
        <CorpPhotos />
        <div className="hdSpacer" />
        <div className="pgHeadIn">
          <span className="secEn">RAMADAN GIFTING</span>
          <h1>هدايا رمضان للشركات</h1>
          <span className="corpChip"><b>خصم ١٠٪</b>على هدايا الشركات</span>
          <p>{CORP_LINE}</p>
        </div>
      </header>
      <OrderForm page="corporate" />
    </main>
  );
}
