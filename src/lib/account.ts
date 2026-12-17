import "server-only";
import { createHash, randomBytes, randomUUID, scrypt, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { query } from "@/lib/db";
import { Customer, InputError } from "@/lib/validation";

export interface User extends Record<string, unknown> {
  id: string;
  name: string;
  email: string;
  phone: string;
}

export interface Address extends Record<string, unknown> {
  id: string;
  details: Customer;
  is_default: boolean;
}

const COOKIE = "khaadyam_session";
const SESSION_DAYS = 30;
export const MAX_ADDRESSES = 10;
export const MIN_PASSWORD = 8;

// Only hashes of tokens are stored, so a leaked database cannot be used to sign in.
const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

const derive = (password: string, salt: Buffer) =>
  new Promise<Buffer>((resolve, reject) =>
    scrypt(password, salt, 64, { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 }, (error, key) => (error ? reject(error) : resolve(key)))
  );

export async function hashPassword(password: string) {
  if (password.length < MIN_PASSWORD) throw new InputError(`Use at least ${MIN_PASSWORD} characters for the password.`);
  if (password.length > 200) throw new InputError("This password is too long.");
  const salt = randomBytes(16);
  return `${salt.toString("hex")}:${(await derive(password, salt)).toString("hex")}`;
}

/** Takes the same time whether or not the account exists. */
export async function passwordIsRight(password: string, stored: string | undefined) {
  const [salt, hash] = (stored ?? `${"0".repeat(32)}:${"0".repeat(128)}`).split(":");
  const attempt = await derive(password.slice(0, 200), Buffer.from(salt, "hex"));
  return timingSafeEqual(attempt, Buffer.from(hash, "hex")) && stored !== undefined;
}

export async function startUserSession(userId: string) {
  const token = randomBytes(32).toString("hex");
  await query("DELETE FROM sessions WHERE expires_at < now()");
  await query("INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ($1, $2, now() + $3 * interval '1 day')", [hashToken(token), userId, SESSION_DAYS]);
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  });
}

export async function endUserSession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await query("DELETE FROM sessions WHERE token_hash = $1", [hashToken(token)]);
  jar.delete(COOKIE);
}

/** The signed-in customer, or undefined. */
export const getUser = cache(async (): Promise<User | undefined> => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return undefined;
  const [user] = await query<User>(
    "SELECT u.id, u.name, u.email, u.phone FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = $1 AND s.expires_at > now()",
    [hashToken(token)]
  );
  return user;
});

export async function requireUser(): Promise<User> {
  return (await getUser()) ?? redirect("/account/login");
}

/** Only paths on this site, so a link cannot send people elsewhere after login. */
export const safeNext = (value: unknown) =>
  typeof value === "string" && /^\/(?![/\\])[\w\-/?=&:.%]*$/.test(value) ? value : "/account";

/** A one-time link that lasts an hour. A new link cancels earlier ones. */
export async function createResetPath(userId: string) {
  const token = randomBytes(32).toString("hex");
  await query("DELETE FROM password_resets WHERE user_id = $1 OR expires_at < now()", [userId]);
  await query("INSERT INTO password_resets (token_hash, user_id, expires_at) VALUES ($1, $2, now() + interval '1 hour')", [hashToken(token), userId]);
  return `/account/reset?token=${token}`;
}

/** Whether a reset link can still be used. Looking does not use it up. */
export async function resetLinkWorks(token: string) {
  const [reset] = await query("SELECT 1 FROM password_resets WHERE token_hash = $1 AND expires_at > now()", [hashToken(token)]);
  return Boolean(reset);
}

/** Uses up a reset link, changes the password and signs out every device. */
export async function resetPassword(token: string, password: string): Promise<string | null> {
  const hash = await hashPassword(password);
  const [reset] = await query<{ user_id: string }>("DELETE FROM password_resets WHERE token_hash = $1 AND expires_at > now() RETURNING user_id", [hashToken(token)]);
  if (!reset) return null;
  await query("UPDATE users SET password_hash = $2 WHERE id = $1", [reset.user_id, hash]);
  await query("DELETE FROM sessions WHERE user_id = $1", [reset.user_id]);
  return reset.user_id;
}

export const getAddresses = (userId: string) =>
  query<Address>("SELECT id, details, is_default FROM addresses WHERE user_id = $1 ORDER BY is_default DESC, created_at DESC", [userId]);

/** Saves an address unless it is already there. The first one becomes the default. */
export async function addAddress(userId: string, customer: Customer) {
  const details = JSON.stringify({ ...customer, email: "" });
  const existing = await getAddresses(userId);
  const [same] = await query("SELECT 1 FROM addresses WHERE user_id = $1 AND details = $2::jsonb", [userId, details]);
  if (same) return;
  if (existing.length >= MAX_ADDRESSES) throw new InputError(`You can save up to ${MAX_ADDRESSES} addresses. Delete one first.`);
  await query("INSERT INTO addresses (id, user_id, details, is_default) VALUES ($1, $2, $3, $4)", [randomUUID(), userId, details, existing.length === 0]);
}
