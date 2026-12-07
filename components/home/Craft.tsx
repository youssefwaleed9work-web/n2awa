import { st } from "@/lib/st";
import AutoVideo from "@/components/AutoVideo";
export default function Craft() {
  return (
<>
{/* CRAFT (process video) */}
<section id="craft" style={st("background: #F5F0E6; color: #1F2A24")}>
  <div className="sr" style={st("max-width: 1280px; margin: 0 auto; padding: 130px clamp(20px, 4vw, 64px); display: flex; flex-wrap: wrap; align-items: center; gap: clamp(40px, 6vw, 96px)")}>
    <div style={st("flex: 1 1 360px; min-width: 0; display: flex; flex-direction: column; gap: 18px")}>
      <span style={st("font-family: 'Cormorant Garamond', serif; letter-spacing: 6px; font-size: 14px; color: #7A6134")}>THE JOURNEY</span>
      <h2 style={st("margin: 0; font-family: Amiri, serif; font-weight: 400; font-size: clamp(40px, 4.4vw, 60px); line-height: 1.2; color: #1F3B2D")}>رحلة البلحة لحد عندك.</h2>
      <p style={st("margin: 0 0 10px; max-width: 440px; font-size: 17px; line-height: 2; color: #4F554F")}>كل طلبية بتعدي على ٤ مراحل، وفي كل مرحلة حد مسؤول إن الجودة تفضل زي ما وعدناك.</p>
      <ol style={st("list-style: none; margin: 0; padding: 0; border-bottom: 1px solid #E0D6C5")}>
          <li style={st("display: flex; align-items: baseline; gap: 18px; padding: 18px 0; border-top: 1px solid #E0D6C5")}>
            <span style={st("font-family: 'Cormorant Garamond', serif; font-size: 20px; color: #9C7A40; min-width: 28px")}>01</span>
            <span style={st("display: flex; flex-direction: column; gap: 4px")}><span style={st("font-size: 18px; font-weight: 600; color: #1F3B2D")}>نختار بعين خبير</span><span style={st("font-size: 15px; color: #5C625C")}>خبرة سنين في سوق التمور ومصانعه.</span></span>
          </li>
          <li style={st("display: flex; align-items: baseline; gap: 18px; padding: 18px 0; border-top: 1px solid #E0D6C5")}>
            <span style={st("font-family: 'Cormorant Garamond', serif; font-size: 20px; color: #9C7A40; min-width: 28px")}>02</span>
            <span style={st("display: flex; flex-direction: column; gap: 4px")}><span style={st("font-size: 18px; font-weight: 600; color: #1F3B2D")}>فرز دقيق بفريق متخصص</span><span style={st("font-size: 15px; color: #5C625C")}>بالحجم والطراوة واللون.</span></span>
          </li>
          <li style={st("display: flex; align-items: baseline; gap: 18px; padding: 18px 0; border-top: 1px solid #E0D6C5")}>
            <span style={st("font-family: 'Cormorant Garamond', serif; font-size: 20px; color: #9C7A40; min-width: 28px")}>03</span>
            <span style={st("display: flex; flex-direction: column; gap: 4px")}><span style={st("font-size: 18px; font-weight: 600; color: #1F3B2D")}>نفس الجودة في كل علبة</span><span style={st("font-size: 15px; color: #5C625C")}>علبة كانت أو كميات كبيرة.</span></span>
          </li>
          <li style={st("display: flex; align-items: baseline; gap: 18px; padding: 18px 0; border-top: 1px solid #E0D6C5")}>
            <span style={st("font-family: 'Cormorant Garamond', serif; font-size: 20px; color: #9C7A40; min-width: 28px")}>04</span>
            <span style={st("display: flex; flex-direction: column; gap: 4px")}><span style={st("font-size: 18px; font-weight: 600; color: #1F3B2D")}>تسليم في ميعادك</span><span style={st("font-size: 15px; color: #5C625C")}>للبيوت والمحلات والشركات.</span></span>
          </li>
      </ol>
    </div>
    <div style={st("flex: 1.3 1 460px; min-width: 0; position: relative; aspect-ratio: 16 / 10; overflow: hidden; background: #1F3B2D; box-shadow: 0 50px 100px -50px rgba(31,59,45,.55)")}>
      <AutoVideo lazy src="/videos/craft.mp4" poster="/videos/craft-poster.jpg" aria-label="فيديو بيوضح مراحل شغل نقاوة" style={st("position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; display: block")} />
    </div>
  </div>
</section>
</>
  );
}
