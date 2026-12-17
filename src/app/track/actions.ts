"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { allow, clientIp, query } from "@/lib/db";
import { InputError, normalisePhone, text } from "@/lib/validation";

export async function findOrder(_previous: string, form: FormData): Promise<string> {
  let phone: string;
  try {
    phone = normalisePhone(form.get("phone"));
  } catch (error) {
    if (error instanceof InputError) return error.message;
    throw error;
  }
  if (!(await allow(`track:${clientIp(await headers())}`, 15, 900))) return "Too many attempts. Please try again in 15 minutes.";
  const number = text(form.get("number"), 20).toUpperCase();
  const table = number.startsWith("KDS-") ? "subscriptions" : "orders";
  const [found] = await query<{ id: string }>(`SELECT id FROM ${table} WHERE number = $1 AND customer->>'phone' = $2`, [number, phone]);
  if (!found) return "We could not find an order with that number and phone.";
  redirect(`/${table === "orders" ? "order" : "subscription"}/${found.id}`);
}
