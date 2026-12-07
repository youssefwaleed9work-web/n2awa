import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const COOKIE = "naqawa_admin";
const sha = (s: string) => createHash("sha256").update(s).digest();
const safeEq = (a: string, b: string) => timingSafeEqual(sha(a), sha(b));

/** Both fields are always compared (no short-circuit) so timing doesn't reveal which one was wrong. */
export function credentialsOk(email: string, password: string) {
  const E = process.env.ADMIN_EMAIL, P = process.env.ADMIN_PASSWORD;
  if (!E || !P) return false;
  const e = safeEq(email.trim().toLowerCase(), E.trim().toLowerCase());
  const p = safeEq(password, P);
  return e && p;
}

export const sessionToken = () =>
  createHash("sha256").update(`naqawa-admin:${process.env.ADMIN_EMAIL ?? ""}:${process.env.ADMIN_PASSWORD ?? ""}`).digest("hex");

export async function isAdmin() {
  if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD) return false;
  const v = (await cookies()).get(COOKIE)?.value;
  if (!v) return false;
  return safeEq(v, sessionToken());
}

// 5 failed attempts per minute per IP (in-memory: per server instance, best effort on serverless)
const fails = new Map<string, number[]>();
const WINDOW = 60_000, MAX = 5;
export function rateLimited(ip: string) {
  const now = Date.now();
  const recent = (fails.get(ip) ?? []).filter((t) => now - t < WINDOW);
  fails.set(ip, recent);
  return recent.length >= MAX;
}
export function recordFail(ip: string) {
  const arr = fails.get(ip) ?? [];
  arr.push(Date.now());
  fails.set(ip, arr);
  if (fails.size > 5000) for (const [k, v] of fails) if (!v.some((t) => Date.now() - t < WINDOW)) fails.delete(k);
}
