"use client";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type MouseEvent, type ReactNode } from "react";
import AdminNav, { type Section } from "./AdminNav";
import { loadDashboard, updateOrderStatus } from "./actions";
import type { AdminInquiry, AdminOrder } from "@/lib/adminData";
import { orderRef as ref } from "@/lib/contact";

/* ================= formatting ================= */

const ar = (n: number) => n.toLocaleString("ar-EG");
const money = (n: number) => ar(n) + " ج.م";
const AR_DIGITS = "٠١٢٣٤٥٦٧٨٩";
/** Search typed with Arabic-Indic digits or a leading # still matches phones and order numbers. */
const norm = (s: string) => s.replace(/[٠-٩]/g, (d) => String(AR_DIGITS.indexOf(d))).replace(/#/g, "").toLowerCase().trim();

/** Arabic number agreement: ١ ساعة · ساعتين · ٣ ساعات · ١١ ساعة. */
function agree(n: number, one: string, two: string, few: string, many: string) {
  if (n === 1) return one;
  if (n === 2) return two;
  return ar(n) + " " + (n <= 10 ? few : many);
}
const nOrders = (n: number) => (n === 1 ? "طلب واحد" : n === 2 ? "طلبين" : ar(n) + " " + (n >= 3 && n <= 10 ? "طلبات" : "طلب"));
function relTime(ms: number, now: number) {
  if (!ms) return "—";
  const m = Math.floor((now - ms) / 60000);
  if (m < 1) return "دلوقتي";
  if (m < 60) return "من " + agree(m, "دقيقة", "دقيقتين", "دقايق", "دقيقة");
  const h = Math.floor(m / 60);
  if (h < 24) return "من " + agree(h, "ساعة", "ساعتين", "ساعات", "ساعة");
  const d = Math.floor(h / 24);
  if (d <= 30) return "من " + agree(d, "يوم", "يومين", "أيام", "يوم");
  return new Date(ms).toLocaleDateString("ar-EG", { day: "numeric", month: "short", year: "numeric" });
}
const exact = (ms: number) => (ms ? new Date(ms).toLocaleString("ar-EG", { dateStyle: "full", timeStyle: "short" }) : "—");
// the short number (#536U5T) is shared with the customer-facing confirmation: lib/contact.ts

/** wa.me wants the international number: 01xxxxxxxxx → 201xxxxxxxxx. */
function waLink(phone: string, text: string) {
  let d = phone.replace(/\D/g, "");
  if (!(d.startsWith("20") && d.length === 12)) d = "20" + d.replace(/^0/, "");
  return `https://wa.me/${d}?text=${encodeURIComponent(text)}`;
}

const STATUS: { id: string; t: string; c: string }[] = [
  { id: "new", t: "جديد", c: "#B8912F" },
  { id: "confirmed", t: "متأكد", c: "#4A6FA5" },
  { id: "shipped", t: "في الطريق", c: "#7A5EA8" },
  { id: "delivered", t: "اتسلّم", c: "#2E6B4A" },
  { id: "cancelled", t: "ملغي", c: "#8A8A8A" },
];
const st = (id: string) => STATUS.find((s) => s.id === id) ?? STATUS[0];
/** Chip colours: background is the status colour at 14%, text a darker shade of it for contrast. */
const chipStyle = (c: string) => ({ background: c + "24", color: `color-mix(in srgb, ${c} 70%, #000)` });

type DateRange = "today" | "7" | "30" | "all";
const RANGES: { id: DateRange; t: string }[] = [
  { id: "today", t: "النهاردة" },
  { id: "7", t: "آخر ٧ أيام" },
  { id: "30", t: "آخر ٣٠ يوم" },
  { id: "all", t: "الكل" },
];
function inRange(ms: number, r: DateRange, now: number) {
  if (r === "all") return true;
  if (r === "today") { const d = new Date(now); d.setHours(0, 0, 0, 0); return ms >= d.getTime(); }
  return ms >= now - Number(r) * 864e5;
}

/* ================= icons ================= */

const I = ({ children, size = 16 }: { children: ReactNode; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);
const CopyIc = () => <I><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" /></I>;
const DoneIc = () => <I><path d="M5 12.5l4.5 4.5L19 7.5" /></I>;
const WaIc = () => <I><path d="M4 20l1.3-4A8 8 0 1 1 8 18.7z" /><path d="M9 9.5c.5 2 2.5 4 4.5 4.5l1.2-1.2 2 1-.5 1.7c-3.6.3-7.9-4-7.6-7.6l1.7-.5 1 2z" /></I>;
const PrintIc = () => <I><path d="M7 9V4h10v5" /><rect x="4" y="9" width="16" height="8" rx="1.5" /><path d="M7 14h10v6H7z" /></I>;
const SearchIc = () => <I size={17}><circle cx="11" cy="11" r="6.5" /><path d="M20 20l-4.2-4.2" /></I>;
const RefreshIc = () => <I size={17}><path d="M20 11a8 8 0 0 0-14.6-4.5L4 8" /><path d="M4 4v4h4" /><path d="M4 13a8 8 0 0 0 14.6 4.5L20 16" /><path d="M20 20v-4h-4" /></I>;
const ChevIc = () => <I><path d="M6 9l6 6 6-6" /></I>;
const XIc = () => <I><path d="M6 6l12 12M18 6L6 18" /></I>;
const DlIc = () => <I><path d="M12 4v11M7 10l5 5 5-5" /><path d="M5 20h14" /></I>;

/* ================= shared bits ================= */

function useFlash(ms: number) {
  const [on, setOn] = useState(false);
  const t = useRef<ReturnType<typeof setTimeout>>(undefined);
  const fire = useCallback(() => { setOn(true); clearTimeout(t.current); t.current = setTimeout(() => setOn(false), ms); }, [ms]);
  useEffect(() => () => clearTimeout(t.current), []);
  return [on, fire] as const;
}

function CopyBtn({ text }: { text: string }) {
  const [done, flash] = useFlash(1500);
  return (
    <button type="button" className={"adIcon" + (done ? " ok" : "")} data-tip={done ? "اتنسخ" : "نسخ"} aria-label={done ? "اتنسخ" : "نسخ الاسم والرقم والعنوان"}
      onClick={async () => { try { await navigator.clipboard.writeText(text); flash(); } catch {} }}>
      {done ? <DoneIc /> : <CopyIc />}
    </button>
  );
}
const WaBtn = ({ phone, text }: { phone: string; text: string }) =>
  phone ? <a className="adIcon" href={waLink(phone, text)} target="_blank" rel="noopener noreferrer" data-tip="واتساب" aria-label="واتساب"><WaIc /></a> : null;
const ExpandBtn = ({ open, onClick }: { open: boolean; onClick: () => void }) => (
  <button type="button" className={"adIcon adChev" + (open ? " open" : "")} aria-expanded={open} data-tip={open ? "اقفل" : "التفاصيل"} aria-label={open ? "اقفل التفاصيل" : "اعرض التفاصيل"} onClick={onClick}><ChevIc /></button>
);
const When = ({ ms, now }: { ms: number; now: number }) => <span className="adWhen" title={exact(ms)}>{relTime(ms, now)}</span>;

/** A click on the row's own controls must not toggle it. */
const fromControl = (e: MouseEvent) => !!(e.target as HTMLElement).closest("a,button,input,[role=menu]");

/* ================= status chip + menu ================= */

function StatusCell({ order, onChange }: { order: AdminOrder; onChange: (id: string, status: string, at?: number) => void }) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<{ top: number; right: number; up: boolean }>({ top: 0, right: 0, up: false });
  const [saving, setSaving] = useState(false);
  const [saved, flash] = useFlash(1500);
  const [err, setErr] = useState("");
  const chip = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLUListElement>(null);
  const s = st(order.status);

  // The menu is position: fixed, so the table's scroll container can't clip it; it opens upward near the bottom edge.
  useLayoutEffect(() => {
    if (!open || !chip.current) return;
    const r = chip.current.getBoundingClientRect();
    const up = window.innerHeight - r.bottom < 230;
    setPos({ top: up ? r.top - 6 : r.bottom + 6, right: window.innerWidth - r.right, up });
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const down = (e: Event) => { const t = e.target as Node; if (!menu.current?.contains(t) && !chip.current?.contains(t)) setOpen(false); };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); chip.current?.focus(); } };
    const away = () => setOpen(false);
    document.addEventListener("mousedown", down);
    document.addEventListener("touchstart", down, { passive: true });
    document.addEventListener("keydown", key);
    window.addEventListener("scroll", away, true);
    window.addEventListener("resize", away);
    menu.current?.querySelector<HTMLButtonElement>("[aria-checked=true]")?.focus();
    return () => {
      document.removeEventListener("mousedown", down); document.removeEventListener("touchstart", down); document.removeEventListener("keydown", key);
      window.removeEventListener("scroll", away, true); window.removeEventListener("resize", away);
    };
  }, [open]);

  const pick = async (next: string) => {
    setOpen(false);
    chip.current?.focus();
    if (next === order.status) return;
    const before = order.status;
    onChange(order.id, next); // show it at once, put it back if the write fails
    setSaving(true); setErr("");
    const r = await updateOrderStatus(order.id, next).catch((e: unknown) => ({ ok: false as const, error: e instanceof Error ? e.message : "", at: undefined }));
    setSaving(false);
    if (r.ok) { onChange(order.id, next, r.at); flash(); }
    else { onChange(order.id, before); setErr("ما اتحفظش" + (r.error ? ": " + r.error : "")); }
  };

  return (
    <div className="adStatus">
      <button ref={chip} type="button" className="adChip" style={chipStyle(s.c)} aria-haspopup="menu" aria-expanded={open} disabled={saving}
        aria-label={"الحالة: " + s.t + ". غيّرها"} onClick={() => setOpen((o) => !o)}>
        <span className="dot" style={{ background: s.c }} />{s.t}<span className="car"><ChevIc /></span>
      </button>
      {saved && <span className="adSaved" role="status">اتحفظ ✓</span>}
      {err && <span className="adErrSm" role="alert" title={err}>{err}</span>}
      {open && (
        <ul ref={menu} className="adMenu" role="menu" aria-label="غيّر الحالة"
          style={{ top: pos.top, right: pos.right, transform: pos.up ? "translateY(-100%)" : undefined }}>
          {STATUS.map((x) => (
            <li key={x.id} role="none">
              <button type="button" role="menuitemradio" aria-checked={x.id === order.status} onClick={() => pick(x.id)}>
                <span className="dot" style={{ background: x.c }} />{x.t}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* ================= toolbar / page header ================= */

type Chip = { id: string; t: string; n: number; c?: string };

function Toolbar({ q, setQ, placeholder, chips, chip, setChip, chipsLabel, range, setRange, reload, loading }: {
  q: string; setQ: (v: string) => void; placeholder: string; chips: Chip[]; chip: string; setChip: (v: string) => void; chipsLabel: string;
  range: DateRange; setRange: (r: DateRange) => void; reload: () => void; loading: boolean;
}) {
  return (
    <div className="adTools">
      <label className="adSearch"><SearchIc /><input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={placeholder} aria-label={placeholder} /></label>
      <div className="adSeg" role="group" aria-label={chipsLabel}>
        {chips.map((c) => (
          <button key={c.id} type="button" className={"adFilter" + (chip === c.id ? " on" : "")} aria-pressed={chip === c.id} onClick={() => setChip(c.id)}>
            {c.c && <span className="dot" style={{ background: c.c }} />}{c.t}<span className="n">{ar(c.n)}</span>
          </button>
        ))}
      </div>
      <div className="adSeg" role="group" aria-label="الفترة">
        {RANGES.map((r) => <button key={r.id} type="button" className={"adFilter" + (range === r.id ? " on" : "")} aria-pressed={range === r.id} onClick={() => setRange(r.id)}>{r.t}</button>)}
      </div>
      <button type="button" className={"adIcon lg" + (loading ? " spin" : "")} onClick={reload} disabled={loading} data-tip="تحديث" aria-label="تحديث"><RefreshIc /></button>
    </div>
  );
}

function PageHead({ title, n }: { title: string; n?: number }) {
  return <header className="adPageHead"><h1>{title}</h1>{n !== undefined && <span className="adCount" role="status">{nOrders(n)}</span>}</header>;
}

function Skeleton({ cols }: { cols: number }) {
  return (
    <tbody aria-busy="true" aria-label="بيحمّل">
      {[0, 1, 2, 3, 4].map((r) => (
        <tr key={r} className="adR adSkelRow">
          {Array.from({ length: cols }, (_, c) => <td key={c}><span className="adSkel" style={{ width: c === cols - 1 ? "70%" : 40 + ((r * 7 + c * 13) % 45) + "%", animationDelay: r * 0.07 + "s" }} /></td>)}
        </tr>
      ))}
    </tbody>
  );
}

function EmptyBody({ cols, text, clear }: { cols: number; text: string; clear?: () => void }) {
  return (
    <tbody>
      <tr className="adEmptyRow"><td colSpan={cols}><div className="adEmpty">{text}{clear && <button type="button" className="adBtn" onClick={clear}>امسح الفلاتر</button>}</div></td></tr>
    </tbody>
  );
}

/* ================= orders ================= */

function OrderRows({ o, now, open, toggle, onStatus }: { o: AdminOrder; now: number; open: boolean; toggle: () => void; onStatus: (id: string, s: string, at?: number) => void }) {
  const place = [o.governorate, o.area].filter(Boolean).join(" · ");
  const fullAddr = [o.governorate, o.area, o.address].filter(Boolean).join("، ");
  const more = o.cart.length - 2;
  return (
    <>
      <tr className={"adR" + (open ? " open" : "")} onClick={(e) => { if (!fromControl(e)) toggle(); }}>
        <td className="c-ref" data-label="الطلب"><span className="adRef" dir="ltr">{ref(o.id)}</span><When ms={o.createdAt} now={now} /></td>
        <td className="c-cust" data-label="العميل"><span className="adName">{o.name || "—"}</span>{o.phone && <a className="adPhone" href={`tel:${o.phone}`} dir="ltr">{o.phone}</a>}</td>
        <td className="c-items" data-label="المنتجات">
          {o.cart.slice(0, 2).map((l, k) => <span key={k} className="adLine">{l.name} · {l.sizeLabel} × {ar(l.quantity)}</span>)}
          {more > 0 && <span className="adMoreChip">+{ar(more)}</span>}
        </td>
        <td className="c-addr" data-label="العنوان"><span className="adGov">{place || "—"}</span><span className="adStreet" title={o.address}>{o.address}</span></td>
        <td className="c-total" data-label="الإجمالي"><span className="adAmt">{money(o.total)}</span><span className="adShip">{o.shipping ? "شحن " + ar(o.shipping) : "شحن مجاني"}</span></td>
        <td className="c-status" data-label="الحالة"><StatusCell order={o} onChange={onStatus} /></td>
        <td className="c-acts">
          <div className="adActs">
            <a className="adIcon" href={`/admin/orders/${o.id}/invoice`} target="_blank" rel="noopener" data-tip="طباعة الفاتورة" aria-label="طباعة الفاتورة"><PrintIc /></a>
            <WaBtn phone={o.phone} text={`أهلاً ${o.name}، معاك نقاوة بخصوص طلبك رقم ${ref(o.id)} بإجمالي ${money(o.total)}.`} />
            <CopyBtn text={[o.name, o.phone, fullAddr].filter(Boolean).join("\n")} />
            <ExpandBtn open={open} onClick={toggle} />
          </div>
        </td>
      </tr>
      {open && (
        <tr className="adX">
          <td colSpan={7}>
            <div className="adXGrid">
              <section>
                <h3>الطلب</h3>
                <dl>
                  <dt>رقم الطلب</dt><dd dir="ltr" className="adRef">{ref(o.id)}</dd>
                  <dt>وقت الطلب</dt><dd>{exact(o.createdAt)}</dd>
                  <dt>تاريخ الحالة</dt>
                  <dd>
                    <ol className="adHist">
                      <li><span className="dot" style={{ background: st("new").c }} />جديد<span className="adMuted">{exact(o.createdAt)}</span></li>
                      {o.history.map((h, k) => <li key={k}><span className="dot" style={{ background: st(h.status).c }} />{st(h.status).t}<span className="adMuted">{exact(h.at)}</span></li>)}
                    </ol>
                  </dd>
                </dl>
              </section>
              <section>
                <h3>العميل والعنوان</h3>
                <dl>
                  <dt>الاسم</dt><dd>{o.name || "—"}</dd>
                  <dt>الموبايل</dt><dd>{o.phone ? <a className="adPhone" href={`tel:${o.phone}`} dir="ltr">{o.phone}</a> : "—"}</dd>
                  <dt>المحافظة</dt><dd>{place || "—"}</dd>
                  <dt>العنوان</dt><dd>{o.address || "—"}</dd>
                  <dt>ملاحظات للمندوب</dt><dd>{o.notes || "مفيش"}</dd>
                </dl>
              </section>
              <section>
                <h3>تفاصيل الحساب</h3>
                <table className="adMini">
                  <thead><tr><th>المنتج</th><th>الحجم</th><th>الكمية</th><th>سعر الوحدة</th><th>الإجمالي</th></tr></thead>
                  <tbody>{o.cart.map((l, k) => <tr key={k}><td>{l.name}</td><td>{l.sizeLabel}</td><td>{ar(l.quantity)}</td><td>{money(l.unitPrice)}</td><td>{money(l.unitPrice * l.quantity)}</td></tr>)}</tbody>
                </table>
                <div className="adSums">
                  <div><span>المنتجات</span><span>{money(o.subtotal)}</span></div>
                  <div><span>الشحن</span><span>{o.shipping ? money(o.shipping) : "مجاني"}</span></div>
                  <div className="tot"><span>الإجمالي</span><span>{money(o.total)}</span></div>
                </div>
              </section>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}

function Orders({ orders, now, loading, onStatus, reload }: { orders: AdminOrder[] | null; now: number; loading: boolean; onStatus: (id: string, s: string, at?: number) => void; reload: () => void }) {
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("all");
  const [range, setRange] = useState<DateRange>("all");
  const [openId, setOpenId] = useState("");

  const base = useMemo(() => {
    const nq = norm(q);
    return (orders ?? []).filter((o) => inRange(o.createdAt, range, now) && (!nq || norm([o.name, o.phone, o.governorate, o.area, o.address, o.id.slice(0, 6)].join(" ")).includes(nq)));
  }, [orders, q, range, now]);
  const shown = status === "all" ? base : base.filter((o) => o.status === status);
  const chips: Chip[] = [{ id: "all", t: "الكل", n: base.length }, ...STATUS.map((s) => ({ id: s.id, t: s.t, c: s.c, n: base.filter((o) => o.status === s.id).length }))];

  return (
    <>
      <PageHead title="الطلبات" n={orders ? shown.length : undefined} />
      <Toolbar q={q} setQ={setQ} placeholder="دوّر بالاسم أو الرقم أو رقم الطلب" chips={chips} chip={status} setChip={setStatus} chipsLabel="الحالة"
        range={range} setRange={setRange} reload={reload} loading={loading} />
      <div className="adSurface">
        <table className="adTable adOrders">
          <colgroup><col className="w-ref" /><col className="w-cust" /><col /><col className="w-addr" /><col className="w-total" /><col className="w-status" /><col className="w-acts4" /></colgroup>
          <thead><tr><th>الطلب</th><th>العميل</th><th>المنتجات</th><th>العنوان</th><th>الإجمالي</th><th>الحالة</th><th><span className="adSr">إجراءات</span></th></tr></thead>
          {!orders ? <Skeleton cols={7} />
            : orders.length === 0 ? <EmptyBody cols={7} text="مفيش طلبات لسه." />
            : shown.length === 0 ? <EmptyBody cols={7} text="مفيش طلبات مطابقة للبحث ده." clear={() => { setQ(""); setStatus("all"); setRange("all"); }} />
            : <tbody>{shown.map((o) => <OrderRows key={o.id} o={o} now={now} open={openId === o.id} toggle={() => setOpenId((v) => (v === o.id ? "" : o.id))} onStatus={onStatus} />)}</tbody>}
        </table>
      </div>
    </>
  );
}

/* ================= enquiries ================= */

const mimeOf = (dataUrl: string) => /^data:([^;,]+)/.exec(dataUrl)?.[1] ?? "";
/** Logos are stored resized as JPEG under the customer's file name: give the download the matching extension. */
function dlName(name: string, dataUrl: string) {
  const base = (name || "logo").replace(/\.[^.]+$/, "");
  const ext = ({ "image/jpeg": "jpg", "image/png": "png", "image/svg+xml": "svg", "application/pdf": "pdf" } as Record<string, string>)[mimeOf(dataUrl)];
  return ext ? `${base}.${ext}` : name || "logo";
}

function LogoCell({ q, onOpen }: { q: AdminInquiry; onOpen: (q: AdminInquiry) => void }) {
  if (!q.logo) return <span className="adNoLogo">مفيش لوجو</span>;
  if (mimeOf(q.logo).startsWith("image/"))
    // eslint-disable-next-line @next/next/no-img-element
    return <button type="button" className="adThumb" onClick={() => onOpen(q)} aria-label="افتح اللوجو"><img src={q.logo} alt={"لوجو " + (q.organization || q.contactName)} /></button>;
  return <a className="adThumb file" href={q.logo} download={dlName(q.logoName, q.logo)} title={"تحميل " + q.logoName}>{(q.logoName.split(".").pop() || "ملف").toUpperCase()}</a>;
}

const deliv = (d: string) => (d ? new Date(d + "T00:00:00").toLocaleDateString("ar-EG", { day: "numeric", month: "long", year: "numeric" }) : "");

function EnquiryRows({ q, now, open, toggle, onLogo }: { q: AdminInquiry; now: number; open: boolean; toggle: () => void; onLogo: (q: AdminInquiry) => void }) {
  const corp = q.type === "corp";
  return (
    <>
      <tr className={"adR" + (open ? " open" : "")} onClick={(e) => { if (!fromControl(e)) toggle(); }}>
        <td className="c-type" data-label="النوع"><span className={"adType " + q.type}>{corp ? "شركات" : "جملة"}</span></td>
        <td className="c-cust" data-label="العميل"><span className="adName">{q.contactName || "—"}</span>{q.phone && <a className="adPhone" href={`tel:${q.phone}`} dir="ltr">{q.phone}</a>}</td>
        <td className="c-org" data-label="الجهة"><span className="adEllip" title={q.organization}>{q.organization || "—"}</span></td>
        <td className="c-det" data-label="التفاصيل">
          {corp ? <><span className="adEllip">{q.packages || "—"}</span><span className="adMuted adEllip">التسليم: {deliv(q.deliveryDate) || "—"}</span></>
                : <><span className="adEllip">{q.quantity || "—"}</span>{q.variety && <span className="adMuted adEllip">{q.variety}</span>}</>}
        </td>
        <td className="c-logo" data-label="اللوجو"><LogoCell q={q} onOpen={onLogo} /></td>
        <td className="c-date" data-label="التاريخ"><When ms={q.createdAt} now={now} /></td>
        <td className="c-acts">
          <div className="adActs">
            <WaBtn phone={q.phone} text={`أهلاً ${q.contactName}، معاك نقاوة بخصوص طلب عرض السعر رقم ${ref(q.id)} (${corp ? "هدايا شركات" : "كميات كبيرة"}).`} />
            <CopyBtn text={[q.contactName, q.phone, q.organization, q.email].filter(Boolean).join("\n")} />
            <ExpandBtn open={open} onClick={toggle} />
          </div>
        </td>
      </tr>
      {open && (
        <tr className="adX">
          <td colSpan={7}>
            <div className="adXGrid">
              <section>
                <h3>الطلب</h3>
                <dl>
                  <dt>رقم الطلب</dt><dd dir="ltr" className="adRef">{ref(q.id)}</dd>
                  <dt>النوع</dt><dd>{corp ? "هدايا شركات" : "كميات كبيرة"}</dd>
                  <dt>وقت الطلب</dt><dd>{exact(q.createdAt)}</dd>
                </dl>
              </section>
              <section>
                <h3>العميل</h3>
                <dl>
                  <dt>الاسم</dt><dd>{q.contactName || "—"}</dd>
                  <dt>الموبايل</dt><dd>{q.phone ? <a className="adPhone" href={`tel:${q.phone}`} dir="ltr">{q.phone}</a> : "—"}</dd>
                  <dt>الإيميل</dt><dd>{q.email ? <a href={`mailto:${q.email}`} dir="ltr">{q.email}</a> : "—"}</dd>
                  <dt>الجهة</dt><dd>{q.organization || "—"}</dd>
                </dl>
              </section>
              <section>
                <h3>التفاصيل</h3>
                <dl>
                  {corp ? <><dt>عدد الباكدجات</dt><dd>{q.packages || "—"}</dd><dt>ميعاد التسليم</dt><dd>{deliv(q.deliveryDate) || "—"}</dd></>
                        : <><dt>الكمية</dt><dd>{q.quantity || "—"}</dd><dt>الصنف</dt><dd>{q.variety || "—"}</dd></>}
                  <dt>ملاحظات</dt><dd>{q.notes || "مفيش"}</dd>
                  <dt>اللوجو</dt><dd>{q.logo ? <a href={q.logo} download={dlName(q.logoName, q.logo)}>تحميل {q.logoName}</a> : "مفيش لوجو"}</dd>
                </dl>
              </section>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}

function Lightbox({ q, onClose }: { q: AdminInquiry; onClose: () => void }) {
  const close = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", k);
    close.current?.focus();
    return () => document.removeEventListener("keydown", k);
  }, [onClose]);
  return (
    <div className="adBox" role="dialog" aria-modal="true" aria-label="اللوجو" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="adBoxIn">
        <div className="adBoxBar">
          <span>{q.organization || q.contactName}{q.logoName ? " · " + q.logoName : ""}</span>
          <div className="adActs">
            <a className="adBtn primary" href={q.logo} download={dlName(q.logoName, q.logo)}><DlIc />تحميل</a>
            <button ref={close} type="button" className="adIcon lg" onClick={onClose} aria-label="اقفل"><XIc /></button>
          </div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={q.logo} alt={"لوجو " + (q.organization || q.contactName)} />
      </div>
    </div>
  );
}

function Enquiries({ items, now, loading, reload }: { items: AdminInquiry[] | null; now: number; loading: boolean; reload: () => void }) {
  const [q, setQ] = useState("");
  const [type, setType] = useState("all");
  const [range, setRange] = useState<DateRange>("all");
  const [openId, setOpenId] = useState("");
  const [box, setBox] = useState<AdminInquiry | null>(null);
  const closeBox = useCallback(() => setBox(null), []);

  const base = useMemo(() => {
    const nq = norm(q);
    return (items ?? []).filter((x) => inRange(x.createdAt, range, now) && (!nq || norm([x.contactName, x.phone, x.organization, x.email, x.id.slice(0, 6)].join(" ")).includes(nq)));
  }, [items, q, range, now]);
  const shown = type === "all" ? base : base.filter((x) => x.type === type);
  const chips: Chip[] = [
    { id: "all", t: "الكل", n: base.length },
    { id: "bulk", t: "جملة", n: base.filter((x) => x.type === "bulk").length },
    { id: "corp", t: "شركات", n: base.filter((x) => x.type === "corp").length },
  ];

  return (
    <>
      <PageHead title="عروض الأسعار" n={items ? shown.length : undefined} />
      <Toolbar q={q} setQ={setQ} placeholder="دوّر بالاسم أو الرقم أو رقم الطلب" chips={chips} chip={type} setChip={setType} chipsLabel="النوع"
        range={range} setRange={setRange} reload={reload} loading={loading} />
      <div className="adSurface">
        <table className="adTable adEnq">
          <colgroup><col className="w-type" /><col className="w-cust" /><col className="w-org" /><col /><col className="w-logo" /><col className="w-date" /><col className="w-acts3" /></colgroup>
          <thead><tr><th>النوع</th><th>العميل</th><th>الجهة</th><th>التفاصيل</th><th>اللوجو</th><th>التاريخ</th><th><span className="adSr">إجراءات</span></th></tr></thead>
          {!items ? <Skeleton cols={7} />
            : items.length === 0 ? <EmptyBody cols={7} text="مفيش طلبات عروض أسعار لسه." />
            : shown.length === 0 ? <EmptyBody cols={7} text="مفيش طلبات مطابقة للبحث ده." clear={() => { setQ(""); setType("all"); setRange("all"); }} />
            : <tbody>{shown.map((x) => <EnquiryRows key={x.id} q={x} now={now} open={openId === x.id} toggle={() => setOpenId((v) => (v === x.id ? "" : x.id))} onLogo={setBox} />)}</tbody>}
        </table>
      </div>
      {box && <Lightbox q={box} onClose={closeBox} />}
    </>
  );
}

/* ================= page ================= */

export default function Dashboard({ email }: { email: string }) {
  const [tab, setTabState] = useState<"orders" | "enquiries">("orders");
  const [orders, setOrders] = useState<AdminOrder[] | null>(null);
  const [inqs, setInqs] = useState<AdminInquiry[] | null>(null);
  const [productCount, setProductCount] = useState<number | undefined>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [now, setNow] = useState(() => Date.now());

  const load = useCallback(async () => {
    setLoading(true); setError("");
    const r = await loadDashboard().catch((e: unknown) => ({ ok: false as const, error: e instanceof Error ? e.message : "" }));
    if (r.ok) {
      const newest = <T extends { createdAt: number }>(a: T[]) => [...a].sort((x, y) => y.createdAt - x.createdAt);
      setOrders(newest(r.orders)); setInqs(newest(r.inquiries)); setProductCount(r.productCount);
    } else setError(r.error);
    setNow(Date.now());
    setLoading(false);
  }, []);

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("tab") === "enquiries") setTabState("enquiries");
    void load();
    const t = setInterval(() => setNow(Date.now()), 60000); // keeps «من ٥ دقايق» current
    return () => clearInterval(t);
  }, [load]);

  const select = (s: Section) => {
    if (s === "products") return;
    setTabState(s);
    window.history.replaceState(null, "", s === "orders" ? "/admin" : "/admin?tab=enquiries");
  };
  const onStatus = useCallback((id: string, status: string, at?: number) =>
    setOrders((os) => os && os.map((o) => (o.id !== id ? o : { ...o, status, history: at ? [...o.history, { status, at }] : o.history }))), []);

  // a failed first read leaves nothing to show: the error replaces the skeleton
  const failed = !!error && !orders;
  return (
    <div className="adApp">
      <AdminNav active={tab} email={email} onSelect={select} counts={{ orders: orders?.length, inquiries: inqs?.length, products: productCount }} />
      <main className="adMain dash">
        {error && (
          <div className="adError" role="alert">
            <div><strong>ما قدرناش نقرا البيانات.</strong> <span>{error}</span></div>
            <button type="button" className="adBtn" onClick={load} disabled={loading}>{loading ? "بيحاول…" : "حاول تاني"}</button>
          </div>
        )}
        {!failed && tab === "orders" && <Orders orders={orders} now={now} loading={loading} onStatus={onStatus} reload={load} />}
        {!failed && tab === "enquiries" && <Enquiries items={inqs} now={now} loading={loading} reload={load} />}
      </main>
    </div>
  );
}

