import Thread from "@/components/home/Thread";

const STEPS: [string, string][] = [
  ["نختار بعين خبير", "خبرة سنين في سوق التمور ومصانعه."],
  ["فرز دقيق وبلح موسمه", "بالحجم والطراوة واللون — ومن موسم السنة دي، مش مخزون قديم."],
  ["نفس الجودة في كل علبة", "علبة لبيتك أو كميات شهرية لمحلك."],
  ["تسليم في ميعادك", "للبيوت والمحلات والشركات."],
];

/**
 * «ليه نقاوة؟» as an editorial spread (globals.css, .cr* / .pts*): the inspection photo full-bleed on one side, framed by an
 * offset hairline; the words on the other (eyebrow, heading, lead at ~58 characters a line, the four points as a list).
 * The closing line sits centred under both. ≤860px: photo (300px) above the words. The photo settles from 1.05 as it
 * reveals; the rows are revealed by <Thread>.
 */
export default function Craft() {
  return (
    <section id="why" className="cr">
      {/* old links (/#craft, /#about) land here */}
      <span id="craft" className="crAnchor" aria-hidden="true" />
      <span id="about" className="crAnchor" aria-hidden="true" />
      <div className="crSpread">
        <figure className="crPhoto">
          <div className="crPhotoClip">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/craft/craft-1.jpg" alt="بنفحص كل تمرة بإيدينا قبل ما تتعبّى" loading="lazy" decoding="async" />
          </div>
          <span className="crFrame" aria-hidden="true" />
        </figure>
        <div className="crWords">
          <div className="crHead sr">
            <span className="crEn">WHY NAQAWA</span>
            <h2>ليه نقاوة؟</h2>
            <p className="crLead">لأن الفرق بين بلح كويس وبلح يستاهل، هو بالظبط اللي بنشتغل عليه. اللي بيوصلك بلح موسمه، مفروز قبل ما يتعبّى — مفيش حاجة مش مفروزة، ولا مخزون قاعد من موسم فات. كل طلبية بتعدي على ٤ مراحل، وفي كل مرحلة حد مسؤول إن الجودة تفضل زي ما وعدناك.</p>
          </div>
          <Thread steps={STEPS} />
        </div>
      </div>
      <p className="crPromise">اسمنا معناه «خِيار الشيء وأفضله»، وده وعدنا في كل طلبية.</p>
    </section>
  );
}
