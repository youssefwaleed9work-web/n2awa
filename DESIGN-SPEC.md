# Naqawa — design specification

Everything below is taken from the live design (`reference/original-design.html`).
That file is the source of truth: when anything here is unclear, read it and copy the
exact values. Its asset URLs have already been rewritten to the paths in `public/`.

---

## 1. Foundations

### Direction & language
- `<html lang="ar" dir="rtl">`. The whole site is right-to-left Arabic.
- Phone numbers and Latin strings are wrapped in `dir="ltr"`.

### Colour palette (60 / 30 / 10)

| Token | Hex | Used for |
|---|---|---|
| Green (primary, 60%) | `#1F3B2D` | body background, header when scrolled, cart drawer, corporate section, order aside, footer |
| Green (products) | `#233F2E` | products section, product-detail overlay |
| Green (hero shade) | `#0E1C15` | hero poster background + hero gradient overlay |
| Ivory (30%) | `#F5F0E6` | about / craft / order section backgrounds, light text on green |
| Gold (10%) | `#D4B98A` | accents, primary button, links, eyebrows, logo, badges |
| Gold hover | `#EAD7B2` | link hover |
| Gold deep | `#9C7A40` | headings on ivory (e.g. «ليه نقاوة؟») |
| Gold eyebrow on ivory | `#7A6134` | Latin eyebrow text on ivory |
| Ink | `#1F2A24` | body text on ivory |
| Ink muted | `#4F554F`, `#5C625C`, `#3E443E` | paragraphs, labels |
| Ink faint | `#7A7F78`, `#6A6F68` | hints, optional-field notes |
| On-green muted | `#C9D2CB`, `#A9B5AD`, `#E4DACA`, `#E4E9E5` | secondary text on green |
| Field background | `#FBF8F2` | inputs |
| Field border | `#D3C8B6` (`#D9CFBF`, `#E3DACB` for groups) | inputs, dividers |
| Divider on ivory | `#E0D6C5` | list rules |
| Toggle track | `#F3EEE5` | order-type pill toggle |
| Card white | `#FFFFFF` | order form card |
| Error on green | `#F3C9BF` text, `#E8A08F` rule | checkout errors |
| Error on ivory | `#FBEDEA` bg, `#8A2E1F` text | enquiry errors |

### Typography
Google Fonts, single stylesheet link:
`Amiri:wght@400;700` · `Cormorant+Garamond:wght@400;500` · `IBM+Plex+Sans+Arabic:wght@300;400;500`

- **Amiri (serif)** — all Arabic display type: logo, h1/h2/h3, prices, big numbers.
- **Cormorant Garamond (serif)** — Latin eyebrows only, always uppercase with
  `letter-spacing: 6px` (4px in small variants) at 12–15px, in gold.
- **IBM Plex Sans Arabic** — body copy, buttons, forms, nav links, everything UI.

Display sizes are fluid: `clamp(44px, 5vw, 64px)` for section headings,
`clamp(48px, 5.6vw, 84px)` for the hero, `clamp(56px, 6vw, 88px)` for product names,
`clamp(80px, 11vw, 150px)` for the product-detail title.

### Layout
- Section vertical padding `130px`–`150px`, horizontal `clamp(24px, 4vw, 64px)`.
  Under 760px both verticals collapse to `76px`.
- Max widths: 1280px (products, craft), 1240px (order), 1100px (corporate strip),
  820px (about), 1200px (product detail).
- Sections alternate green → ivory → green → ivory so the 60/30/10 rhythm reads:
  hero (video) · about (ivory) · products (`#233F2E`) · craft (ivory) ·
  corporate (`#1F3B2D`) · order (ivory) · footer (`#1F3B2D`).

---

## 2. Components

