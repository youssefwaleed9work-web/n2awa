import type { CSSProperties } from "react";
import { getReviews } from "@/lib/reviews";

/** One card (340px) plus its gutter, and the widest the row gets (.rvView). One half of the track must cover the row. */
const STEP = 360, ROW = 1440;

/**
 * «آراء عملائنا» (globals.css, .rv*): customers' own words from the `reviews` collection, no ratings. Nothing published → no
 * section. CSS-only marquee: two identical halves moved by exactly half the track. RTL: the row starts at the right with the
 * first review and drifts right, so the next ones arrive from the left in reading order. When there are too few reviews to
 * fill the row, each half repeats them (the duration grows with it, so the speed stays the same).
 */
export default async function Reviews() {
  const reviews = await getReviews();
  if (!reviews.length) return null;
  const sets = Math.max(1, Math.ceil(ROW / (reviews.length * STEP)));
  const half = (dup: boolean) => (
    <ul className="rvHalf" aria-hidden={dup || undefined}>
      {Array.from({ length: sets }, (_, k) => reviews.map((r) => (
        <li key={`${k}-${r.id}`} className="rvItem" aria-hidden={k > 0 || undefined}>
          <figure className="rvCard">
            <span className="rvQ" aria-hidden="true">”</span>
            <blockquote>{r.text}</blockquote>
            <i className="rvLine" aria-hidden="true" />
            <figcaption>{r.name}</figcaption>
          </figure>
        </li>
      )))}
    </ul>
  );
  return (
    <section id="reviews" className="rv" data-pauseoff="">
      <div className="secHead sr">
        <span className="secEn">REVIEWS</span>
        <h2>آراء عملائنا</h2>
      </div>
      <div className="rvView">
        <div className="rvTrack" style={{ "--sets": sets } as CSSProperties}>{half(false)}{half(true)}</div>
      </div>
    </section>
  );
}
