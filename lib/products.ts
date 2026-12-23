// Typed fallback catalogue. The live catalogue is the Firestore `products` collection
// (see lib/catalog.ts); this file is used when Firestore can't be read, and by scripts/seed-products.mjs.
// NOTE: keep this file free of non-erasable TypeScript (enums etc.) — the seed script runs it with Node's type stripping.

/** compareAtPrice: the price before the discount. Data only: edited in /admin, first filled by scripts/backfill-compare-at.mjs.
 *  null / absent = no discount shown anywhere. Never set or default one in code. */
export type Size = { label: string; price: number; compareAtPrice?: number | null };
export type Spec = { k: string; v: string };

/** Shape of a document in the Firestore `products` collection. */
export type ProductDoc = {
  id: string; nameAr: string; nameLatin: string;
  short: string; lead: string; notes: string;
  specsR: Spec[]; specsL: Spec[];
  cardImage: string; detailImage: string; // paths under /images/products
  sizes: Size[]; order: number; available: boolean;
  /** Home «الأكثر مبيعاً» and the related strip. Set in /admin; absent on older docs. */
  isBestSeller?: boolean; bestSellerOrder?: number | null;
};

/** What the site components use. */
export type Product = {
  id: string; latin: string; name: string; delay: string;
  img: string; cut: string; alt: string; cutAlt: string;
  short: string; lead: string; notes: string; sizes: Size[];
  specsR: Spec[]; specsL: Spec[];
  isBestSeller?: boolean; bestSellerOrder?: number | null;
};

/** The size a card quotes: the cheapest one. */
export const cheapest = (sizes: Size[]) => sizes.reduce((a, s) => (s.price < a.price ? s : a), sizes[0]);

/** Whole-number discount of a size, from its two real prices; 0 when there is no (higher) previous price. */
export function discountPct(s?: Size) {
  if (!s?.compareAtPrice || s.compareAtPrice <= s.price) return 0;
  return Math.round((1 - s.price / s.compareAtPrice) * 100);
}

const PICKS = 4;
/** Home «الأكثر مبيعاً»: the flagged products by bestSellerOrder; fewer than four flagged → the first four by `order`.
 *  `products` arrives sorted by `order` (lib/catalog.ts), and sort() is stable, so ties keep that order. */
export function bestSellers(products: Product[]) {
  const flagged = products.filter((p) => p.isBestSeller).sort((a, b) => (a.bestSellerOrder ?? Infinity) - (b.bestSellerOrder ?? Infinity));
  return (flagged.length < PICKS ? products : flagged).slice(0, PICKS);
}
/** The product page's «منتجات ذات صلة»: best sellers first, then by `order`, never the product being viewed. */
export function relatedTo(id: string, products: Product[]) {
  return products.filter((p) => p.id !== id).sort((a, b) => Number(!!b.isBestSeller) - Number(!!a.isBestSeller)).slice(0, PICKS);
}

/**
 * Product photos are transparent cutouts (real alpha, no baked background): the same file works on any surface and needs
 * no CSS mask. The live catalogue (Firestore) may still hold the old .jpg paths; those map to the cutouts here, so nothing
 * breaks before the products are re-saved in /admin.
 */
const CUTOUTS = new Set(["wadi", "medjool", "stuffed-almond", "stuffed-cashew", "stuffed-mix", "ajwa-paste"]);
export function productPhoto(src: string): string {
  const m = /^\/images\/products\/([\w-]+)\.jpg$/.exec(src);
  return m && CUTOUTS.has(m[1]) ? `/images/products/${m[1]}.webp` : src;
}

const DELAYS = ["0s", "-3.5s", "-1.2s", "-5s", "-2.4s", "-4.4s", "-6s", "-1.8s", "-3s", "-5.6s"];

export function fromDoc(d: ProductDoc, index: number): Product {
  return {
    id: d.id, name: d.nameAr, latin: d.nameLatin, delay: DELAYS[index % DELAYS.length],
    img: productPhoto(d.cardImage), cut: productPhoto(d.detailImage || d.cardImage), alt: d.nameAr, cutAlt: d.nameAr,
    short: d.short, lead: d.lead, notes: d.notes, sizes: d.sizes,
    specsR: d.specsR ?? [], specsL: d.specsL ?? [],
    isBestSeller: d.isBestSeller === true, bestSellerOrder: d.bestSellerOrder ?? null,
  };
}

export function toDoc(p: Product, order: number): ProductDoc {
  return {
    id: p.id, nameAr: p.name, nameLatin: p.latin, short: p.short, lead: p.lead, notes: p.notes,
    specsR: p.specsR, specsL: p.specsL, cardImage: p.img, detailImage: p.cut,
    sizes: p.sizes, order, available: true,
  };
}

const P = "/images/products/";

