import Link from "next/link";
import Image from "next/image";
import { st, money } from "@/lib/st";
import { cardImage, detailImage } from "@/lib/cardImage";
import type { Product } from "@/lib/products";
import CardAdd from "@/components/CardAdd";

// Server components on purpose: no hooks, no client state, so nothing here can ever re-render from a parent. The one
// interactive part, «أضف للسلة» and its size picker, is the CardAdd client island.

const href = (p: Product) => `/products/${p.id}`;

/** Product cutout (transparent WebP) through next/image. The drop shadow is CSS, on the .bob wrapper that floats. */
function CardPhoto({ p, sizes, alt }: { p: Product; sizes: string; alt: string }) {
  const c = cardImage(p.img);
  return (
    <div className="bob" style={{ animationDelay: p.delay }}>
      <Image src={c} alt={alt} width={1000} height={1000} sizes={sizes} quality={78} loading="lazy" decoding="async" draggable={false} style={st("width: 100%; height: auto; aspect-ratio: 1 / 1; object-fit: cover; display: block")} />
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
 *  pushed to the bottom, so all cells are the same height and the buttons line up across a row.
 *  The card is the "see details" affordance: the image and the two names link to /products/[id]. The only button is
 *  «أضف للسلة». The image link is a duplicate of the names link, so it is kept out of the tab order and the a11y tree. */
function Tile({ p }: { p: Product }) {
  return (
    <article className="pCell">
      <div className="pCellIn tileIn">
        <Link href={href(p)} scroll={false} className="imgbtn pImg" data-cut={detailImage(p.img)} tabIndex={-1} aria-hidden="true">
          <CardPhoto p={p} alt="" sizes="(max-width: 699px) 45vw, (max-width: 1100px) 40vw, 300px" />
        </Link>
        <Link href={href(p)} scroll={false} className="pNames" data-cut={detailImage(p.img)}>
          <span className="pLatin">{p.latin}</span>
          <h3 className="pName">{p.name}</h3>
        </Link>
        <p className="pDesc">{p.short}</p>
        <PriceLine p={p} />
        <CardAdd p={p} />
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
