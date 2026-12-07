import Link from "next/link";
import Image from "next/image";
import { st, money } from "@/lib/st";
import { cardImage, detailImage } from "@/lib/cardImage";
import type { Product } from "@/lib/products";

// Server components on purpose: no hooks, no client state, so nothing here can ever re-render from a parent.

const Arr = () => (
  <svg className="ar" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M19 12H5"></path><path d="M11 6l-6 6 6 6"></path></svg>
);

const href = (p: Product) => `/products/${p.id}`;

/** Masked product photo: a pre-baked alpha WebP through next/image (no CSS mask), explicit size, lazy + async decode. */
function CardPhoto({ p, sizes, alt }: { p: Product; sizes: string; alt: string }) {
  const c = cardImage(p.img);
  return (
    <div className="bob" style={{ animationDelay: p.delay }}>
      <Image className={c.mask ? "mask" : undefined} src={c.src} alt={alt} width={1000} height={1000} sizes={sizes} quality={78} loading="lazy" decoding="async" draggable={false} style={st("width: 100%; height: auto; aspect-ratio: 1 / 1; object-fit: cover; display: block")} />
    </div>
  );
}

/** «٥ أحجام» with Arabic number agreement (2 → حجمين, 3–10 → أحجام, otherwise حجم). */
function sizesCount(n: number) {
  if (n === 2) return "حجمين";
  return n.toLocaleString("ar-EG") + (n >= 3 && n <= 10 ? " أحجام" : " حجم");
}

/** One line instead of the size table: the only size and its price, or «N أحجام · من X ج.م». The full table is on the detail page. */
function PriceLine({ p }: { p: Product }) {
  const s = p.sizes;
  if (!s.length) return <div className="pPrice" />;
  if (s.length === 1) return <div className="pPrice"><span>{s[0].label}</span><b>{money(s[0].price)}</b></div>;
  return <div className="pPrice"><span>{sizesCount(s.length)}</span><b>من {money(Math.min(...s.map((x) => x.price)))}</b></div>;
}

/** Cell on /products — hairline-divided (no card border). Every cell holds the same parts in the same order, and the price line is
 *  pushed to the bottom, so all cells are the same height and the buttons line up across a row. */
function Tile({ p }: { p: Product }) {
  return (
    <article className="pCell">
      <div className="pCellIn tileIn">
        <Link href={href(p)} scroll={false} className="imgbtn pImg" data-cut={detailImage(p.img)} aria-label={"استكشف " + p.name}>
          <CardPhoto p={p} alt={p.alt} sizes="(max-width: 700px) 80vw, (max-width: 1100px) 40vw, 300px" />
        </Link>
        <span className="pLatin">{p.latin}</span>
        <h3 className="pName">{p.name}</h3>
        <p className="pDesc">{p.short}</p>
        <PriceLine p={p} />
        <Link href={href(p)} scroll={false} className="btn btn-ghost" data-cut={detailImage(p.img)}>استكشف المنتج<Arr /></Link>
      </div>
    </article>
  );
}

export function ProductsGrid({ products }: { products: Product[] }) {
  return (
    <div className="pGridWrap" data-pauseoff="">
      <div className="pGrid">{products.map((p) => <Tile key={p.id} p={p} />)}</div>
    </div>
  );
}
