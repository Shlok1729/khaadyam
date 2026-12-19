"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import {
  addAddress, createResetPath, endUserSession, getAddresses, hashPassword, passwordIsRight, requireUser, resetPassword, safeNext, startUserSession,
} from "@/lib/account";
import { allow, clientIp, query } from "@/lib/db";
import { emailEnabled, sendPasswordReset } from "@/lib/notify";
import { InputError, normaliseEmail, normalisePhone, parseCustomer, text } from "@/lib/validation";

export type Result = { error?: string; ok?: string };

const TOO_MANY = { error: "Too many attempts. Please try again in 15 minutes." };
const raw = (form: FormData, name: string) => String(form.get(name) ?? "");

/** Turns a validation problem into a message; anything else is a real error. */
async function guarded(work: () => Promise<Result>): Promise<Result> {
  try {
    return await work();
  } catch (error) {
    if (error instanceof InputError) return { error: error.message };
    throw error;
  }
}

const allowed = async (name: string, limit: number, key?: string) => allow(`${name}:${key ?? clientIp(await headers())}`, limit, 900);

export async function signUp(form: FormData): Promise<Result> {
  return guarded(async () => {
    if (!(await allowed("signup", 10))) return TOO_MANY;
    const name = text(form.get("name"), 100);
    if (name.length < 2) return { error: "Enter your name." };
    const email = normaliseEmail(form.get("email"));
    const phone = normalisePhone(form.get("phone"));
    const [user] = await query<{ id: string }>(
      "INSERT INTO users (id, name, email, phone, password_hash) VALUES ($1, $2, $3, $4, $5) ON CONFLICT (email) DO NOTHING RETURNING id",
      [randomUUID(), name, email, phone, await hashPassword(raw(form, "password"))]
    );
    if (!user) return { error: "There is already an account with this email. Log in instead." };
    await startUserSession(user.id);
    redirect(safeNext(form.get("next")));
  });
}

export async function logIn(form: FormData): Promise<Result> {
  return guarded(async () => {
    const email = normaliseEmail(form.get("email"));
    if (!(await allowed("userlogin", 20)) || !(await allowed("userlogin", 10, email))) return TOO_MANY;
    const [user] = await query<{ id: string; password_hash: string }>("SELECT id, password_hash FROM users WHERE email = $1", [email]);
    if (!(await passwordIsRight(raw(form, "password"), user?.password_hash))) return { error: "That email or password is not right." };
    await startUserSession(user.id);
    redirect(safeNext(form.get("next")));
  });
}

export async function logOut() {
  await endUserSession();
  redirect("/");
}

export async function forgotPassword(form: FormData): Promise<Result> {
  return guarded(async () => {
    const email = normaliseEmail(form.get("email"));
    if (!emailEnabled()) return { error: "We cannot email links yet. Contact us and we will send you one." };
    if (!(await allowed("forgot", 5)) || !(await allowed("forgot", 3, email))) return TOO_MANY;
    const [user] = await query<{ id: string }>("SELECT id FROM users WHERE email = $1", [email]);
    if (user) sendPasswordReset(email, await createResetPath(user.id));
    // The same reply either way, so this cannot be used to find out who has an account.
    return { ok: "If there is an account with this email, a link is on its way. It works for one hour." };
  });
}

export async function choosePassword(form: FormData): Promise<Result> {
  return guarded(async () => {
    if (!(await allowed("reset", 10))) return TOO_MANY;
    const userId = await resetPassword(text(form.get("token"), 100), raw(form, "password"));
    if (!userId) return { error: "This link has expired or was already used. Ask for a new one." };
    await startUserSession(userId);
    redirect("/account");
  });
}

export async function saveProfile(form: FormData): Promise<Result> {
  const user = await requireUser();
  return guarded(async () => {
    const name = text(form.get("name"), 100);
    if (name.length < 2) return { error: "Enter your name." };
    await query("UPDATE users SET name = $2, phone = $3 WHERE id = $1", [user.id, name, normalisePhone(form.get("phone"))]);
    revalidatePath("/account", "layout");
    return { ok: "Saved." };
  });
}

async function checkPassword(userId: string, password: string) {
  if (!(await allowed("password", 10, userId))) throw new InputError(TOO_MANY.error);
  const [user] = await query<{ password_hash: string }>("SELECT password_hash FROM users WHERE id = $1", [userId]);
  if (!(await passwordIsRight(password, user?.password_hash))) throw new InputError("Your current password is not right.");
}

export async function changePassword(form: FormData): Promise<Result> {
  const user = await requireUser();
  return guarded(async () => {
    await checkPassword(user.id, raw(form, "current"));
    await query("UPDATE users SET password_hash = $2 WHERE id = $1", [user.id, await hashPassword(raw(form, "password"))]);
    await query("DELETE FROM sessions WHERE user_id = $1", [user.id]);
    await startUserSession(user.id);
    return { ok: "Password changed. Other devices have been signed out." };
  });
}

/** Removes the account and addresses. Orders stay, because the shop needs them for its accounts. */
export async function deleteAccount(form: FormData): Promise<Result> {
  const user = await requireUser();
  return guarded(async () => {
    await checkPassword(user.id, raw(form, "current"));
    const [running] = await query("SELECT 1 FROM subscriptions WHERE user_id = $1 AND status IN ('authenticated', 'active', 'pending', 'halted', 'paused')", [user.id]);
    if (running) return { error: "Cancel your monthly box first, so that no more payments are taken." };
    await endUserSession();
    await query("DELETE FROM users WHERE id = $1", [user.id]);
    redirect("/");
  });
}

export async function saveAddress(form: FormData): Promise<Result> {
  const user = await requireUser();
  return guarded(async () => {
    const customer = parseCustomer({ ...Object.fromEntries(form), email: "" });
    const id = text(form.get("id"), 64);
    if (id) await query("UPDATE addresses SET details = $3 WHERE id = $1 AND user_id = $2", [id, user.id, JSON.stringify(customer)]);
    else await addAddress(user.id, customer);
    revalidatePath("/account/addresses");
    return { ok: "Address saved." };
  });
}

export async function deleteAddress(form: FormData): Promise<Result> {
  const user = await requireUser();
  await query("DELETE FROM addresses WHERE id = $1 AND user_id = $2", [text(form.get("id"), 64), user.id]);
  const [first] = await getAddresses(user.id);
  if (first && !first.is_default) await query("UPDATE addresses SET is_default = true WHERE id = $1", [first.id]);
  revalidatePath("/account/addresses");
  return { ok: "Address deleted." };
}

export async function makeDefaultAddress(form: FormData) {
  const user = await requireUser();
  await query(
    "UPDATE addresses SET is_default = (id = $1) WHERE user_id = $2 AND EXISTS (SELECT 1 FROM addresses WHERE id = $1 AND user_id = $2)",
    [text(form.get("id"), 64), user.id]
  );
  revalidatePath("/account/addresses");
}
