import type { Metadata } from "next";
import { requireUser } from "@/lib/account";
import { query } from "@/lib/db";
import { Order, orderLabel, Subscription } from "@/lib/orders";
import { OrdersView } from "./OrdersView";

export const metadata: Metadata = { title: "Your orders", robots: { index: false } };

const PAGE_SIZE = 20;
const WEEK = 7 * 24 * 60 * 60 * 1000;

// Written here in both languages, because browsers and the server do not always shorten months the same way.
const date = (value: Date, locale: string) => new Date(value).toLocaleDateString(locale, { timeZone: "Asia/Kolkata", dateStyle: "medium" });
const dates = (value: Date) => ({ en: date(value, "en-IN"), kn: date(value, "kn-IN") });

/** Something started but never paid for stops asking for attention after a week. */
const recent = (value: Date) => Date.now() - new Date(value).getTime() < WEEK;

function orderView(order: Order) {
  const paid = order.payment_status === "paid";
  const moving = order.status === "packed" || order.status === "shipped" || (order.status === "new" && (paid || order.channel === "cod"));
  const waiting = order.status === "new" && !moving && order.payment_status !== "refunded";
  return {
    id: order.id,
    number: order.number,
    items: order.items,
    total: order.total,
    channel: order.channel,
    paid,
    label: orderLabel(order),
    placed: dates(order.created_at),
    tracking: order.tracking,
    trackingUrl: order.tracking_url,
    step: { new: 0, packed: 1, shipped: 2, delivered: 3, cancelled: 0 }[order.status],
    moving: moving && order.payment_status !== "refunded",
    waiting,
    open: (moving && order.payment_status !== "refunded") || (waiting && recent(order.created_at)),
  };
}

function boxView(box: Subscription) {
  return {
    id: box.id,
    name: box.plan_name,
    items: box.items,
    monthlyTotal: box.monthly_total,
    tenure: box.tenure,
    status: box.status,
    started: dates(box.created_at),
    open: !["cancelled", "completed", "expired"].includes(box.status) && (box.status !== "created" || recent(box.created_at)),
  };
}

export type OrderView = ReturnType<typeof orderView>;
export type BoxView = ReturnType<typeof boxView>;

export default async function AccountPage({ searchParams }: PageProps<"/account">) {
  const user = await requireUser();
  const page = Math.max(0, Math.floor(Number((await searchParams).page)) || 0);
  const [orders, boxes] = await Promise.all([
    query<Order>("SELECT * FROM orders WHERE user_id = $1 ORDER BY created_at DESC LIMIT $2 OFFSET $3", [user.id, PAGE_SIZE + 1, page * PAGE_SIZE]),
    query<Subscription>("SELECT * FROM subscriptions WHERE user_id = $1 ORDER BY created_at DESC LIMIT 50", [user.id]),
  ]);
  return <OrdersView orders={orders.slice(0, PAGE_SIZE).map(orderView)} boxes={page === 0 ? boxes.map(boxView) : []} page={page} older={orders.length > PAGE_SIZE} />;
}