### Buttons `.btn`
`min-height: 54px` (50px under 760px), `padding: 0 34px`, `border-radius: 2px`,
15px/600 IBM Plex Sans Arabic, `gap: 12px` to the arrow icon.
A `::before` layer wipes in from the right (`transform: scaleX(0) → 1`,
`transform-origin: right`, `.5s cubic-bezier(.7,0,.2,1)`), the button lifts
`translateY(-2px)` with a soft shadow, and the arrow slides `translateX(-6px)`.

- `.btn-gold` — gold on green text, wipes to ivory.
- `.btn-green` — green on ivory text, wipes to gold.
- `.btn-ghost` — transparent, ivory text, `rgba(245,240,230,.6)` border, wipes to ivory.

Focus ring: `2px solid #D4B98A`, `outline-offset: 3px`.

### Fields `.fld`
`height: 52px`, `border: 1px solid #D3C8B6`, square corners, `background: #FBF8F2`,
`padding: 0 14px`, 15px text. Focus: border `#1F3B2D` + `inset 0 0 0 1px #1F3B2D`,
background white. Placeholder `#9A968D`. Textareas use the same class with
`height: auto; padding: 12px 14px; resize: vertical`.

### Header
Sticky, `height: 84px` with `margin-bottom: -84px` so the hero runs underneath it
(68px under 760px). Three-column nav: links (right), centred wordmark **نَقَــاوَة**
(Amiri 700, 36px, gold), pill + cart (left).
On `scrollY > 40` it transitions (`.5s ease`) from transparent to a translucent green
with `backdrop-filter: blur(...)`, a hairline border and a shadow.
Nav links get a gold underline that scales in from the right on hover.
Under 1080px the links are replaced by a burger that opens a full-screen green menu
with items in Amiri 40px, staggered in (`.07s` apart) from the right.

### Cart button
Bag icon + «السلة» label (label hidden under 760px) with a gold badge at the
top-left of the icon showing the item count; the badge plays a `bump` keyframe
(scale 1 → 1.45 → .9 → 1) when something is added.

---

## 3. Motion

| Name | What it does |
|---|---|
| Intro curtain | Full-screen `#1F3B2D` panel for 2.4s: wordmark rises, a 120px gold rule scales out, `AN EXPERT'S CHOICE` fades in, then the panel leaves (`cubic-bezier(.77,0,.18,1)`) |
| Hero entrance | Eyebrow, headline and the button row rise in sequence (`.enter e1/e2/e3`) |
| `.sr` scroll reveal | `translateY(70px)` + fade, driven by `animation-timeline: view()` with `animation-range: entry 0% cover 30%` |
| `.srFallback` | When `view()` is unsupported, an IntersectionObserver (threshold .15) adds `.srOn`, and the same move runs as a 1.1s transition |
| `.reveal` | Product cards: `translateY(90px) rotate(-6deg) scale(.92)` → settled |
| `.bob` | Product images float: 7s `translateY(0 → -18px)` with a ±2° tilt, each card offset by its own `animation-delay` |
| `.mask` | Radial mask on every product image: opaque to 50%, transparent at 71%, so the photo melts into the green |
| Marquee | `NAQAWA · MEDJOOL · SAIDI · AN EXPERT'S CHOICE ·` repeated behind the products grid, Cormorant `clamp(140px,16vw,240px)`, transparent fill with a `1px rgba(212,185,138,.16)` stroke, drifting 90s linear, `pointer-events: none` |
| `drawerIn` | Cart drawer slides in from the left (RTL start edge), `.45s cubic-bezier(.2,.7,.2,1)` |
| `popIn` + `drawC`/`drawK` + `drain` | Thank-you popup: card pops in, the gold circle and tick draw themselves, a 2px gold bar drains over 4s then the popup closes |
| `heroIn` | Product-detail image: `scale(.55) rotate(-24deg)` → settled, 1.1s |
| Reduced motion | `@media (prefers-reduced-motion: reduce)` disables every animation and transition |

---

## 4. Sections, with the exact copy

