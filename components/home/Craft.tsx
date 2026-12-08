import Thread from "@/components/home/Thread";

const STEPS: [string, string][] = [
  ["نختار بعين خبير", "خبرة سنين في سوق التمور ومصانعه."],
  ["فرز دقيق وبلح موسمه", "بالحجم والطراوة واللون — ومن موسم السنة دي، مش مخزون قديم."],
  ["نفس الجودة في كل علبة", "علبة لبيتك أو كميات شهرية لمحلك."],
  ["تسليم في ميعادك", "للبيوت والمحلات والشركات."],
];

/**
 * «ليه نقاوة؟» (globals.css, .cr* / .pts*): type only, centred. Eyebrow, heading, the lead at ~58 characters a line, the
 * four numbered points in one row (two at ≤900px, one at ≤600px) on a single gold hairline, then the closing line.
 */
export default function Craft() {
  return (
    <section id="why" className="cr">
      {/* old links (/#craft, /#about) land here */}
      <span id="craft" className="crAnchor" aria-hidden="true" />
      <span id="about" className="crAnchor" aria-hidden="true" />
      <div className="crIn">
        <div className="crHead sr">
          <span className="crEn">WHY NAQAWA</span>
          <h2>ليه نقاوة؟</h2>
          <p className="crLead">لأن الفرق بين بلح كويس وبلح يستاهل، هو بالظبط اللي بنشتغل عليه. اللي بيوصلك بلح موسمه، مفروز قبل ما يتعبّى — مفيش حاجة مش مفروزة، ولا مخزون قاعد من موسم فات. كل طلبية بتعدي على ٤ مراحل، وفي كل مرحلة حد مسؤول إن الجودة تفضل زي ما وعدناك.</p>
        </div>
        <Thread steps={STEPS} />
        <p className="crPromise">اسمنا معناه «خِيار الشيء وأفضله»، وده وعدنا في كل طلبية.</p>
      </div>
    </section>
  );
}
