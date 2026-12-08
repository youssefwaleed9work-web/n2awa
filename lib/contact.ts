// Shared by the storefront, the order confirmation page and /admin. No server-only imports here.

/** WhatsApp / phone, as shown and as wa.me wants it. */
export const PHONE_DISPLAY = "0101 234 5678";
export const WA_NUMBER = "201012345678";
export const WA_GREETING = "أهلاً نقاوة، عندي سؤال عن التمور";
export const waHref = (text = WA_GREETING) => `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(text)}`;

/** Shown next to every confirm button. Change it here when the real delivery window changes. */
export const DELIVERY_NOTE = "التوصيل خلال ٢–٤ أيام داخل القاهرة والجيزة";

/** The short order / enquiry number customers and /admin both see: #536U5T. */
export const orderRef = (id: string) => "#" + id.slice(0, 6).toUpperCase();

/** What the confirmation page shows. Built on the server from Firestore, or kept in sessionStorage by the checkout. */
export type OrderSummary = {
  id: string; name: string; phone: string; governorate: string; area: string; address: string;
  lines: { name: string; sizeLabel: string; quantity: number; unitPrice: number }[];
  subtotal: number; shipping: number; total: number;
};
export const orderStoreKey = (id: string) => "naqawa-order-" + id;

/** Arabic-Indic / Persian digits → ASCII, so «٠١٠...» typed on an Arabic keyboard still validates. */
export const latinDigits = (s: string) =>
  s.replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x660)).replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x6f0));
export const PHONE_RE = /^01[0-9]{9}$/;
export const PHONE_RULE = "رقم الموبايل لازم يكون ١١ رقم ويبدأ بـ 01";