### Hero
Full-bleed `hero.mp4` (autoplay, muted, loop, playsinline, `object-fit: cover`,
`object-position: center top`), poster `hero-poster.jpg`, `min-height: 800px`.
A top-to-bottom gradient darkens the top 18% and the bottom 20% to `#0E1C15`.
Content sits bottom-centred:

- eyebrow `SAIDI · MEDJOOL`
- h1 **أجود التمور**
- buttons: `تسوّق التمور` (gold, → products) and `هدايا رمضان للشركات` (ghost, → corporate)

### About — `#about`, ivory
Six date/palm line icons orbit slowly in the background at 10–16% opacity
(`orbit` / `orbitR`, 26–44s, each with its own `--r` radius and negative delay).
Centred column, max 820px:

- h2 **ليه نقاوة؟** (Amiri 700, `#9C7A40`)
- lead (Amiri, green): «لأن الفرق بين بلح كويس وبلح يستاهل،» / «هو بالظبط اللي بنشتغل عليه.»
- two body paragraphs (18px, line-height 2.05, `#4F554F`) — keep them word for word
- closing line (Amiri 22px): «اسمنا معناه «خِيار الشيء وأفضله»، وده وعدنا في كل طلبية.»
- `تسوّق التمور` button (green variant)

### Products — `#products`, `#233F2E`
Eyebrow `THE SELECTION`, h2 **منتجاتنا**, then the card row (see the prompt for the
new multi-product behaviour). Each card: masked floating image (whole card is a
button), Latin name in gold letterspaced 6px, Arabic name in Amiri
`clamp(56px,6vw,88px)`, one-line description, `اطلب دلوقتي` ghost button.

### Product detail (full-screen overlay, `#233F2E`)
Wordmark + close button, giant Arabic name, the Latin name ghosted at 7% opacity
behind the image, masked image with `bob`, then: lead paragraph, gold notes line,
hairline, «اختار العلب والكمية من كل حجم» with one row per size
(label + price + −/+ stepper, selected rows get a lit border and background),
running total, `أضف للسلة` (gold) and `اشتري دلوقتي` (underlined text button).
Empty selection shows «اختار علبة واحدة على الأقل.»

### Cart drawer
Slides from the left over a `rgba(10,20,15,.55)` scrim, `min(440px, 100%)`,
green. Header «السلة (n)», a gold «اتضاف للسلة ✓» flash after adding, line items
(72px masked thumb, name, `size × qty · price`, stepper, remove), then total,
`إتمام الطلب` (gold) and `كمّل تسوّق`.

### Checkout (full-screen overlay, ivory + green aside)
Left: eyebrow `CHECKOUT`, h2 **إتمام الطلب**, two groups separated by
`1px #E3DACB` rules — **بيانات التواصل** (CONTACT), **عنوان التوصيل** (DELIVERY) —
then one informational line «الدفع عند الاستلام» / «الدفع بعد ما نكلمك ونأكد الطلب.» (cash on delivery only, no choice).
Right aside (green): `YOUR ORDER`, the same line items, «+ أضف منتج تاني»,
المنتجات / الشحن / الإجمالي, then `تأكيد الطلب` and the note
«الدفع بعد ما نكلمك ونأكد الطلب.»

### Thank-you popup
Centred over a blurred scrim: drawn gold circle + tick, `THANK YOU`,
«وصلنا طلبك.» / «شكرًا لثقتك في نقاوة.», a sub-line, and a draining gold bar;
auto-closes after 4s and returns home.

### Craft — `#craft`, ivory
Two columns. Left: eyebrow `THE JOURNEY`, h2 **رحلة البلحة لحد عندك.**, lead
«كل طلبية بتعدي على ٤ مراحل، وفي كل مرحلة حد مسؤول إن الجودة تفضل زي ما وعدناك.»,
then a 4-item `<ol>` with hairline rules, each row a Cormorant number in
`#9C7A40` plus title and one line:

