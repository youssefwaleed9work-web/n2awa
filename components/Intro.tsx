import { st } from "@/lib/st";

export default function Intro() {
  return (
    <div className="intro" aria-hidden="true" style={st("position: fixed; inset: 0; z-index: 200; background: #1F3B2D; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 18px; pointer-events: none")}>
      <span className="introLogo" style={st("font-family: Amiri, serif; font-weight: 700; font-size: clamp(56px, 9vw, 96px); color: #D4B98A; line-height: 1")}>نَقَــاوَة</span>
      <span className="introLine" style={st("display: block; width: 120px; height: 1px; background: #D4B98A")}></span>
      <span className="introTag" style={st("font-family: 'Cormorant Garamond', serif; letter-spacing: 8px; font-size: 13px; color: #D4B98A")}>AN EXPERT&apos;S CHOICE</span>
    </div>
  );
}
