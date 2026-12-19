"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import type { Result } from "@/app/account/actions";
import { getUser } from "@/lib/account";
import { allow, clientIp, query } from "@/lib/db";
import { notifyCancelled } from "@/lib/notify";
import { getOrder, Order } from "@/lib/orders";
import { InputError, normalisePhone, text } from "@/lib/validation";

/** Order links get shared, so changing an order needs its owner's login or its phone number. */
async function authorise(form: FormData): Promise<Order> {
  if (!(await allow(`manage:${clientIp(await headers())}`, 15, 900))) throw new InputError("Too many attempts. Please try again in 15 minutes.");
  const order = await getOrder(text(form.get("id"), 64));
  if (!order) throw new InputError("This order could not be found.");
  const user = await getUser();
  if (user && order.user_id === user.id) return order;
  if (normalisePhone(form.get("phone")) !== order.customer.phone) throw new InputError("That is not the mobile number on this order.");
  return order;
}

export async function cancelOrder(form: FormData): Promise<Result> {
  try {
    const order = await authorise(form);
    const [cancelled] = await query<Order>(
      `UPDATE orders SET status = 'cancelled', history = history || jsonb_build_object('cancelled', now())
       WHERE id = $1 AND status = 'new' AND channel <> 'subscription' RETURNING *`,
      [order.id]
    );
    if (!cancelled) return { error: "This order is already being packed. Please contact us." };
    notifyCancelled(cancelled);
    revalidatePath(`/order/${order.id}`);
    return { ok: "Your order is cancelled." };
  } catch (error) {
    if (error instanceof InputError) return { error: error.message };
    throw error;
  }
}

/** Adds an order placed as a guest to the signed-in customer's account. */
export async function claimOrder(form: FormData): Promise<Result> {
  try {
    const user = await getUser();
    if (!user) return { error: "Log in first." };
    const order = await authorise(form);
    const [claimed] = await query("UPDATE orders SET user_id = $2 WHERE id = $1 AND user_id IS NULL RETURNING id", [order.id, user.id]);
    if (!claimed) return { error: "This order already belongs to an account." };
    revalidatePath(`/order/${order.id}`);
    return { ok: "Saved to your account." };
  } catch (error) {
    if (error instanceof InputError) return { error: error.message };
    throw error;
  }
}
