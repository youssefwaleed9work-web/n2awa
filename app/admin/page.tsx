import { isAdmin } from "@/lib/adminAuth";
import { adminEmail } from "@/lib/adminData";
import Dashboard from "./Dashboard";
import LoginForm from "./LoginForm";

export const dynamic = "force-dynamic";

/** Signed in: the dashboard (it reads orders and enquiries itself, so it can show a skeleton, retry and refresh). */
export default async function Admin() {
  if (!(await isAdmin())) return <LoginForm />;
  return <Dashboard email={adminEmail()} />;
}
