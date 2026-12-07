import type { ReactNode } from "react";
import "./admin.css";

export const metadata = { title: "نقاوة — لوحة التحكم", robots: { index: false, follow: false } };

export default function AdminLayout({ children }: { children: ReactNode }) {
  return <div dir="rtl" lang="ar" className="ad">{children}</div>;
}
