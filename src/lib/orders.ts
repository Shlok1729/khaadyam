import "server-only";
import { randomBytes, randomUUID } from "node:crypto";
import { query } from "@/lib/db";
import { notifyOrderPaid, notifyUnpaidOrder } from "@/lib/notify";
import { quoteOrder, quoteSubscription, ResolvedLine, Tenure } from "@/lib/pricing";
import * as razorpay from "@/lib/razorpay";
import { Customer } from "@/lib/validation";

/** What was bought, frozen at the price paid. */
export interface OrderItem {
  productId: string;
  variantId: string;
  title: string;
  weight: string;
  price: number;
  quantity: number;
}

export interface Order extends Record<string, unknown> {
  id: string;
  number: string;
  user_id: string | null;
  subscription_id: string | null;
  channel: "razorpay" | "whatsapp" | "cod" | "subscription";
  customer: Customer;
  items: OrderItem[];
  note: string;
  subtotal: number;
  discount: number;
  delivery: number;
  total: number;
  payment_status: "pending" | "paid" | "failed" | "refunded";
  status: OrderStatus;
  tracking: string;
  tracking_url: string;
  /** When each status was reached, as ISO dates. */
  history: Partial<Record<OrderStatus | "refunded", string>>;
  razorpay_order_id: string | null;
  razorpay_payment_id: string | null;
  created_at: Date;
  paid_at: Date | null;
}

export interface Subscription extends Record<string, unknown> {
  id: string;
  number: string;
  user_id: string | null;
  plan_name: string;
  customer: Customer;
  items: OrderItem[];
  tenure: Tenure;
  subtotal: number;
  discount: number;
  delivery: number;
  monthly_total: number;
  status: string;
  razorpay_subscription_id: string;
  created_at: Date;
}

