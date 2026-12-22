// One-off: adds the first six customer reviews to the Firestore `reviews` collection, word for word as the customers wrote them.
// Run:  node --env-file=.env.local scripts/seed-reviews.mjs
// Ids are fixed and existing documents are skipped, so re-running never duplicates or overwrites an edit made in /admin.
import { cert, initializeApp } from "firebase-admin/app";
import { FieldValue, getFirestore } from "firebase-admin/firestore";

const REVIEWS = [
  ["منى حسن", "حلو جداً ما شاء الله، الطعم عجبني والبلح طري ومش ناشف. تسلموا."],
  ["أحمد سامي", "تمام جداً، نفس الجودة اللي كنت بدور عليها، وإن شاء الله مش آخر طلب."],
  ["محمود طارق", "عجبني بصراحة، خصوصاً إن الحبات كلها تقريباً نفس المستوى ومفيش فرق كبير بينها."],
  ["نادية علي", "البلح طعمه جميل جداً، وجربنا أكتر من نوع وكل نوع كان ليه طعمه المميز."],
  ["عمر خالد", "ما شاء الله حلو، أنا جربت منه قبل كده من أماكن تانية وده عجبني أكتر."],
  ["سلمى مصطفى", "استلمت الطلب وكل حاجة كانت كويسة، والبلح طعمه فعلاً حلو. شكراً ليكم."],
];

initializeApp({
  credential: cert({
    projectId: process.env.FIREBASE_ADMIN_PROJECT_ID,
    clientEmail: process.env.FIREBASE_ADMIN_CLIENT_EMAIL,
    privateKey: (process.env.FIREBASE_ADMIN_PRIVATE_KEY ?? "").replace(/\\n/g, "\n"),
  }),
});
const col = getFirestore().collection("reviews");
for (const [i, [name, text]] of REVIEWS.entries()) {
  const ref = col.doc(`seed-${i + 1}`);
  if ((await ref.get()).exists) { console.log("skip  ", ref.id); continue; }
  await ref.set({ name, text, order: i + 1, published: true, createdAt: FieldValue.serverTimestamp() });
  console.log("wrote ", ref.id);
}
