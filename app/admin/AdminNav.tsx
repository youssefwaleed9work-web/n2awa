"use client";
import Link from "next/link";
import type { MouseEvent, ReactNode } from "react";
import { logout } from "./actions";

export type Section = "orders" | "enquiries" | "products" | "reviews";
type Counts = { orders?: number; inquiries?: number; products?: number; reviews?: number };

const ar = (n: number) => n.toLocaleString("ar-EG");
const Ic = ({ children }: { children: ReactNode }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);
const ITEMS: { id: Section; href: string; t: string; key: keyof Counts; icon: ReactNode }[] = [
  { id: "orders", href: "/admin", t: "الطلبات", key: "orders", icon: <Ic><path d="M4.5 8.5h15l-1.1 11.2a1.5 1.5 0 0 1-1.5 1.3H7.1a1.5 1.5 0 0 1-1.5-1.3z" /><path d="M8.5 8.5V7a3.5 3.5 0 0 1 7 0v1.5" /></Ic> },
  { id: "enquiries", href: "/admin?tab=enquiries", t: "عروض الأسعار", key: "inquiries", icon: <Ic><path d="M6 3.5h8l4 4v13H6z" /><path d="M14 3.5v4h4M9 12h6M9 15.5h6" /></Ic> },
  { id: "products", href: "/admin/products", t: "المنتجات", key: "products", icon: <Ic><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z" /><path d="M4 7.5l8 4.5 8-4.5M12 12v9" /></Ic> },
  { id: "reviews", href: "/admin/reviews", t: "الآراء", key: "reviews", icon: <Ic><path d="M4 5h16v11.5H11L6.5 20v-3.5H4z" /><path d="M8 9.5h8M8 12.5h5" /></Ic> },
];

/**
 * The admin shell's navigation: a fixed 248px sidebar on the right (RTL); a top bar with horizontal tabs on ≤980px.
 * On the dashboard, «الطلبات» / «عروض الأسعار» switch tabs in place (onSelect); everywhere else they are plain links.
 */
export default function AdminNav({ active, counts = {}, email, onSelect }: { active: Section; counts?: Counts; email?: string; onSelect?: (s: Section) => void }) {
  const click = (id: Section) => (e: MouseEvent) => {
    if (!onSelect || id === "products" || id === "reviews" || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    onSelect(id);
  };
  return (
    <aside className="adSide">
      <Link href="/admin" className="adBrand">نَقَــاوَة</Link>
      <nav className="adNav" aria-label="الأقسام">
        {ITEMS.map((it) => {
          const c = counts[it.key];
          return (
            <Link key={it.id} href={it.href} className={"adNavItem" + (active === it.id ? " on" : "")} aria-current={active === it.id ? "page" : undefined} onClick={click(it.id)}>
              {it.icon}<span className="t">{it.t}</span>{c !== undefined && <span className="badge">{ar(c)}</span>}
            </Link>
          );
        })}
      </nav>
      <div className="adSideEnd">
        {email && <span className="adEmail" dir="ltr" title={email}>{email}</span>}
        <form action={logout}><button type="submit" className="adOut">تسجيل خروج</button></form>
      </div>
    </aside>
  );
}