export const FALLBACK_PRODUCTS: Product[] = [
  {
    id: "wadi", latin: "WADI", name: "وادي", delay: "0s",
    img: P + "wadi.webp", cut: P + "saidi-cut.jpg",
    alt: "وادي", cutAlt: "بلحة وادي مقسومة نصين",
    short: "البلح البلدي بطعمه الأصيل وقوامه المتماسك.",
    lead: "البلح اللي اتربينا عليه. نص جاف، قوامه متماسك وطعمه حلو بلدي أصيل، من نخل الصعيد.",
    notes: "نص جاف  ·  حلو بلدي  ·  حجم متوسط",
    specsR: [{ k: "القوام", v: "نص جاف" }, { k: "الطعم", v: "حلو بلدي أصيل" }, { k: "الحجم", v: "متوسط" }],
    specsL: [{ k: "المصدر", v: "مختار بعناية" }, { k: "الأوزان", v: "نص كيلو · كيلو · ٢ كيلو" }, { k: "الحفظ", v: "مكان جاف وبارد" }],
    sizes: [
      { label: "٤٥٠ جم (علبة خشب)", price: 94 },
      { label: "٧٠٠ جم", price: 44 },
      { label: "٨٠٠ جم", price: 49 },
      { label: "٩٠٠ جم (علبة خشب)", price: 139 },
      { label: "١٢٠٠ جم (علبة معدن)", price: 184 },
    ],
  },
  {
    id: "medjool", latin: "MEDJOOL", name: "مجدول", delay: "-3.5s",
    img: P + "medjool.webp", cut: P + "medjool-cut.jpg",
    alt: "مجدول", cutAlt: "بلحة مجدول مقسومة نصين",
    short: "حبة كبيرة وطرية، وطعمها فيه لمسة كراميل.",
    lead: "ملك التمور. حبة كبيرة لحمها طري وكتير، وطعمها غني فيه لمسة كراميل، ومتفرزة حبة حبة.",
    notes: "طري جدًا  ·  كراميل غني  ·  حجم جامبو",
    specsR: [{ k: "القوام", v: "طري جدًا" }, { k: "الطعم", v: "كراميل غني" }, { k: "الحجم", v: "كبير (جامبو)" }],
    specsL: [{ k: "المصدر", v: "مختار بعناية" }, { k: "الأوزان", v: "نص كيلو · كيلو · ٢ كيلو" }, { k: "الحفظ", v: "مكان بارد أو التلاجة" }],
    sizes: [{ label: "علبة ١ كيلو", price: 444 }],
  },
  {
    id: "almond", latin: "STUFFED ALMOND", name: "محشو لوز", delay: "-1.2s",
    img: P + "stuffed-almond.webp", cut: P + "stuffed-almond.webp",
    alt: "محشو لوز", cutAlt: "محشو لوز",
    short: "تمر درجة أولى محشي لوز كامل.",
    lead: "تمر درجة أولى نص جاف، كل حبة متشالت نواتها واتحشيت بلوزة كاملة. حلاوة التمر مع قرمشة اللوز.",
    notes: "محشي لوز  ·  ١٧ قطعة  ·  درجة أولى",
    specsR: [], specsL: [],
    sizes: [{ label: "علبة ٦٠٠ جم · ١٧ قطعة", price: 94 }],
  },
  {
    id: "cashew", latin: "STUFFED CASHEW", name: "محشو كاجو", delay: "-5s",
    img: P + "stuffed-cashew.webp", cut: P + "stuffed-cashew.webp",
    alt: "محشو كاجو", cutAlt: "محشو كاجو",
    short: "تمر درجة أولى محشي كاجو كامل.",
    lead: "نفس التمر درجة أولى، بس محشي كاجو كامل. طعم أنعم وأدسم، وأكتر واحد بيتطلب في الهدايا.",
    notes: "محشي كاجو  ·  ١٧ قطعة  ·  درجة أولى",
    specsR: [], specsL: [],
    sizes: [{ label: "علبة ٦٠٠ جم · ١٧ قطعة", price: 159 }],
  },
  {
    id: "mix", latin: "STUFFED MIX", name: "محشو ميكس", delay: "-2.4s",
    img: P + "stuffed-mix.webp", cut: P + "stuffed-mix.webp",
    alt: "محشو ميكس", cutAlt: "محشو ميكس",
    short: "نص لوز ونص كاجو في نفس العلبة.",
    lead: "علبة فيها الاتنين: حبات محشية لوز وحبات محشية كاجو. أحلى اختيار لو مش عارف تفضّل إيه.",
    notes: "لوز + كاجو  ·  ١٧ قطعة  ·  درجة أولى",
    specsR: [], specsL: [],
    sizes: [{ label: "علبة ٦٠٠ جم · ١٧ قطعة", price: 119 }],
  },
  {
    id: "ajwa", latin: "AJWA", name: "عجوي مفروم", delay: "-4.4s",
    img: P + "ajwa-paste.webp", cut: P + "ajwa-paste.webp",
    alt: "عجوي مفروم", cutAlt: "عجوي مفروم",
    short: "عجينة تمر خالية من النوى، جاهزة للحشو.",
    lead: "تمر خالي النوى ومفروم ناعم، جاهز على طول للمعمول والكحك والحلويات، من غير أي تحضير.",
    notes: "خالي النوى  ·  مفروم ناعم  ·  ٤٠٠ جم",
    specsR: [], specsL: [],
    sizes: [{ label: "علبة ٤٠٠ جم", price: 34 }],
  },
];

export const SHIPPING = 60;
export const FREE_SHIPPING_FROM = 1000;
/** Said by the announcement bar and the first-visit popup. */
export const FREE_SHIPPING_LINE = `الشحن مجاني للطلبات فوق ${FREE_SHIPPING_FROM.toLocaleString("ar-EG", { useGrouping: false })} ج.م`;