export const ORDER_STATUSES = ["new", "packed", "shipped", "delivered", "cancelled"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

/** One or two words for lists. */
export function orderLabel(order: Order): string {
  if (order.payment_status === "refunded") return "refunded";
  if (order.status === "cancelled") return order.payment_status === "paid" ? "cancelled, refund due" : "cancelled";
  if (order.status === "new") {
    if (order.payment_status === "paid") return "confirmed";
    return order.channel === "cod" ? "pay on delivery" : "payment not received";
  }
  return { packed: "packed", shipped: "on its way", delivered: "delivered" }[order.status];
}

/** Links to orders and boxes get shared, so only the owner sees the whole address and number. */
export const addressFor = ({ name, phone, line1, line2, city, state, pincode }: Customer, whole: boolean) =>
  whole
    ? { whole, name, phone, lines: [[line1, line2].filter(Boolean).join(", "), `${city}, ${state} ${pincode}`] }
    : { whole, name, phone: phone.slice(-4), lines: [`${city} ${pincode}`] };

const newNumber = (prefix: string) => `${prefix}-${randomBytes(4).toString("hex").toUpperCase()}`;

const freeze = (lines: ResolvedLine[]): OrderItem[] =>
  lines.map(({ product, variant, quantity }) => ({
    productId: product.id,
    variantId: variant.id,
    title: product.title,
    weight: variant.weight,
    price: variant.price,
    quantity,
  }));

/** Cash on delivery needs no outside service, so it only has an on/off switch. */
export const codEnabled = () => process.env.CASH_ON_DELIVERY === "on";

export async function getOrder(id: string) {
  return (await query<Order>("SELECT * FROM orders WHERE id = $1", [id]))[0];
}

export async function getSubscriptionRecord(id: string) {
  return (await query<Subscription>("SELECT * FROM subscriptions WHERE id = $1", [id]))[0];
}

export async function createOrder(lines: ResolvedLine[], customer: Customer, note: string, channel: "razorpay" | "whatsapp" | "cod", userId: string | null) {
  const quote = quoteOrder(lines);
  const number = newNumber("KDY");
  const razorpayOrder = channel === "razorpay" ? await razorpay.createOrder(quote.total, number) : null;
  const [order] = await query<Order>(
    `INSERT INTO orders (id, number, channel, customer, items, note, subtotal, discount, delivery, total, razorpay_order_id, user_id)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12) RETURNING *`,
    [randomUUID(), number, channel, JSON.stringify(customer), JSON.stringify(freeze(lines)), note,
      quote.subtotal, quote.discount, quote.delivery, quote.total, razorpayOrder?.id ?? null, userId]
  );
  if (channel !== "razorpay") notifyUnpaidOrder(order);
  return order;
}

export async function createSubscription(lines: ResolvedLine[], tenure: Tenure, customer: Customer, planName: string, userId: string | null) {
  const quote = quoteSubscription(lines, tenure);
  const number = newNumber("KDS");
  const remote = await razorpay.createSubscription(quote.total, tenure, `Khaadyam: ${planName}`, number);
  const [subscription] = await query<Subscription>(
    `INSERT INTO subscriptions (id, number, plan_name, customer, items, tenure, subtotal, discount, delivery, monthly_total, razorpay_subscription_id, user_id)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12) RETURNING *`,
    [randomUUID(), number, planName, JSON.stringify(customer), JSON.stringify(freeze(lines)), tenure,
      quote.subtotal, quote.discount, quote.delivery, quote.total, remote.id, userId]
  );
  return subscription;
}

/** Captures the payment if needed. Returns it only once the money is really ours. */
async function settle(payment: razorpay.RazorpayPayment) {
  const settled = payment.status === "authorized" ? await razorpay.capturePayment(payment) : payment;
  return settled.status === "captured" ? settled : null;
}

/**
 * Marks a one-time order paid. Safe to call repeatedly: the checkout, the
 * webhook and the order page may all report the same payment.
 */
export async function recordOrderPayment(payment: razorpay.RazorpayPayment): Promise<boolean> {
  if (!payment.order_id) return false;
  const [order] = await query<Order>("SELECT * FROM orders WHERE razorpay_order_id = $1", [payment.order_id]);
  if (!order) return false;
  if (order.payment_status === "paid" || order.payment_status === "refunded") return true;
  if (payment.currency !== "INR" || payment.amount !== order.total * 100) {
    throw new Error(`Payment ${payment.id} does not match the amount of order ${order.number}`);
  }
  const settled = await settle(payment);
  if (!settled) return false;
  const [paid] = await query<Order>(
    `UPDATE orders SET payment_status = 'paid', razorpay_payment_id = $2, paid_at = now()
     WHERE id = $1 AND payment_status IN ('pending', 'failed') RETURNING *`,
    [order.id, settled.id]
  );
  if (paid) notifyOrderPaid(paid);
  return true;
}

export async function recordPaymentFailure(razorpayOrderId: string) {
  await query("UPDATE orders SET payment_status = 'failed' WHERE razorpay_order_id = $1 AND payment_status = 'pending'", [razorpayOrderId]);
}

export const markRefundedBy = (column: "id" | "razorpay_payment_id", value: string) =>
  query(`UPDATE orders SET payment_status = 'refunded', history = history || jsonb_build_object('refunded', now()) WHERE ${column} = $1 AND payment_status = 'paid'`, [value]);

/** Every successful monthly charge becomes one paid order to pack. */
export async function recordSubscriptionCharge(razorpaySubscriptionId: string, payment: razorpay.RazorpayPayment): Promise<boolean> {
  const [sub] = await query<Subscription>("SELECT * FROM subscriptions WHERE razorpay_subscription_id = $1", [razorpaySubscriptionId]);
  if (!sub) return false;
  if (payment.currency !== "INR" || payment.amount !== sub.monthly_total * 100) {
    throw new Error(`Payment ${payment.id} does not match the amount of subscription ${sub.number}`);
  }
  const settled = await settle(payment);
  if (!settled) return false;
  const [order] = await query<Order>(
    `INSERT INTO orders (id, number, subscription_id, channel, customer, items, note, subtotal, discount, delivery, total, payment_status, razorpay_payment_id, user_id, paid_at)
     VALUES ($1, $2, $3, 'subscription', $4, $5, $6, $7, $8, $9, $10, 'paid', $11, $12, now())
     ON CONFLICT (razorpay_payment_id) DO NOTHING RETURNING *`,
    [randomUUID(), newNumber("KDY"), sub.id, JSON.stringify(sub.customer), JSON.stringify(sub.items),
      `Monthly box ${sub.number}`, sub.subtotal, sub.discount, sub.delivery, sub.monthly_total, settled.id, sub.user_id]
  );
  if (order) notifyOrderPaid(order);
  return true;
}

export async function setSubscriptionStatus(razorpaySubscriptionId: string, status: string) {
  // Webhooks can arrive out of order, so a finished subscription stays finished.
  await query(
    `UPDATE subscriptions SET status = $2 WHERE razorpay_subscription_id = $1 AND status NOT IN ('cancelled', 'completed', 'expired')`,
    [razorpaySubscriptionId, status]
  );
}

/** Asks Razorpay directly, in case the customer closed the page or a webhook was missed. */
export async function refreshOrder(order: Order): Promise<Order> {
  const open = order.payment_status === "pending" || order.payment_status === "failed";
  if (!open || !order.razorpay_order_id || !razorpay.paymentsEnabled()) return order;
  try {
    const payments = await razorpay.getOrderPayments(order.razorpay_order_id);
    const good = payments.find((p) => p.status === "captured" || p.status === "authorized");
    if (good && (await recordOrderPayment(good))) return (await getOrder(order.id)) ?? order;
  } catch (error) {
    console.error(`Could not refresh order ${order.number}`, error);
  }
  return order;
}

export async function refreshSubscription(sub: Subscription): Promise<Subscription> {
  if (["cancelled", "completed", "expired"].includes(sub.status) || !razorpay.paymentsEnabled()) return sub;
  try {
    const remote = await razorpay.getSubscription(sub.razorpay_subscription_id);
    if (remote.status !== sub.status) await setSubscriptionStatus(remote.id, remote.status);
    return { ...sub, status: remote.status };
  } catch (error) {
    console.error(`Could not refresh subscription ${sub.number}`, error);
    return sub;
  }
}
