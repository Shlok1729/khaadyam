import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getUser } from "@/lib/account";
import { dayAndTime, shortDay } from "@/lib/dates";
import { getOrder, Order, refreshOrder } from "@/lib/orders";
import { paymentsEnabled, publicKey } from "@/lib/razorpay";
import { whatsappLink } from "@/lib/site";
import { OrderPageView } from "./OrderPageView";

export const metadata: Metadata = { title: "Your order", robots: { index: false }, referrer: "no-referrer" };

function orderPage(order: Order, mine: boolean, signedIn: boolean) {
  const { history } = order;
  const unpaid = order.payment_status === "pending" || order.payment_status === "failed";
  const open = unpaid && order.status === "new";
  const { name, phone, line1, line2, city, state, pincode } = order.customer;
  const received = order.paid_at && order.channel !== "cod" ? order.paid_at : order.created_at;
  return {
    id: order.id,
    number: order.number,
    channel: order.channel,
    status: order.status,
    payment: order.payment_status,
    items: order.items,
    subtotal: order.subtotal,
    discount: order.discount,
    delivery: order.delivery,
    total: order.total,
    note: mine ? order.note : "",
    placed: dayAndTime(order.created_at),
    paidAt: order.payment_status === "paid" && order.paid_at ? dayAndTime(order.paid_at) : null,
    step: { new: 0, packed: 1, shipped: 2, delivered: 3, cancelled: 0 }[order.status],
    dates: [shortDay(received), ...([history.packed, history.shipped, history.delivered].map((at) => (at ? shortDay(at) : null)))],
    confirmed: order.status !== "cancelled" && order.payment_status !== "refunded" && (order.payment_status === "paid" || order.channel === "cod" || order.status !== "new"),
    canCancel: order.status === "new" && order.channel !== "subscription" && order.payment_status !== "refunded",
    tracking: order.tracking,
    trackingUrl: order.tracking_url,
    // Order links get shared, so only its owner sees the whole address and number.
    address: mine ? { name, phone, lines: [[line1, line2].filter(Boolean).join(", "), `${city}, ${state} ${pincode}`] } : { name, phone: phone.slice(-4), lines: [`${city} ${pincode}`] },
    mine,
    signedIn,
    claimable: !order.user_id,
    whatsapp: open && order.channel === "whatsapp"
      ? whatsappLink(`Namaskara! I would like to confirm order ${order.number}:\n${order.items.map((i) => `${i.quantity} x ${i.title} (${i.weight})`).join("\n")}\nTotal: ₹${order.total}`)
      : "",
    pay: open && order.razorpay_order_id && paymentsEnabled() ? { publicKey: publicKey(), razorpayId: order.razorpay_order_id } : null,
  };
}

export type OrderPageData = ReturnType<typeof orderPage>;

export default async function OrderPage({ params }: PageProps<"/order/[id]">) {
  const found = await getOrder((await params).id);
  if (!found) notFound();
  const [order, user] = await Promise.all([refreshOrder(found), getUser()]);
  return <OrderPageView order={orderPage(order, Boolean(user && order.user_id === user.id), Boolean(user))} />;
}
