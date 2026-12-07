# Build the Naqawa website

Build **Naqawa (نقاوة)**, an Egyptian premium-dates brand site, as a **Next.js (App Router,
TypeScript) project deployed on Vercel**, with **Firebase Firestore** as the backend for real
orders and enquiries.

This folder already contains the finished design and every asset. Read these first:

- `DESIGN-SPEC.md` — colours, type, components, motion, section copy, commerce rules.
- `reference/original-design.html` — **the actual live design, one self-contained file.**
  This is the source of truth for the look. Its CSS, keyframes, inline styles, markup order
  and Arabic copy are what the finished site must reproduce. Asset URLs inside it already
  point at the real paths under `public/`. The only non-standard parts are the template
  helpers of the tool it was authored in (`<x-dc>`, `<helmet>`, `<sc-for>`, `<sc-if>`,
  `{{…}}`, and the `class Component extends DCLogic` block at the end) — translate those into
  React components, `.map()`, conditional rendering and React state, and keep **everything
  else byte-for-byte**: the same hex values, the same `clamp()` sizes, the same keyframes,
  the same Arabic strings.

**The finished site must be visually indistinguishable from `reference/original-design.html`,**
apart from the product-catalogue changes described in section 3. Do not redesign, do not
"improve" the layout, do not substitute a UI library's components, and do not introduce
Tailwind defaults that change spacing or colour. Plain CSS (CSS Modules or a single global
stylesheet) that copies the reference is the safest route.

---

## 1. Assets (already in place)

```
public/images/products/
  saidi.jpg            medjool.jpg          wadi.jpg
  stuffed-almond.jpg   stuffed-cashew.jpg   stuffed-mix.jpg
  ajwa-paste.jpg
  saidi-cut.jpg        medjool-cut.jpg       (halved-date shots, product detail)
  saidi-cutout.webp    medjool-cutout.webp   medjool-hero.jpg
public/images/corporate/
  corporate-1.jpg      corporate-2.jpg       (the cross-fading banner pair)
public/images/craft/
  craft-1.jpg … craft-4.jpg                  (spare, not used by the current design)
public/videos/
  hero.mp4   hero-poster.jpg
  craft.mp4  craft-poster.jpg
```

All seven product photos are 1200×1200 on the same flat `#233F2E` background, so the
radial `.mask` and the floating `.bob` animation work on every one of them identically.
Products without their own halved shot (`wadi`, the three stuffed ones, `ajwa-paste`)
use their main image again in the detail view.

---

## 2. The product catalogue

Replace the old two-product, three-fixed-weights model. Each product now carries **its own
list of sizes**, taken from the 2026/2027 price list. All prices are EGP.

| id | Arabic name | Latin | image | sizes (label → price) |
|---|---|---|---|---|
| `saidi` | صعيدي | SAIDI | `saidi.jpg` | علبة خشب ٤٥٠ جم → 94 · علبة خشب ٩٠٠ جم → 139 · علبة معدن ١٢٠٠ جم → 184 |
| `medjool` | مجدول | MEDJOOL | `medjool.jpg` | علبة ١ كيلو → 444 |
| `wadi` | وادي | WADI | `wadi.jpg` | ٧٠٠ جم → 44 · ٨٠٠ جم → 49 |
| `almond` | محشو لوز | STUFFED ALMOND | `stuffed-almond.jpg` | علبة ٦٠٠ جم · ١٧ قطعة → 94 |
| `cashew` | محشو كاجو | STUFFED CASHEW | `stuffed-cashew.jpg` | علبة ٦٠٠ جم · ١٧ قطعة → 159 |
| `mix` | محشو ميكس | STUFFED MIX | `stuffed-mix.jpg` | علبة ٦٠٠ جم · ١٧ قطعة → 119 |
| `ajwa` | عجوي مفروم | AJWA | `ajwa-paste.jpg` | علبة ٤٠٠ جم → 34 |

