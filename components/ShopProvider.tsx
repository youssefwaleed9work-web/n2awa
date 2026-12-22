"use client";
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { submitDoc, warmFirestore } from "@/lib/submitDoc";
import { SHIPPING, FREE_SHIPPING_FROM, type Product } from "@/lib/products";
import { EMAIL, latinDigits, orderStoreKey, type OrderSummary } from "@/lib/contact";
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
  cartOpen: boolean; bump: boolean; openCart: () => void; closeCart: () => void;
  /** Keys of the lines the last add touched: the drawer shows them first and tints them briefly. */
  fresh: string[];
  goCheckout: () => void;
  /** Close whatever is open and take the customer to the products (scrolls on the home page, navigates elsewhere). */
  goShop: () => void;
  menu: boolean; setMenu: (b: boolean) => void;
  /** Checkout fields. Validation lives in the checkout (on blur + on submit); placeOrder assumes they are valid. */
  form: Checkout; setForm: (f: Partial<Checkout>) => void; err: string; sending: boolean; placeOrder: () => Promise<void>;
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
  const [bump, setBump] = useState(false);
  const [fresh, setFresh] = useState<string[]>([]);
  const [menu, setMenu] = useState(false);
  const [form, setFormState] = useState<Checkout>(emptyForm);
  const [err, setErr] = useState("");
  const [sending, setSending] = useState(false);
  const [inq, setInq] = useState<Inq>("bulk");
  const bt = useRef<ReturnType<typeof setTimeout>>(undefined);

  // cart persistence
  useEffect(() => {
    try { const raw = localStorage.getItem("naqawa-cart-v2"); if (raw) setCart((JSON.parse(raw) as CartLine[]).filter((l) => products.some((p) => p.id === l.id && p.sizes[l.w]))); } catch {}
    setLoaded(true);
  }, []);
  useEffect(() => { if (loaded) try { localStorage.setItem("naqawa-cart-v2", JSON.stringify(cart)); } catch {} }, [cart, loaded]);

  // Every link to the corporate offer (#contact: hero CTA, nav, footer, menu) preselects the corporate tab of the enquiry
  // form. Capture phase, so it runs before the link navigates; and a hard load of /#contact is covered on mount.
  useEffect(() => {
    if (window.location.hash === "#contact") setInq("corp");
    const onClick = (e: MouseEvent) => { if ((e.target as Element | null)?.closest?.('a[href$="#contact"]')) setInq("corp"); };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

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

  useEffect(() => () => clearTimeout(bt.current), []);

  const cartCount = cart.reduce((n, l) => n + l.qty, 0);
  const cartTotal = cart.reduce((n, l) => n + (byId(l.id).sizes[l.w]?.price ?? 0) * l.qty, 0);
  const ship = cartTotal === 0 || cartTotal >= FREE_SHIPPING_FROM ? 0 : SHIPPING;

  /** Adds the picks; the lines they touch (new or topped up) move to the top, so the drawer opens on what was just added. */
  const mergePicks = (id: string, picks: number[]) => {
    const touched: CartLine[] = [];
    let rest = cart.slice();
    picks.forEach((q, w) => {
      if (!q) return;
      const key = id + "-" + w;
      const had = rest.find((x) => x.key === key);
      rest = rest.filter((x) => x.key !== key);
      touched.push(had ? { ...had, qty: had.qty + q } : { key, id, w, qty: q });
    });
    return { lines: touched.concat(rest), keys: touched.map((l) => l.key) };
  };

  const goShop = () => {
    setView(null); setCartOpen(false); setMenu(false);
    // after the scroll lock has released (it restores the old offset), go to the products
    setTimeout(() => {
      if (window.location.pathname === "/") document.getElementById("products")?.scrollIntoView({ behavior: "smooth", block: "start" });
      else router.push("/#products");
    }, 50);
  };

  const placeOrder = async () => {
    if (sending || !cart.length) return;
    const f = form, ph = latinDigits(f.phone).replace(/\D/g, "");
    setSending(true); setErr("");
    try {
      const lines = cart.map((l) => { const p = byId(l.id); return { productId: l.id, name: p.name, sizeLabel: p.sizes[l.w]?.label ?? "", quantity: l.qty, unitPrice: p.sizes[l.w]?.price ?? 0 }; });
      const ref = await submitDoc("orders", {
        name: f.name.trim(), phone: ph, address: f.address.trim(), area: f.area.trim(), governorate: f.governorate, notes: f.notes.trim(),
        payment: "cod", // cash on delivery is the only method
        cart: lines.map((l) => ({ productId: l.productId, sizeLabel: l.sizeLabel, quantity: l.quantity, unitPrice: l.unitPrice })),
        subtotal: cartTotal, shipping: ship, total: cartTotal + ship,
        status: "new",
      });
      // The confirmation page reads the order on the server; this copy covers the moment before that read is possible.
      const summary: OrderSummary = {
        id: ref.id, name: f.name.trim(), phone: ph, governorate: f.governorate, area: f.area.trim(), address: f.address.trim(),
        lines: lines.map(({ name, sizeLabel, quantity, unitPrice }) => ({ name, sizeLabel, quantity, unitPrice })),
        subtotal: cartTotal, shipping: ship, total: cartTotal + ship,
      };
      try { sessionStorage.setItem(orderStoreKey(ref.id), JSON.stringify(summary)); } catch {}
      setView(null); setCart([]); setFormState(emptyForm);
      router.push(`/order/${ref.id}`);
    } catch {
      setErr("حصلت مشكلة وإحنا بنبعت الطلب. جرّب تاني بعد شوية أو ابعتلنا على " + EMAIL);
    } finally { setSending(false); }
  };

  const value: Ctx = {
    cart, cartCount, cartTotal, ship,
    setQty: (key, qty) => setCart((c) => c.map((x) => (x.key === key ? { ...x, qty: Math.max(1, qty) } : x))),
    removeLine: (key) => setCart((c) => c.filter((x) => x.key !== key)),
    products, byId,
    view, closeView: () => setView(null),
    // Adding opens the cart drawer over the page, from every entry point (grid card, size picker, product detail). The page
    // underneath never moves: no navigation, the scroll lock keeps its offset, and an open product detail stays open behind
    // the drawer. The header badge still bumps and the button that added still reads «اتضاف للسلة ✓».
    addPicks: (id, picks) => {
      const m = mergePicks(id, picks);
      if (!m.keys.length) return;
      setCart(m.lines); setFresh(m.keys); setCartOpen(true);
      setBump(false); requestAnimationFrame(() => setBump(true));
      clearTimeout(bt.current); bt.current = setTimeout(() => setBump(false), 700);
    },
    buyNow: (id, picks) => { warmFirestore(); setCart(mergePicks(id, picks).lines); setErr(""); setView("order"); },
    cartOpen, bump, fresh,
    openCart: () => { setFresh([]); setCartOpen(true); },
    closeCart: () => { setCartOpen(false); },
    goCheckout: () => { warmFirestore(); setCartOpen(false); setErr(""); setView("order"); },
    goShop,
    menu, setMenu,
    form, setForm: (f) => setFormState((s) => ({ ...s, ...f })), err, sending, placeOrder,
    inq, setInq,
  };
  return (
    <C.Provider value={value}>
      {children}
      <Overlays />
    </C.Provider>
  );
}
