import "server-only";
import { after } from "next/server";
import { SITE } from "@/lib/site";
import type { Order } from "@/lib/orders";

// Optional emails through Resend. Without RESEND_API_KEY nothing is sent and
// orders are still visible in /admin.
async function send(to: string, subject: string, text: string) {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!key || !from || !to) return;
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to, subject, text }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error(`Email failed (${response.status}): ${await response.text()}`);
}

const summary = (order: Order) =>
  [
    ...order.items.map((i) => `${i.quantity} x ${i.title} (${i.weight}) - Rs ${i.price * i.quantity}`),
    `Delivery: Rs ${order.delivery}`,
    `Total: Rs ${order.total}`,
  ].join("\n");

function inBackground(...emails: [to: string, subject: string, text: string][]) {
  after(async () => {
    for (const result of await Promise.allSettled(emails.map((email) => send(...email)))) {
      if (result.status === "rejected") console.error("Order email failed", result.reason);
    }
  });
}

const shopEmail = () => process.env.ORDER_NOTIFY_EMAIL || "";

export function notifyOrderPaid(order: Order) {
  inBackground(
    [shopEmail(), `Paid order ${order.number} (Rs ${order.total})`, `${summary(order)}\n\nOpen it: ${SITE.url}/admin`],
    [
      order.customer.email,
      `Your Khaadyam order ${order.number}`,
      `Namaskara ${order.customer.name},\n\nWe have received your payment.\n\n${summary(order)}\n\nFollow your order: ${SITE.url}/order/${order.id}`,
    ]
  );
}

export function notifyWhatsappOrder(order: Order) {
  inBackground([shopEmail(), `WhatsApp order ${order.number}, not paid yet (Rs ${order.total})`, `${summary(order)}\n\nOpen it: ${SITE.url}/admin`]);
}
