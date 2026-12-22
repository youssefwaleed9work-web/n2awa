"use client";
import Link from "next/link";
import type { CSSProperties } from "react";
import { useShop } from "@/components/ShopProvider";
import { ShipNudge } from "@/components/CartBits";
import { SaleBadge, Was } from "@/components/Price";
import CardAdd from "@/components/CardAdd";
import { cardImage } from "@/lib/cardImage";
import { cheapest, relatedTo } from "@/lib/products";
import { money } from "@/lib/st";

/**
 * «منتجات ذات صلة» at the end of the product page's ivory panel (globals.css, .rel*): the free-shipping line, then four other
 * products. «أضف للسلة» is the grid's own button (CardAdd), so nothing navigates and the page underneath stays as it is.
 * `replace`: opened from an overlay, another product takes the overlay's place in the history, so × still goes back to the
 * page the first one was opened from.
 */
export default function Related({ id, replace, style }: { id: string; replace: boolean; style?: CSSProperties }) {
  const { products, cartTotal } = useShop();
  const items = relatedTo(id, products);
  if (!items.length) return null;
  return (
    <div className="rel pdxIn" style={style}>
      <ShipNudge subtotal={cartTotal} always />
      <section className="relSec" aria-labelledby={"rel-" + id}>
        <h2 id={"rel-" + id} className="relH">منتجات ذات صلة</h2>
        <ul className="relRow">
          {items.map((p) => {
            const s = cheapest(p.sizes);
            return (
              <li key={p.id} className="relCard">
                <SaleBadge s={s} />
                <Link href={`/products/${p.id}`} scroll={false} replace={replace} prefetch={false} className="relImg" tabIndex={-1} aria-hidden="true">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={cardImage(p.img)} alt="" width={96} height={96} loading="lazy" decoding="async" />
                </Link>
                <div className="relTx">
                  <Link href={`/products/${p.id}`} scroll={false} replace={replace} prefetch={false} className="relNm">{p.name}</Link>
                  <span className="relPr">{p.sizes.length > 1 && "من "}<Was s={s} />{money(s.price)}</span>
                  <CardAdd p={p} className="pdxB pdxMain relAdd" />
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
