import AutoVideo from "@/components/AutoVideo";

const STEPS: [string, string][] = [
  ["نختار بعين خبير", "خبرة سنين في سوق التمور ومصانعه."],
  ["فرز دقيق بالإيد", "حبة حبة، بالحجم والطراوة واللون."],
  ["نفس الجودة في كل علبة", "علبة لبيتك أو كميات شهرية لمحلك."],
  ["تسليم في ميعادك", "للبيوت والمحلات والشركات."],
];

/**
 * «رحلة البلحة» carries the whole "why us" argument (it absorbed the best lines of the old «ليه نقاوة؟» section).
 * Layout in globals.css (.cr*): capped so the section fits inside a 1280×720 viewport.
 */
export default function Craft() {
  return (
    <section id="craft" className="cr">
      {/* old links to /#about land here */}
      <span id="about" className="crAnchor" aria-hidden="true" />
      <div className="crIn sr">
        <div className="crTx">
          <span className="crEn">WHY NAQAWA · THE JOURNEY</span>
          <h2>رحلة البلحة لحد عندك.</h2>
          <p className="crLead">لأن الفرق بين بلح كويس وبلح يستاهل، هو بالظبط اللي بنشتغل عليه. كل طلبية بتعدي على ٤ مراحل، وفي كل مرحلة حد مسؤول إن الجودة تفضل زي ما وعدناك.</p>
          <ol className="crSteps">
            {STEPS.map(([t, d], i) => (
              <li key={t}>
                <span className="n">{String(i + 1).padStart(2, "0")}</span>
                <span className="b"><b>{t}</b><span>{d}</span></span>
              </li>
            ))}
          </ol>
          <p className="crPromise">اسمنا معناه «خِيار الشيء وأفضله»، وده وعدنا في كل طلبية.</p>
        </div>
        <div className="crVid">
          <AutoVideo lazy src="/videos/craft.mp4" poster="/videos/craft-poster.jpg" aria-label="فيديو بيوضح مراحل شغل نقاوة" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
        </div>
      </div>
    </section>
  );
}
