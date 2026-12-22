import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { SITE_URL } from "@/lib/site";

// metadataBase only resolves relative metadata URLs; each indexable page sets its own canonical (none here, so 404s get none).
export const metadata: Metadata = { metadataBase: new URL(SITE_URL), title: "نقاوة — تمور مختارة" };
// cover: lets the bottom purchase / checkout bars pad themselves with env(safe-area-inset-bottom) on iPhones
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

// suppressHydrationWarning: ANNC_BOOT (lib/announce.ts) may add a class to <html> before React loads
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ar" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link href="https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Cormorant+Garamond:wght@400;500&family=IBM+Plex+Sans+Arabic:wght@300;400;500&display=swap" rel="stylesheet" />
      </head>
      <body dir="rtl">{children}</body>
    </html>
  );
}
