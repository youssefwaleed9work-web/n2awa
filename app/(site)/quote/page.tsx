import OrderForm from "@/components/home/OrderForm";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "اطلب عرض سعر للكميات — نقاوة",
  description: "محتاج تمور بكميات لمحلك أو مطعمك أو فندقك أو شركتك؟ ابعتلنا الأصناف والكميات، وهنكلمك خلال ٢٤ ساعة ويوصلك عرض سعر مكتوب من نقاوة.",
  path: "/quote", image: "/images/og/quote.jpg", imageAlt: "تمور نقاوة بالكميات",
});

export default function QuotePage() {
  return (
    <main id="top">
      <header className="pgHead">
        <div className="hdSpacer" />
        <div className="pgHeadIn">
          <span className="secEn">REQUEST A QUOTE</span>
          <h1>اطلب عرض سعر</h1>
          <p>للكميات الكبيرة أو هدايا الشركات. ابعتلنا التفاصيل وهنرد عليك بعرض سعر.</p>
        </div>
      </header>
      <OrderForm page="quote" />
    </main>
  );
}
