"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import type { Result } from "@/app/account/actions";
import { allow, clientIp, query } from "@/lib/db";
import { InputError, normalisePhone, text } from "@/lib/validation";

export async function findOrder(form: FormData): Promise<Result> {
  let phone: string;
  try {
    phone = normalisePhone(form.get("phone"));
  } catch (error) {
    if (error instanceof InputError) return { error: error.message };
    throw error;
  }
  if (!(await allow(`track:${clientIp(await headers())}`, 15, 900))) return { error: "Too many attempts. Please try again in 15 minutes." };
  // People leave out the letters or add spaces when they copy a number by hand.
  const typed = text(form.get("number"), 30).toUpperCase().replace(/\s/g, "");
  const number = /^[0-9A-F]{8}$/.test(typed) ? `KDY-${typed}` : typed;
  const table = number.startsWith("KDS-") ? "subscriptions" : "orders";
  const [found] = await query<{ id: string }>(`SELECT id FROM ${table} WHERE number = $1 AND customer->>'phone' = $2`, [number, phone]);
  if (!found) return { error: "We could not find an order with that number and phone." };
  redirect(`/${table === "orders" ? "order" : "subscription"}/${found.id}`);
}
