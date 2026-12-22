import { isAdmin } from "@/lib/adminAuth";
import { adminDb } from "@/lib/firebaseAdmin";
import { adminEmail, navCounts, toReview, type AdminReview } from "@/lib/adminData";
import LoginForm from "../LoginForm";
import AdminNav from "../AdminNav";
import ReviewsEditor from "./ReviewsEditor";

export const dynamic = "force-dynamic";

export default async function AdminReviews() {
  if (!(await isAdmin())) return <LoginForm />;
  let reviews: AdminReview[] = [], error = "";
  try {
    reviews = (await adminDb().collection("reviews").get()).docs.map(toReview).sort((a, b) => a.order - b.order);
  } catch (e) { error = e instanceof Error ? e.message : String(e); }
  const counts = await navCounts();
  return (
    <div className="adApp">
      <AdminNav active="reviews" email={adminEmail()} counts={{ ...counts, reviews: error ? undefined : reviews.length }} />
      <main className="adMain">
        <header className="adPageHead"><h1>آراء العملاء</h1></header>
        {error ? <div className="adError" role="alert"><div><strong>ما قدرناش نقرا الآراء.</strong> <span>{error}</span></div></div> : <ReviewsEditor reviews={reviews} />}
      </main>
    </div>
  );
}
