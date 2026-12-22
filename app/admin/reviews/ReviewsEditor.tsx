"use client";
import { useState, useTransition } from "react";
import { addReview, moveReview, publishReview, saveReview } from "../actions";
import type { AdminReview } from "@/lib/adminData";

type Msg = { ok: boolean; text: string } | null;
const FAIL = "حصل خطأ. جرّب تاني.";

/** Runs a review action, with its pending state and result message. `after` runs only if it succeeded. */
function useAct() {
  const [msg, setMsg] = useState<Msg>(null);
  const [pending, start] = useTransition();
  const run = (fn: () => Promise<{ ok: boolean; error?: string }>, done: string, after?: () => void) => start(async () => {
    setMsg(null);
    const r = await fn().catch(() => ({ ok: false, error: FAIL }));
    setMsg(r.ok ? { ok: true, text: done } : { ok: false, text: r.error ?? FAIL });
    if (r.ok) after?.();
  });
  return { msg, pending, run };
}
const Note = ({ msg }: { msg: Msg }) => <span className={"rvMsg" + (msg && !msg.ok ? " bad" : "")} role="status">{msg?.text}</span>;

function Row({ r, first, last }: { r: AdminReview; first: boolean; last: boolean }) {
  const [name, setName] = useState(r.name);
  const [text, setText] = useState(r.text);
  const { msg, pending, run } = useAct();
  const dirty = name !== r.name || text !== r.text;
  return (
    <li className={"rvRow" + (r.published ? "" : " off")}>
      <div className="rvTop">
        <span className={"rvState" + (r.published ? " on" : "")}>{r.published ? "منشور" : "مش منشور"}</span>
        <div className="adActs">
          <button type="button" className="adIcon" disabled={first || pending} aria-label={"طلّع رأي " + r.name} onClick={() => run(() => moveReview(r.id, "up"), "")}>↑</button>
          <button type="button" className="adIcon" disabled={last || pending} aria-label={"نزّل رأي " + r.name} onClick={() => run(() => moveReview(r.id, "down"), "")}>↓</button>
          <button type="button" className="adBtn" disabled={pending} onClick={() => run(() => publishReview(r.id, !r.published), r.published ? "اتشال من الموقع" : "اتنشر ✓")}>{r.published ? "إلغاء النشر" : "انشر"}</button>
        </div>
      </div>
      <label className="rvF">الاسم<input value={name} maxLength={80} onChange={(e) => setName(e.target.value)} /></label>
      <label className="rvF">الرأي<textarea rows={3} value={text} maxLength={1000} onChange={(e) => setText(e.target.value)} /></label>
      <div className="rvEnd">
        <button type="button" className="adBtn primary" disabled={pending || !dirty} onClick={() => run(() => saveReview({ id: r.id, name, text }), "اتحفظ ✓")}>حفظ</button>
        <Note msg={msg} />
      </div>
    </li>
  );
}

export default function ReviewsEditor({ reviews }: { reviews: AdminReview[] }) {
  const [name, setName] = useState("");
  const [text, setText] = useState("");
  const { msg, pending, run } = useAct();
  return (
    <div className="rvWrap">
      <p className="adMuted">أي تعديل هنا بيظهر على الموقع على طول. لو مفيش آراء منشورة، القسم كله مش بيظهر.</p>
      {reviews.length === 0 && <p className="adMuted">مفيش آراء لسه.</p>}
      <ul className="rvList">{reviews.map((r, i) => <Row key={r.id} r={r} first={i === 0} last={i === reviews.length - 1} />)}</ul>
      <form className="rvRow" onSubmit={(e) => { e.preventDefault(); run(() => addReview({ name, text }), "اتضاف. انشره لما يبقى جاهز.", () => { setName(""); setText(""); }); }}>
        <h2>رأي جديد</h2>
        <label className="rvF">الاسم<input value={name} required maxLength={80} onChange={(e) => setName(e.target.value)} /></label>
        <label className="rvF">الرأي، زي ما العميل كتبه<textarea rows={3} required maxLength={1000} value={text} onChange={(e) => setText(e.target.value)} /></label>
        <div className="rvEnd"><button type="submit" className="adBtn primary" disabled={pending}>ضيف</button><Note msg={msg} /></div>
      </form>
    </div>
  );
}