1. **نختار بعين خبير** — خبرة سنين في سوق التمور ومصانعه.
2. **فرز دقيق بفريق متخصص** — بالحجم والطراوة واللون.
3. **نفس الجودة في كل علبة** — علبة كانت أو كميات كبيرة.
4. **تسليم في ميعادك** — للبيوت والمحلات والشركات.

Right: `craft.mp4` in a 16/10 frame, autoplay muted loop, with a deep shadow.

### Corporate — `#contact`, `#1F3B2D`
A `clamp(560px,50vw,720px)` banner where `corporate-1.jpg` and `corporate-2.jpg`
cross-fade slowly on a timer (not on scroll), under a gradient that goes from
`rgba(16,32,23,.80)` at the top to solid `#1F3B2D` at the bottom. Centred:
eyebrow `RAMADAN GIFTING`, the discount chip
(«**خصم ١٠٪** على هدايا الشركات», gold border on `rgba(212,185,138,.14)`),
h2 **باكدجات هدايا رمضان للشركات**, lead
«باكدجات هدايا رمضان فاخرة بلوجو شركتك، تهديها لفريقك وعملائك.», and
`اطلب عرض سعر` which jumps to the order form with the corporate tab preselected.
Below, three hairline-topped columns: **بلوجو شركتك** / **أي عدد تحتاجه** /
**تسليم في ميعادك**.

### Order — `#order`, deep green `#172E22`
The Ramadan corporate strip, then one centred card (max 720px, `rgba(245,240,230,.05)` with a
`rgba(245,240,230,.13)` hairline, 2px corners): eyebrow `REQUEST A QUOTE`, h2 **اطلب عرض سعر**,
lead «للكميات الكبيرة أو هدايا الشركات. ابعتلنا التفاصيل وهنرد عليك بعرض سعر.», a 380px
type toggle (bulk / corporate), then the same fields for both types: الاسم*, رقم الموبايل*,
تفاصيل الطلبية* (4-row textarea), الإيميل (اختياري). Gold `ابعت الطلب`, 54px, centred.
Under the card: واتساب · إيميل · مواعيد الرد in one row, then «ابعتلنا التفاصيل · بنكلمك خلال ٢٤ ساعة ·
بتستلم عرض سعر مكتوب». Sent → the card shows the tick, «وصلنا طلبك» and the reference in place.
Stored on `inquiries` as `{ type, contactName, phone, orderDetails, email, createdAt }`.

### Footer — `#1F3B2D`
Giant gold wordmark `clamp(64px,8vw,112px)`, four links
(التمور · ليه نقاوة · هدايا الشركات · اطلب طلبيتك), hairline, then
`© 2026 نقاوة` and `NAQAWA · AN EXPERT'S CHOICE` in letterspaced Cormorant.

---

## 5. Commerce rules

- Money: `n.toLocaleString('ar-EG') + ' ج.م'` — Arabic-Indic digits throughout.
- Shipping: `60 ج.م`, free at `1000 ج.م` and above, shown as `—` on an empty cart.
- A cart line is **product + size**; the same product in two sizes is two lines.
- The detail overlay lets the customer pick quantities for several sizes at once
  and add them all in one go.
- Checkout validation: name, phone and address are required; errors appear in the
  green aside as `{{errMsg}}` with a `#E8A08F` rule.
- Enquiry validation: name, phone and order details required (both types).

---

## 6. Responsive rules already in the design

| Breakpoint | Change |
|---|---|
| `≤1080px` | nav links hidden, burger shown |
| `≤980px` | decorative route SVGs hidden |
| `≤900px` | process steps 2-up |
| `≤760px` | header 68px, cart label hidden, contact pill hidden, logo 30px, hero min-height 560px, section padding 76px, buttons 50px |
| `≤640px` | station grid 1-up |
| `≤520px` | process steps 1-up |
