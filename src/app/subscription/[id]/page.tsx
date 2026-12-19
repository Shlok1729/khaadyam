import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getUser } from "@/lib/account";
import { shortDay } from "@/lib/dates";
import { query } from "@/lib/db";
import { addressFor, getSubscriptionRecord, Order, orderLabel, refreshSubscription, Subscription } from "@/lib/orders";
import { paymentsEnabled, publicKey } from "@/lib/razorpay";
import { BoxPageView } from "./BoxPageView";

export const metadata: Metadata = { title: "Your monthly box", robots: { index: false }, referrer: "no-referrer" };

function boxPage(sub: Subscription, boxes: Order[], mine: boolean) {
  return {
    id: sub.id,
    number: sub.number,
    plan: sub.plan_name,
    status: sub.status,
    tenure: sub.tenure,
    items: sub.items,
    subtotal: sub.subtotal,
    discount: sub.discount,
    delivery: sub.delivery,
    total: sub.monthly_total,
    address: addressFor(sub.customer, mine),
    mine,
    boxes: boxes.map((box) => ({ id: box.id, label: orderLabel(box), date: shortDay(box.created_at) })),
    pay: sub.status === "created" && paymentsEnabled() ? { publicKey: publicKey(), razorpayId: sub.razorpay_subscription_id } : null,
  };
}

export type BoxPageData = ReturnType<typeof boxPage>;

export default async function SubscriptionPage({ params }: PageProps<"/subscription/[id]">) {
  const found = await getSubscriptionRecord((await params).id);
  if (!found) notFound();
  const [sub, user, boxes] = await Promise.all([
    refreshSubscription(found),
    getUser(),
    query<Order>("SELECT * FROM orders WHERE subscription_id = $1 ORDER BY created_at", [found.id]),
  ]);
  return <BoxPageView box={boxPage(sub, boxes, Boolean(user && sub.user_id === user.id))} />;
}
