import { isAdmin } from "@/lib/adminAuth";
import { adminDb } from "@/lib/firebaseAdmin";
import { listProductImages } from "@/lib/productImages";
import type { ProductDoc } from "@/lib/products";
import LoginForm from "../LoginForm";
import AdminNav from "../AdminNav";
import { adminEmail, navCounts } from "@/lib/adminData";
import ProductEditor from "./ProductEditor";
import { createProduct, refreshSite } from "../actions";

export const dynamic = "force-dynamic";

export default async function AdminProducts() {
  if (!(await isAdmin())) return <LoginForm />;
  let products: ProductDoc[] = [], error = "";
  try {
    const snap = await adminDb().collection("products").get();
    products = snap.docs.map((d) => d.data() as ProductDoc).sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  } catch (e) { error = "Could not read Firestore. " + (e instanceof Error ? e.message : ""); }
  const [images, counts] = await Promise.all([listProductImages(), navCounts()]);
  const box = { background: "#fff", padding: 16, marginBottom: 14, border: "1px solid #ddd" } as const;

  return (
    <div className="adApp">
      <AdminNav active="products" email={adminEmail()} counts={{ ...counts, products: products.length }} />
      <main className="adMain">
      <header className="adPageHead"><h1>المنتجات</h1></header>
      <div style={{ maxWidth: 1000 }}>
      {error && <p style={{ background: "#fbeaea", padding: 12, color: "#8a2e1f" }}>{error}</p>}
      <div style={{ ...box, display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap" }}>
        <form action={refreshSite}><button style={{ padding: "10px 18px", cursor: "pointer", background: "#1F3B2D", color: "#fff", border: 0, fontSize: 15 }}>تحديث الموقع دلوقتي</button></form>
        <span style={{ fontSize: 13, color: "#555" }}>Saving updates Firestore only. The public site picks changes up within ~5 minutes — this button refreshes it immediately.</span>
      </div>
      {products.length === 0 && !error && <p style={box}>The <code>products</code> collection is empty. Run <code>node --env-file=.env.local scripts/seed-products.mjs</code>.</p>}
      {products.map((p, i) => <ProductEditor key={p.id} product={p} images={images} first={i === 0} last={i === products.length - 1} />)}
      <form action={createProduct} style={{ ...box, display: "flex", gap: 8, flexWrap: "wrap", alignItems: "end" }}>
        <b style={{ width: "100%" }}>New product <span style={{ fontWeight: 400, color: "#666", fontSize: 13 }}>(created hidden — edit, add sizes, then tick “available”)</span></b>
        <label>id (latin, a-z 0-9 -)<br /><input name="id" required pattern="[a-z0-9\-]+" style={{ padding: 6 }} /></label>
        <label>الاسم العربي<br /><input name="nameAr" required style={{ padding: 6 }} /></label>
        <label>Latin name<br /><input name="nameLatin" required dir="ltr" style={{ padding: 6 }} /></label>
        <button style={{ padding: "8px 14px", cursor: "pointer" }}>Add</button>
      </form>
      </div>
      </main>
    </div>
  );
}
