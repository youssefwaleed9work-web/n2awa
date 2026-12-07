"use client";
import { createContext, useContext, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { submitDoc, warmFirestore } from "@/lib/submitDoc";
import { SHIPPING, FREE_SHIPPING_FROM, type Product } from "@/lib/products";
import { useScrollLock } from "@/lib/scrollLock";
import Overlays from "@/components/Overlays";

export type CartLine = { key: string; id: string; w: number; qty: number };
export type Inq = "bulk" | "corp";
export type Checkout = { name: string; phone: string; governorate: string; area: string; address: string; notes: string };

type Ctx = {
  cart: CartLine[]; cartCount: number; cartTotal: number; ship: number;
  setQty: (key: string, qty: number) => void; removeLine: (key: string) => void;
  products: Product[]; byId: (id: string) => Product;
  view: null | "order"; closeView: () => void;
  addPicks: (id: string, picks: number[]) => void; buyNow: (id: string, picks: number[]) => void;
  cartOpen: boolean; justAdded: boolean; bump: boolean; openCart: () => void; closeCart: () => void;
  goCheckout: () => void;
  menu: boolean; setMenu: (b: boolean) => void;
  form: Checkout; setForm: (f: Partial<Checkout>) => void; err: string; sending: boolean; placeOrder: () => void;
  thanks: boolean; thanksSub: string; showThanks: (sub: string) => void; dismissThanks: () => void;
  inq: Inq; setInq: (i: Inq) => void;
};

const C = createContext<Ctx | null>(null);
export const useShop = () => { const c = useContext(C); if (!c) throw new Error("ShopProvider missing"); return c; };

const FALLBACK_LINE: Product = { id: "", name: "", latin: "", delay: "0s", img: "", cut: "", alt: "", cutAlt: "", short: "", lead: "", notes: "", sizes: [], specsR: [], specsL: [] };
const emptyForm: Checkout = { name: "", phone: "", governorate: "القاهرة", area: "", address: "", notes: "" };

export default function ShopProvider({ children, products }: { children: ReactNode; products: Product[] }) {
  const pathname = usePathname();
  const router = useRouter();
  const [cart, setCart] = useState<CartLine[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [view, setView] = useState<Ctx["view"]>(null);
  const byId = (id: string) => products.find((p) => p.id === id) ?? FALLBACK_LINE;
  const [cartOpen, setCartOpen] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  const [bump, setBump] = useState(false);
  const [menu, setMenu] = useState(false);
  const [form, setFormState] = useState<Checkout>(emptyForm);
  const [err, setErr] = useState("");
  const [sending, setSending] = useState(false);
  const [thanks, setThanks] = useState(false);
  const [thanksSub, setThanksSub] = useState("");
  const [inq, setInq] = useState<Inq>("bulk");
  const tt = useRef<ReturnType<typeof setTimeout>>(undefined);
  const bt = useRef<ReturnType<typeof setTimeout>>(undefined);

  // cart persistence
  useEffect(() => {
    try { const raw = localStorage.getItem("naqawa-cart-v2"); if (raw) setCart((JSON.parse(raw) as CartLine[]).filter((l) => products.some((p) => p.id === l.id && p.sizes[l.w]))); } catch {}
    setLoaded(true);
  }, []);
  useEffect(() => { if (loaded) try { localStorage.setItem("naqawa-cart-v2", JSON.stringify(cart)); } catch {} }, [cart, loaded]);

  // scroll reveal fallback (reference: IntersectionObserver when animation-timeline: view() is unsupported)
  useEffect(() => {
    try {
      if (window.CSS && CSS.supports && CSS.supports("animation-timeline: view()")) return;
      if (typeof IntersectionObserver === "undefined") return;
      document.documentElement.classList.add("srFallback");
      const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("srOn"); io.unobserve(e.target); } }), { threshold: 0.15 });
      const t = setTimeout(() => document.querySelectorAll(".sr").forEach((el) => io.observe(el)), 300);
      return () => { clearTimeout(t); io.disconnect(); };
    } catch {}
  }, [pathname]);

  // lock page scroll under overlays without moving the page behind them
  useScrollLock(view !== null || menu || cartOpen);

  useEffect(() => () => { clearTimeout(tt.current); clearTimeout(bt.current); }, []);

  const cartCount = cart.reduce((n, l) => n + l.qty, 0);
  const cartTotal = cart.reduce((n, l) => n + (byId(l.id).sizes[l.w]?.price ?? 0) * l.qty, 0);
  const ship = cartTotal === 0 || cartTotal >= FREE_SHIPPING_FROM ? 0 : SHIPPING;

  const mergePicks = (id: string, picks: number[]) => {
    let c = cart.slice();
    picks.forEach((q, w) => {
      if (!q) return;
      const key = id + "-" + w;
      c = c.find((x) => x.key === key) ? c.map((x) => (x.key === key ? { ...x, qty: x.qty + q } : x)) : c.concat([{ key, id, w, qty: q }]);
    });
    return c;
  };

  const showThanks = useCallback((sub: string) => {
    setThanksSub(sub); setThanks(true);
    clearTimeout(tt.current);
    tt.current = setTimeout(() => setThanks(false), 4000);
  }, []);

  const value: Ctx = {
    cart, cartCount, cartTotal, ship,
    setQty: (key, qty) => setCart((c) => c.map((x) => (x.key === key ? { ...x, qty: Math.max(1, qty) } : x))),
    removeLine: (key) => setCart((c) => c.filter((x) => x.key !== key)),
    products, byId,
    view, closeView: () => setView(null),
    addPicks: (id, picks) => {
      setCart(mergePicks(id, picks)); setCartOpen(true); setJustAdded(true); setBump(true);
      clearTimeout(bt.current); bt.current = setTimeout(() => setBump(false), 700);
    },
    buyNow: (id, picks) => { warmFirestore(); setCart(mergePicks(id, picks)); setErr(""); setView("order"); },
    cartOpen, justAdded, bump,
    openCart: () => { setCartOpen(true); setJustAdded(false); },
    closeCart: () => { setCartOpen(false); setJustAdded(false); },
    goCheckout: () => { warmFirestore(); setCartOpen(false); setJustAdded(false); setErr(""); setView("order"); },
    menu, setMenu,
    form, setForm: (f) => setFormState((s) => ({ ...s, ...f })), err, sending,
    placeOrder: async () => {
      if (sending) return;
      const f = form, ph = f.phone.replace(/\s/g, "");
      if (!cart.length) return setErr("السلة فاضية. اختار منتج الأول.");
      if (!f.name.trim() || !ph || !f.address.trim()) return setErr("من فضلك اكتب الاسم ورقم الموبايل والعنوان عشان نقدر نوصلك.");
      if (!/^01[0-9]{9}$/.test(ph)) return setErr("رقم الموبايل لازم يكون ١١ رقم ويبدأ بـ 01.");
      setSending(true); setErr("");
      try {
        await submitDoc("orders", {
          name: f.name.trim(), phone: ph, address: f.address.trim(), area: f.area.trim(), governorate: f.governorate, notes: f.notes.trim(),
          payment: "cod", // cash on delivery is the only method
          cart: cart.map((l) => { const p = byId(l.id); return { productId: l.id, sizeLabel: p.sizes[l.w]?.label ?? "", quantity: l.qty, unitPrice: p.sizes[l.w]?.price ?? 0 }; }),
          subtotal: cartTotal, shipping: ship, total: cartTotal + ship,
          status: "new",
        });
        setView(null); setCart([]); setFormState(emptyForm);
        showThanks("هنكلمك قريب نأكد الطلب وميعاد التوصيل.");
        if (pathname !== "/") router.push("/"); else window.scrollTo({ top: 0, behavior: "smooth" });
      } catch {
        setErr("حصلت مشكلة وإحنا بنبعت الطلب. جرّب تاني بعد شوية أو كلمنا على واتساب.");
      } finally { setSending(false); }
    },
    thanks, thanksSub, showThanks,
    dismissThanks: () => { clearTimeout(tt.current); setThanks(false); },
    inq, setInq,
  };
  return (
    <C.Provider value={value}>
      {children}
      <Overlays />
    </C.Provider>
  );
}