Keep the existing `saidi` and `medjool` copy from the reference file unchanged
(`short`, `lead`, `notes`, `desc`, `specsR`, `specsL`). For the five new products use:

**وادي / WADI**
- short: `نص جاف بطعم بلدي خفيف وقوام مظبوط.`
- lead: `تمر الوادي نص جاف، حبته مظبوطة في الحجم وقوامها متماسك، وطعمه حلو هادي مش تقيل — بلح يومي بامتياز.`
- notes: `نص جاف  ·  حلاوة هادية  ·  حجم متوسط`

**محشو لوز / STUFFED ALMOND**
- short: `تمر درجة أولى محشي لوز كامل.`
- lead: `تمر درجة أولى نص جاف، كل حبة متشالت نواتها واتحشيت بلوزة كاملة. حلاوة التمر مع قرمشة اللوز.`
- notes: `محشي لوز  ·  ١٧ قطعة  ·  درجة أولى`

**محشو كاجو / STUFFED CASHEW**
- short: `تمر درجة أولى محشي كاجو كامل.`
- lead: `نفس التمر درجة أولى، بس محشي كاجو كامل. طعم أنعم وأدسم، وأكتر واحد بيتطلب في الهدايا.`
- notes: `محشي كاجو  ·  ١٧ قطعة  ·  درجة أولى`

**محشو ميكس / STUFFED MIX**
- short: `نص لوز ونص كاجو في نفس العلبة.`
- lead: `علبة فيها الاتنين: حبات محشية لوز وحبات محشية كاجو. أحلى اختيار لو مش عارف تفضّل إيه.`
- notes: `لوز + كاجو  ·  ١٧ قطعة  ·  درجة أولى`

**عجوي مفروم / AJWA**
- short: `عجينة تمر خالية من النوى، جاهزة للحشو.`
- lead: `تمر خالي النوى ومفروم ناعم، جاهز على طول للمعمول والكحك والحلويات، من غير أي تحضير.`
- notes: `خالي النوى  ·  مفروم ناعم  ·  ٤٠٠ جم`

Money formatting, shipping (60 EGP, free from 1000 EGP) and the cart model stay exactly as
`DESIGN-SPEC.md` §5 describes.

---

## 3. The two layout changes

Everything else in the design stays as it is. Only these two things change:

**a) Home — the «منتجاتنا» section becomes a horizontal row.**
Keep the section itself identical (green `#233F2E`, the drifting marquee behind it, the
`THE SELECTION` eyebrow, the h2 **منتجاتنا**) and keep the card design identical (masked
floating image that is itself a button, gold letterspaced Latin name, huge Amiri Arabic
name, one-line description, `استكشف المنتج` ghost button). Instead of a two-column grid,
lay all seven cards out in **one horizontally scrollable row** with CSS scroll-snap —
two cards visible at a time on desktop, one on mobile, the rest sitting beside them —
so the section keeps its current height. Native drag/swipe scrolling, a thin custom
scroll hint or discreet arrows, no autoplay carousel.

Directly underneath the row, centred, add one button **`باقي المنتجات`** (`.btn-ghost`)
that links to `/products`.

**b) New `/products` page — the full catalogue.**
Same green background and header/footer as the rest of the site, an entrance that matches
the site's `.sr` reveals, a page heading (eyebrow `ALL PRODUCTS`, h2 **كل المنتجات**), then
all seven products in a responsive **grid** —
`grid-template-columns: repeat(auto-fit, minmax(min(300px,100%),1fr))`, 3–4 per row on
desktop, 2 on tablet, 1 on mobile. Each tile: the masked product image (smaller than the
home cards — the Arabic name drops to about `clamp(32px,3.4vw,46px)`), the Latin name, the
one-line description, the available sizes with their prices, and a `استكشف المنتج` button
that opens the same product-detail overlay used on the home page.

---

## 4. Firebase

Client-side Firebase JS SDK. Put the config in `.env.local` and mirror the keys, empty, in
`.env.example`:

