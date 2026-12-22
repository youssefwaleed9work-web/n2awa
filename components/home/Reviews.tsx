import { getReviews } from "@/lib/reviews";
import ReviewsCarousel from "@/components/home/ReviewsCarousel";

/** «آراء عملائنا» (globals.css, .rv*): customers' own words from the `reviews` collection, no ratings. Nothing published → no section. */
export default async function Reviews() {
  const reviews = await getReviews();
  if (!reviews.length) return null;
  return (
    <section id="reviews" className="rv">
      <div className="secHead sr">
        <span className="secEn">REVIEWS</span>
        <h2>آراء عملائنا</h2>
      </div>
      <ReviewsCarousel reviews={reviews} />
    </section>
  );
}
