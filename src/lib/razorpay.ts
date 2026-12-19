import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

const keyId = () => process.env.RAZORPAY_KEY_ID || "";
const keySecret = () => process.env.RAZORPAY_KEY_SECRET || "";

export const paymentsEnabled = () => Boolean(keyId() && keySecret());
export const publicKey = keyId;

export interface RazorpayPayment {
  id: string;
  order_id: string | null;
  amount: number;
  currency: string;
  status: "created" | "authorized" | "captured" | "refunded" | "failed";
}

export interface RazorpaySubscription {
  id: string;
  status: string;
}

async function call<T>(method: "GET" | "POST", path: string, body?: unknown): Promise<T> {
  // Tests can point this at a fake server; production always uses Razorpay.
  const base =
    (process.env.NODE_ENV !== "production" && process.env.RAZORPAY_API_BASE) || "https://api.razorpay.com/v1";
  const response = await fetch(base + path, {
    method,
    headers: {
      Authorization: `Basic ${Buffer.from(`${keyId()}:${keySecret()}`).toString("base64")}`,
      "Content-Type": "application/json",
    },
    body: body === undefined ? undefined : JSON.stringify(body),
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) {
    throw new Error(`Razorpay ${method} ${path} failed (${response.status}): ${await response.text()}`);
  }
  return response.json() as Promise<T>;
}

export const createOrder = (amountRupees: number, receipt: string) =>
  call<{ id: string }>("POST", "/orders", { amount: amountRupees * 100, currency: "INR", receipt });

export const getPayment = (id: string) =>
  call<RazorpayPayment>("GET", `/payments/${encodeURIComponent(id)}`);

export const getOrderPayments = async (orderId: string) =>
  (await call<{ items: RazorpayPayment[] }>("GET", `/orders/${encodeURIComponent(orderId)}/payments`)).items;

export const capturePayment = (payment: RazorpayPayment) =>
  call<RazorpayPayment>("POST", `/payments/${encodeURIComponent(payment.id)}/capture`, {
    amount: payment.amount,
    currency: payment.currency,
  });

/** Sends the whole payment back to the customer. */
export const refundPayment = (id: string) => call<{ id: string }>("POST", `/payments/${encodeURIComponent(id)}/refund`, { speed: "normal" });

export async function createSubscription(monthlyRupees: number, months: number, name: string, number: string) {
  const plan = await call<{ id: string }>("POST", "/plans", {
    period: "monthly",
    interval: 1,
    item: { name, amount: monthlyRupees * 100, currency: "INR" },
  });
  return call<RazorpaySubscription>("POST", "/subscriptions", {
    plan_id: plan.id,
    total_count: months,
    quantity: 1,
    customer_notify: 1,
    notes: { khaadyam_number: number },
  });
}

export const getSubscription = (id: string) =>
  call<RazorpaySubscription>("GET", `/subscriptions/${encodeURIComponent(id)}`);

export const changeSubscription = (id: string, action: "pause" | "resume" | "cancel") =>
  call<RazorpaySubscription>(
    "POST",
    `/subscriptions/${encodeURIComponent(id)}/${action}`,
    action === "pause" ? { pause_at: "now" } : action === "resume" ? { resume_at: "now" } : { cancel_at_cycle_end: 0 }
  );

function matches(payload: string, secret: string, signature: string) {
  if (!secret) return false;
  const expected = Buffer.from(createHmac("sha256", secret).update(payload).digest("hex"));
  const received = Buffer.from(signature);
  return expected.length === received.length && timingSafeEqual(expected, received);
}

export const validCheckoutSignature = (payload: string, signature: string) =>
  matches(payload, keySecret(), signature);

export const validWebhookSignature = (rawBody: string, signature: string) =>
  matches(rawBody, process.env.RAZORPAY_WEBHOOK_SECRET || "", signature);