```
NEXT_PUBLIC_FIREBASE_API_KEY=AIzaSyBgVAuThqqlQcnrTb9AfhNVrttm0JDiUUY
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=na2awa.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=na2awa
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=na2awa.firebasestorage.app
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=381286990563
NEXT_PUBLIC_FIREBASE_APP_ID=1:381286990563:web:fc389f37939af4e830fbd6
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=G-Q1QLJH7CV0
```

`lib/firebase.ts` initialises the app and exports Firestore. **Do not initialise Firebase
Analytics** — it needs `window` and breaks the build.

### Collections

`orders` — one document per checkout:
`name`, `phone`, `address`, `governorate`, `notes`, `payment` (always `"cod"`),
`cart` (array of `{ productId, sizeLabel, quantity, unitPrice }`),
`subtotal`, `shipping`, `total` (numbers), `createdAt` (serverTimestamp),
`status` (`"new"` by default).

`inquiries` — one document per enquiry from the order section:
`type` (`"bulk" | "corporate"`), `contactName`, `phone`, `organization`, `email`,
`variety`, `quantity` (bulk) or `packages`, `deliveryDate` (corporate),
`notes`, `logo` (base64 data URL, corporate only), `createdAt`.

The logo must be **resized in the browser before upload** — draw it to a canvas at max
400px wide, export as JPEG quality ~0.7 — so the document stays under Firestore's 1 MB limit.

On success, write the document, then show the existing thank-you popup exactly as the
reference does (drawn tick, `THANK YOU`, «وصلنا طلبك.» / «شكرًا لثقتك في نقاوة.», draining
gold bar, auto-close after 4s, return home). Keep the existing client-side validation and
error styling. If the write fails, show the error in the same place rather than the popup.

### `firestore.rules`

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /orders/{orderId} {
      allow create: if request.resource.data.keys().hasAll(['name','phone','address','cart','total','createdAt'])
                     && request.resource.data.total is number
                     && request.resource.data.cart is list;
      allow read, update, delete: if false;
    }
    match /inquiries/{inquiryId} {
      allow create: if request.resource.data.keys().hasAll(['type','contactName','phone','createdAt']);
      allow read, update, delete: if false;
    }
  }
}
```

Tell me how to deploy these rules (Firebase CLI, or pasting them into the console under
Firestore → Rules). Nothing may be readable from the client.

### `/admin`

A simple page behind one password (`ADMIN_PASSWORD` env var, checked in a server action or
route handler, session kept in an httpOnly cookie — no Firebase Auth). It lists the latest
orders and enquiries newest-first and lets me change an order's `status`. Because the rules
block client reads, do these reads server-side with the Firebase Admin SDK using a service
account in env vars — or, if you would rather avoid the Admin SDK, say so and propose the
alternative before building it. Style it plainly; it is an internal tool, not part of the brand site.

---

## 5. Deployment

- Must deploy to **Vercel** as-is. No Firebase Hosting, no Cloud Functions.
- Everything client-side or in ordinary Next.js route handlers / server actions.
- Keep `lang="ar" dir="rtl"` on `<html>`, load the three Google fonts via
  `next/font` or the same stylesheet link, and make sure the fonts are not swapped for
  fallbacks that change the look.
- Use `next/image` only where it does not change the rendering of the masked product
  images; plain `<img>` is fine for those.
- Check the result at 1440px, 1024px, 768px and 390px against the reference file.

---

## 6. Order of work

1. Scaffold the project, global styles, fonts, RTL, the intro curtain, header and footer.
2. Port the home page section by section against the reference: hero → about → products →
   craft → corporate → order → footer, including every animation.
3. Catalogue data module, product detail overlay, cart drawer, checkout.
4. The horizontal product row + the `/products` page.
5. Firebase wiring, rules, the two forms, the thank-you popup.
6. `/admin`.
7. Responsive pass and a side-by-side comparison with the reference.

Ask me about anything ambiguous before you start, then work through the steps above.
