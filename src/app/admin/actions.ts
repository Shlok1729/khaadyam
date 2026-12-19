"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { FOOD_FAMILIES } from "@/data/catalog";
import { createResetPath } from "@/lib/account";
import { adminConfigured, endSession, passwordMatches, requireAdmin, startSession } from "@/lib/admin";
import { allow, clientIp, query } from "@/lib/db";
import { getOrder, getSubscriptionRecord, markRefundedBy, Order, ORDER_STATUSES, setSubscriptionStatus } from "@/lib/orders";
import { notifyStatus } from "@/lib/notify";
import { slugify } from "@/lib/products";
import { changeSubscription, getPayment, refundPayment } from "@/lib/razorpay";
import { SITE } from "@/lib/site";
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

export async function updateOrder(form: FormData): Promise<{ error?: string; ok?: string }> {
  await requireAdmin();
  const status = text(form.get("status"), 20);
  if (!(ORDER_STATUSES as readonly string[]).includes(status)) throw new Error("Unknown order status");
  const trackingUrl = text(form.get("tracking_url"), 500);
  if (trackingUrl && !/^https:\/\/[^\s"<>]+$/.test(trackingUrl)) return { error: "The tracking link must start with https://" };
  const [order] = await query<Order & { previous: string }>(
    `WITH old AS (SELECT id, status FROM orders WHERE id = $1 FOR UPDATE)
     UPDATE orders o SET status = $2, tracking = $3, tracking_url = $4,
       history = CASE WHEN old.status = $2 THEN o.history ELSE o.history || jsonb_build_object($2::text, now()) END
     FROM old WHERE o.id = old.id RETURNING o.*, old.status AS previous`,
    [text(form.get("id"), 64), status, text(form.get("tracking"), 200), trackingUrl]
  );
  if (!order) return { error: "This order no longer exists." };
  if (order.previous !== order.status) notifyStatus(order);
  revalidatePath("/admin");
  return { ok: "Saved." };
}

/** WhatsApp and cash orders are paid outside the site, so they are marked by hand. */
export async function markPaid(form: FormData): Promise<{ error?: string; ok?: string }> {
  await requireAdmin();
  const marked = await query("UPDATE orders SET payment_status = 'paid', paid_at = now() WHERE id = $1 AND channel IN ('whatsapp', 'cod') AND payment_status = 'pending' RETURNING id", [text(form.get("id"), 64)]);
  revalidatePath("/admin");
  return marked.length ? { ok: "Marked as paid." } : { error: "This order is already paid, or no longer waiting for payment." };
}

/** Sends the money back through Razorpay. Cash and WhatsApp payments are returned by hand and only recorded here. */
export async function refundOrder(form: FormData): Promise<{ error?: string; ok?: string }> {
  await requireAdmin();
  const order = await getOrder(text(form.get("id"), 64));
  if (!order || order.payment_status !== "paid") return { error: "There is no payment to refund." };
  if (order.razorpay_payment_id) {
    try {
      // It may already have been refunded in the Razorpay dashboard.
      if ((await getPayment(order.razorpay_payment_id)).status !== "refunded") await refundPayment(order.razorpay_payment_id);
    } catch (error) {
      console.error(`Refund failed for order ${order.number}`, error);
      return { error: "Razorpay did not accept the refund. Check this payment in the Razorpay dashboard." };
    }
  }
  await markRefundedBy("id", order.id);
  revalidatePath("/admin");
  return { ok: "Refunded." };
}

/** For customers who contact the shop because they forgot their password. */
export async function makeResetLink(form: FormData): Promise<{ error?: string; ok?: string }> {
  await requireAdmin();
  const [user] = await query<{ id: string }>("SELECT id FROM users WHERE id = $1", [text(form.get("id"), 64)]);
  if (!user) return { error: "This account no longer exists." };
  return { ok: `${SITE.url}${await createResetPath(user.id)}` };
}

export async function updateSubscription(form: FormData): Promise<{ error?: string; ok?: string }> {
  await requireAdmin();
  const action = text(form.get("action"), 10);
  if (action !== "pause" && action !== "resume" && action !== "cancel") throw new Error("Unknown action");
  const sub = await getSubscriptionRecord(text(form.get("id"), 64));
  if (!sub) return { error: "This monthly box no longer exists." };
  try {
    const updated = await changeSubscription(sub.razorpay_subscription_id, action);
    await setSubscriptionStatus(sub.razorpay_subscription_id, updated.status);
  } catch (error) {
    console.error(`Could not ${action} subscription ${sub.number}`, error);
    return { error: "Razorpay did not accept this. Check the subscription in the Razorpay dashboard." };
  }
  revalidatePath("/admin");
  return { ok: { pause: "Paused.", resume: "Resumed.", cancel: "Cancelled." }[action] };
}

export async function setStock(form: FormData): Promise<{ error?: string; ok?: string }> {
  await requireAdmin();
  const soldOut = form.get("soldOut") === "true";
  await query("UPDATE products SET sold_out = $2, updated_at = now() WHERE id = $1", [text(form.get("id"), 100), soldOut]);
  revalidatePath("/", "layout");
  return { ok: soldOut ? "Marked sold out." : "Back in stock." };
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

export async function reviewMemory(form: FormData): Promise<{ error?: string; ok?: string }> {
  await requireAdmin();
  const id = text(form.get("id"), 64);
  const decision = form.get("decision");
  if (decision === "approve") await query("UPDATE memories SET approved = true WHERE id = $1", [id]);
  else if (decision === "delete") await query("DELETE FROM memories WHERE id = $1", [id]);
  else throw new Error("Unknown decision");
  revalidatePath("/admin");
  revalidatePath("/memory-wall");
  return { ok: decision === "approve" ? "It is on the wall." : "Deleted." };
}
