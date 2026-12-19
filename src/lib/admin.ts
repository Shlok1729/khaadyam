import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const COOKIE = "khaadyam_admin";
const SESSION_SECONDS = 12 * 60 * 60;

const password = () => process.env.ADMIN_PASSWORD || "";
/** Short passwords are refused so the admin area is never weakly protected. */
export const adminConfigured = () => password().length >= 12;

const digest = (value: string) => createHash("sha256").update(value).digest();
const equal = (a: string, b: string) => timingSafeEqual(digest(a), digest(b));
// Signed with the password, so changing it signs everyone out.
const sign = (expires: string) => createHmac("sha256", password()).update(`admin:${expires}`).digest("hex");

export const passwordMatches = (attempt: string) => adminConfigured() && equal(attempt, password());

export async function startSession() {
  const expires = String(Date.now() + SESSION_SECONDS * 1000);
  (await cookies()).set(COOKIE, `${expires}.${sign(expires)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/admin",
    maxAge: SESSION_SECONDS,
  });
}

export async function endSession() {
  (await cookies()).delete({ name: COOKIE, path: "/admin" });
}

export async function isAdmin(): Promise<boolean> {
  const [expires, signature] = ((await cookies()).get(COOKIE)?.value ?? "").split(".");
  return Boolean(adminConfigured() && expires && signature && Number(expires) > Date.now() && equal(signature, sign(expires)));
}

export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/login");
}
