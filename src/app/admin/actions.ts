"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { FOOD_FAMILIES } from "@/data/catalog";
import { adminConfigured, endSession, passwordMatches, requireAdmin, startSession } from "@/lib/admin";
import { allow, clientIp, query } from "@/lib/db";
import { getSubscriptionRecord, ORDER_STATUSES, setSubscriptionStatus } from "@/lib/orders";
import { slugify } from "@/lib/products";
import { changeSubscription } from "@/lib/razorpay";
import { text } from "@/lib/validation";

export async function login(_previous: string, form: FormData): Promise<string> {
  if (!adminConfigured()) return "Set ADMIN_PASSWORD (at least 12 characters) on the server first.";
  if (!(await allow(`login:${clientIp(await headers())}`, 10, 900))) return "Too many attempts. Try again in 15 minutes.";
  if (!passwordMatches(String(form.get("password") ?? ""))) return "That password is not right.";
  await startSession();
  redirect("/admin");
}

export async function logout() {
  await endSession();
  redirect("/admin/login");
}

export async function updateOrder(form: FormData) {
  await requireAdmin();
  const status = text(form.get("status"), 20);
  if (!(ORDER_STATUSES as readonly string[]).includes(status)) throw new Error("Unknown order status");
  await query("UPDATE orders SET status = $2, tracking = $3 WHERE id = $1", [text(form.get("id"), 64), status, text(form.get("tracking"), 200)]);
  revalidatePath("/admin");
}

/** WhatsApp orders are paid outside the site, so they are marked by hand. */
export async function markPaid(form: FormData) {
  await requireAdmin();
  await query("UPDATE orders SET payment_status = 'paid', paid_at = now() WHERE id = $1 AND channel = 'whatsapp' AND payment_status = 'pending'", [text(form.get("id"), 64)]);
  revalidatePath("/admin");
}

/** Records a refund already made in Razorpay or by hand. It does not move money. */
export async function markRefunded(form: FormData) {
  await requireAdmin();
  await query("UPDATE orders SET payment_status = 'refunded' WHERE id = $1 AND payment_status = 'paid'", [text(form.get("id"), 64)]);
  revalidatePath("/admin");
}

export async function updateSubscription(form: FormData) {
  await requireAdmin();
  const action = text(form.get("action"), 10);
  if (action !== "pause" && action !== "resume" && action !== "cancel") throw new Error("Unknown action");
  const sub = await getSubscriptionRecord(text(form.get("id"), 64));
  if (!sub) throw new Error("Subscription not found");
  const updated = await changeSubscription(sub.razorpay_subscription_id, action);
  await setSubscriptionStatus(sub.razorpay_subscription_id, updated.status);
  revalidatePath("/admin");
}

export async function setStock(form: FormData) {
  await requireAdmin();
  await query("UPDATE products SET sold_out = $2, updated_at = now() WHERE id = $1", [text(form.get("id"), 100), form.get("soldOut") === "true"]);
  revalidatePath("/", "layout");
}

/** Adds a product, or saves changes to one when the form has an id. */
export async function saveProduct(_previous: string, form: FormData): Promise<string> {
  await requireAdmin();
  const value = (name: string, max: number) => text(form.get(name), max);
  const name = value("name", 100);
  const price = Number(value("price", 10));
  const weight = value("weight", 20);
  const family = value("family", 50);
  const tagline = value("tagline", 150);
  if (!name || !weight || !tagline) return "Name, pack size and short line are needed.";
  if (!Number.isInteger(price) || price < 1 || price > 100000) return "Enter the price in whole rupees.";
  if (!FOOD_FAMILIES.some((f) => f.id === family)) return "Choose a family.";

  const fields: Record<string, string | number | boolean> = {
    name, price, weight, family, tagline,
    name_kn: value("name_kn", 100),
    description: value("description", 1000),
    amma_note: value("amma_note", 500),
    amma_note_kn: value("amma_note_kn", 500),
    goes_with: value("goes_with", 300),
    ingredients: value("ingredients", 1000),
    nutrition: value("nutrition", 1000),
    shelf_life: value("shelf_life", 100),
    sold_out: form.get("sold_out") === "on",
  };
  const columns = Object.keys(fields);
  const values = Object.values(fields);
  const id = value("id", 100);
  if (id) {
    await query(`UPDATE products SET ${columns.map((c, i) => `${c} = $${i + 2}`).join(", ")}, updated_at = now() WHERE id = $1`, [id, ...values]);
  } else {
    // The id is the product's permanent web address, so it never changes later.
    const newId = slugify(name);
    if (!newId) return "The name needs some English letters, because it becomes the web address.";
    const added = await query(
      `INSERT INTO products (id, ${columns.join(", ")}) VALUES ($1, ${columns.map((_, i) => `$${i + 2}`).join(", ")}) ON CONFLICT (id) DO NOTHING RETURNING id`,
      [newId, ...values]
    );
    if (!added.length) return "There is already a product with this name.";
    revalidatePath("/", "layout");
    redirect(`/admin/product/${newId}`); // the photo is added there
  }
  revalidatePath("/", "layout");
  redirect("/admin?tab=products");
}

/** Saves the JPEG made by PhotoUpload, replacing any earlier photo. Returns a problem, or "". */
export async function savePhoto(form: FormData): Promise<string> {
  await requireAdmin();
  const photo = form.get("photo");
  if (!(photo instanceof File) || photo.size > 900_000) return "This photo is too large.";
  const data = Buffer.from(await photo.arrayBuffer());
  if (data.subarray(0, 3).toString("hex") !== "ffd8ff") return "This is not a JPG photo.";
  const photoId = randomUUID();
  const saved = await query(
    `WITH product AS (
       UPDATE products SET image_url = '/photos/' || $1::text, updated_at = now() WHERE id = $2 RETURNING id
     )
     INSERT INTO product_photos (id, product_id, data) SELECT $1::text, id, $3 FROM product
     ON CONFLICT (product_id) DO UPDATE SET id = excluded.id, data = excluded.data
     RETURNING id`,
    [photoId, text(form.get("id"), 100), data]
  );
  if (!saved.length) return "This product no longer exists.";
  revalidatePath("/", "layout");
  return "";
}

export async function removePhoto(id: string) {
  await requireAdmin();
  await query("WITH gone AS (DELETE FROM product_photos WHERE product_id = $1) UPDATE products SET image_url = '', updated_at = now() WHERE id = $1", [text(id, 100)]);
  revalidatePath("/", "layout");
}

export async function reviewMemory(form: FormData) {
  await requireAdmin();
  const id = text(form.get("id"), 64);
  if (form.get("decision") === "approve") await query("UPDATE memories SET approved = true WHERE id = $1", [id]);
  else if (form.get("decision") === "delete") await query("DELETE FROM memories WHERE id = $1", [id]);
  revalidatePath("/admin");
}
