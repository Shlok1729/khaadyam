import type { Metadata } from "next";
import Link from "next/link";
import { OrderAgain } from "@/components/OrderButtons";
import { requireUser } from "@/lib/account";
import { query } from "@/lib/db";
import { Order, orderLabel, Subscription } from "@/lib/orders";

export const metadata: Metadata = { title: "Your orders", robots: { index: false } };

const PAGE_SIZE = 20;
const date = (value: Date) => new Date(value).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium" });

export default async function AccountPage({ searchParams }: PageProps<"/account">) {
  const user = await requireUser();
  const page = Math.max(0, Math.floor(Number((await searchParams).page)) || 0);
  const [orders, boxes] = await Promise.all([
    query<Order>("SELECT * FROM orders WHERE user_id = $1 ORDER BY created_at DESC LIMIT $2 OFFSET $3", [user.id, PAGE_SIZE + 1, page * PAGE_SIZE]),
    query<Subscription>("SELECT * FROM subscriptions WHERE user_id = $1 ORDER BY created_at DESC LIMIT 50", [user.id]),
  ]);
  return (
    <>
      {boxes.length > 0 && page === 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="font-serif-brand text-xl">Monthly boxes</h2>
          {boxes.map((box) => (
            <Link key={box.id} href={`/subscription/${box.id}`} className="bg-[#FBF8F2] border border-[#E2D9CA] rounded-2xl p-5 text-sm flex flex-wrap justify-between gap-2 hover:border-[#5F252D]">
              <span className="font-semibold">{box.plan_name}</span>
              <span>₹{box.monthly_total} a month · {box.status === "created" ? "payment not set up" : box.status}</span>
            </Link>
          ))}
        </section>
      )}
      <section className="flex flex-col gap-3">
        <h2 className="font-serif-brand text-xl">Orders</h2>
        {orders.length === 0 && (
          <p className="text-sm text-[#5A5048]">
            Nothing here yet. <Link href="/pantry" className="underline">Browse the pantry</Link>, or <Link href="/track" className="underline">find an order you placed as a guest</Link> and save it here.
          </p>
        )}
        {orders.slice(0, PAGE_SIZE).map((order) => (
          <article key={order.id} className="bg-[#FBF8F2] border border-[#E2D9CA] rounded-2xl p-5 text-sm flex flex-col gap-3">
            <div className="flex flex-wrap justify-between gap-2">
              <Link href={`/order/${order.id}`} className="font-semibold underline">{order.number}</Link>
              <span>{date(order.created_at)}</span>
              <span>₹{order.total} · <strong>{orderLabel(order)}</strong></span>
            </div>
            <p className="text-[#5A5048]">{order.items.map((i) => `${i.quantity} × ${i.title}`).join(", ")}</p>
            <div className="flex flex-wrap items-center gap-3">
              <Link href={`/order/${order.id}`} className="underline text-xs font-semibold">See details</Link>
              <OrderAgain items={order.items.map(({ productId, quantity }) => ({ productId, quantity }))} />
            </div>
          </article>
        ))}
        <div className="flex justify-between text-sm">
          {page > 0 ? <Link href={`/account?page=${page - 1}`} className="underline">Newer</Link> : <span />}
          {orders.length > PAGE_SIZE && <Link href={`/account?page=${page + 1}`} className="underline">Older</Link>}
        </div>
      </section>
    </>
  );
}
