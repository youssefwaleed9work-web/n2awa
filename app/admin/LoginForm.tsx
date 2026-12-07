"use client";
import { useActionState } from "react";
import { st } from "@/lib/st";
import { login } from "./actions";

const lab = "display: flex; flex-direction: column; gap: 8px; font-size: 14px; font-weight: 500; color: #3E443E";

export default function LoginForm() {
  const [state, action, pending] = useActionState(login, null as { error: string } | null);
  return (
    <div style={st("min-height: 100vh; padding: 24px; display: flex; align-items: center; justify-content: center; font-family: 'IBM Plex Sans Arabic', sans-serif")}>
      <form action={action} style={st("width: min(420px, 100%); background: #FFFFFF; box-shadow: 0 50px 100px -50px rgba(31,59,45,.45); padding: clamp(28px, 4vw, 48px); display: flex; flex-direction: column; gap: 22px; color: #1F2A24")}>
        <span style={st("font-family: Amiri, serif; font-weight: 700; font-size: 34px; color: #1F3B2D; text-align: center")}>نَقَــاوَة</span>
        <label style={st(lab)}>البريد الإلكتروني<input className="fld" name="email" type="email" dir="ltr" autoComplete="username" required style={st("text-align: right")} /></label>
        <label style={st(lab)}>كلمة المرور<input className="fld" name="password" type="password" dir="ltr" autoComplete="current-password" required style={st("text-align: right")} /></label>
        {state?.error && <div role="alert" style={st("background: #FBEDEA; color: #8A2E1F; padding: 12px 16px; font-size: 14px")}>{state.error}</div>}
        <button type="submit" className="btn btn-green" disabled={pending} style={st("width: 100%" + (pending ? "; opacity: .7" : ""))}>دخول</button>
      </form>
    </div>
  );
}
