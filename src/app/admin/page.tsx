import type { Metadata } from "next";
import Link from "next/link";
import { GIFTS, giftInBox } from "@/data/gifts";
import { requireAdmin } from "@/lib/admin";
import { query } from "@/lib/db";
import { Order, ORDER_STATUSES, Subscription } from "@/lib/orders";
import { ProductRow } from "@/lib/products";
import { ActionForm } from "@/components/ActionForm";
import { CustomerLink } from "./CustomerLink";
import { logout, markPaid, refundOrder, reviewMemory, setStock, updateOrder, updateSubscription } from "./actions";

export const metadata: Metadata = { title: "Kitchen", robots: { index: false } };

const TABS = { orders: "To pack", unpaid: "Not paid", refunds: "Refunds due", done: "Finished", subscriptions: "Monthly boxes", products: "Products", customers: "Customers", memories: "Memories" } as const;
type Tab = keyof typeof TABS;
const PAGE_SIZE = 50;

const card = "bg-[#FBF8F2] border border-[#E2D9CA] rounded-2xl p-5 flex flex-col gap-3 text-sm";
const button = "px-4 py-2 rounded-full text-xs font-semibold border border-[#5F252D] text-[#5F252D] hover:bg-[#E9DFCE] cursor-pointer";
const when = (date: Date) => new Date(date).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" });

const FILTERS: Partial<Record<Tab, string>> = {
  orders: "(payment_status = 'paid' OR (channel = 'cod' AND payment_status = 'pending')) AND status IN ('new', 'packed', 'shipped')",
  unpaid: "payment_status IN ('pending', 'failed') AND status <> 'cancelled' AND (channel <> 'cod' OR status = 'delivered')",
  refunds: "payment_status = 'paid' AND status = 'cancelled'",
  done: "(status IN ('delivered', 'cancelled') AND NOT (status = 'cancelled' AND payment_status = 'paid')) OR payment_status = 'refunded'",
};

function People({ customer: c }: { customer: Order["customer"] }) {
  return (
    <address className="not-italic text-[#5A5048]">
      <strong>{c.name}</strong> · <a href={`tel:+91${c.phone}`} className="underline">{c.phone}</a>{c.email && ` · ${c.email}`}<br />
      {[c.line1, c.line2, c.city, c.state].filter(Boolean).join(", ")} {c.pincode}
    </address>
  );
}

const Items = ({ items }: { items: Order["items"] }) => (
  <ul>{items.map((i) => <li key={i.variantId}>{i.quantity} × {i.title} ({i.weight})</li>)}</ul>
);

async function Orders({ tab, page }: { tab: Tab; page: number }) {
  // For a monthly box: which box of the plan it is, counted from the first payment.
  const orders = await query<Order & { box: number; tenure: number | null }>(
    `SELECT *, (SELECT tenure FROM subscriptions s WHERE s.id = orders.subscription_id) AS tenure,
       (SELECT count(*)::int FROM orders b WHERE b.subscription_id = orders.subscription_id AND (b.created_at, b.id) <= (orders.created_at, orders.id)) AS box
     FROM orders WHERE ${FILTERS[tab]} ORDER BY created_at ${tab === "orders" ? "ASC" : "DESC"} LIMIT $1 OFFSET $2`,
    [PAGE_SIZE + 1, page * PAGE_SIZE]
  );
  if (!orders.length) return <p className="text-[#5A5048]">Nothing here.</p>;
  return (
    <>
      {orders.slice(0, PAGE_SIZE).map((order) => {
        const gift = order.tenure && order.status !== "cancelled" ? giftInBox(order.box) : undefined;
        return (
          <article key={order.id} className={card}>
            <div className="flex flex-wrap justify-between gap-2">
              <Link href={`/order/${order.id}`} className="font-semibold underline">{order.number}</Link>
              <span>{when(order.created_at)}</span>
              <span>₹{order.total} · {order.channel} · <strong>{order.payment_status}</strong></span>
            </div>
            {order.tenure && <p className="text-[#5A5048]">Monthly box {order.box} of {order.tenure}</p>}
            <Items items={order.items} />
            {gift && <p className="bg-[#FFCF70] text-[#4A1820] rounded-lg p-3 text-base font-semibold">Include gift: {gift.title}</p>}
            {order.note && <p className="bg-[#E9DFCE]/60 rounded-lg p-3 whitespace-pre-wrap">{order.note}</p>}
            <People customer={order.customer} />
            <div className="flex flex-wrap gap-2 items-center">
              <ActionForm action={updateOrder} className="flex flex-wrap gap-2 items-center">
                <input type="hidden" name="id" value={order.id} />
                <select key={order.status} name="status" defaultValue={order.status} aria-label="Status" className="p-2 border border-[#D9CFBF] rounded-lg bg-white text-xs">
                  {ORDER_STATUSES.map((s) => <option key={s}>{s}</option>)}
                </select>
                <input name="tracking" defaultValue={order.tracking} maxLength={200} placeholder="Courier and tracking no." aria-label="Tracking" className="p-2 border border-[#D9CFBF] rounded-lg bg-white text-xs" />
                <input name="tracking_url" type="url" defaultValue={order.tracking_url} maxLength={500} placeholder="Tracking link (https://…)" aria-label="Tracking link" className="p-2 border border-[#D9CFBF] rounded-lg bg-white text-xs" />
                <button className={button}>Save</button>
              </ActionForm>
              {(order.channel === "whatsapp" || order.channel === "cod") && order.payment_status === "pending" && order.status !== "cancelled" && (
                <form action={markPaid}><input type="hidden" name="id" value={order.id} /><button className={button}>Payment received</button></form>
              )}
              {order.payment_status === "paid" && (
                <ActionForm action={refundOrder} className="flex flex-wrap gap-2 items-center"
                  confirm={order.razorpay_payment_id ? `Send ₹${order.total} back to ${order.customer.name} through Razorpay?` : `Have you already returned ₹${order.total} to ${order.customer.name}? This only records it.`}>
                  <input type="hidden" name="id" value={order.id} />
                  <button className={button}>{order.razorpay_payment_id ? `Refund ₹${order.total}` : "Mark as refunded"}</button>
                </ActionForm>
              )}
            </div>
          </article>
        );
      })}
      <div className="flex justify-between text-sm">
        {page > 0 ? <Link href={`/admin?tab=${tab}&page=${page - 1}`} className="underline">Previous</Link> : <span />}
        {orders.length > PAGE_SIZE && <Link href={`/admin?tab=${tab}&page=${page + 1}`} className="underline">Next</Link>}
      </div>
    </>
  );
}

async function Subscriptions() {
  const subs = await query<Subscription & { boxes: number }>(
    `SELECT s.*, (SELECT count(*)::int FROM orders o WHERE o.subscription_id = s.id) AS boxes
     FROM subscriptions s WHERE status <> 'created' ORDER BY created_at DESC LIMIT 200`
  );
  if (!subs.length) return <p className="text-[#5A5048]">No monthly boxes yet.</p>;
  return subs.map((sub) => {
    const ended = ["cancelled", "completed", "expired"].includes(sub.status);
    const next = GIFTS.find((gift) => gift.month > sub.boxes && gift.month <= sub.tenure);
    return (
      <article key={sub.id} className={card}>
        <div className="flex flex-wrap justify-between gap-2">
          <Link href={`/subscription/${sub.id}`} className="font-semibold underline">{sub.number}</Link>
          <span>{sub.plan_name} · ₹{sub.monthly_total}/month · box {sub.boxes} of {sub.tenure} · <strong>{sub.status}</strong></span>
        </div>
        <Items items={sub.items} />
        {next && !ended && <p>Next gift: <strong>{next.title}</strong>, in box {next.month}</p>}
        <People customer={sub.customer} />
        {!ended && (
          <form action={updateSubscription} className="flex flex-wrap gap-4 items-center">
            <input type="hidden" name="id" value={sub.id} />
            {sub.status === "active" && <button name="action" value="pause" className={button}>Pause</button>}
            {sub.status === "paused" && <button name="action" value="resume" className={button}>Resume</button>}
            <details className="text-xs">
              <summary className="cursor-pointer text-[#B45431]">Cancel this subscription…</summary>
              <button name="action" value="cancel" className={`${button} mt-2`}>Yes, cancel permanently</button>
            </details>
          </form>
        )}
      </article>
    );
  });
}

async function Products() {
  const products = await query<ProductRow>("SELECT * FROM products ORDER BY position");
  return (
    <>
      <Link href="/admin/product/new" className={`${button} self-start`}>Add a product</Link>
      <ul className={card}>
        {products.map((p) => (
          <li key={p.id} className="flex items-center justify-between gap-3">
            <span className={p.sold_out ? "text-[#B45431]" : ""}>{p.name} · {p.weight} · ₹{p.price}{p.sold_out && " (sold out)"}{!p.image_url && " · no photo"}</span>
            <div className="flex gap-2 shrink-0">
              <Link href={`/admin/product/${p.id}`} className={button}>Edit</Link>
              <form action={setStock}>
                <input type="hidden" name="id" value={p.id} />
                <input type="hidden" name="soldOut" value={String(!p.sold_out)} />
                <button className={button}>{p.sold_out ? "Back in stock" : "Mark sold out"}</button>
              </form>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

async function Customers({ search }: { search: string }) {
  const customers = await query<{ id: string; name: string; email: string; phone: string; orders: number; spent: number }>(
    `SELECT u.id, u.name, u.email, u.phone, count(o.id)::int AS orders, coalesce(sum(o.total) FILTER (WHERE o.payment_status = 'paid'), 0)::int AS spent
     FROM users u LEFT JOIN orders o ON o.user_id = u.id
     WHERE $1 = '' OR position(lower($1) in lower(u.name || ' ' || u.email || ' ' || u.phone)) > 0
     GROUP BY u.id ORDER BY u.created_at DESC LIMIT 100`,
    [search]
  );
  return (
    <>
      <form className="flex gap-2">
        <input type="hidden" name="tab" value="customers" />
        <input name="q" type="search" defaultValue={search} maxLength={100} placeholder="Name, email or phone" aria-label="Search customers" className="p-2 border border-[#D9CFBF] rounded-lg bg-white text-sm flex-1" />
        <button className={button}>Search</button>
      </form>
      <p className="text-xs text-[#5A5048]">A reset link lets anyone who has it into the account. Only send it to the email or phone number shown here.</p>
      {!customers.length && <p className="text-[#5A5048]">No customer accounts found.</p>}
      {customers.map((c) => (
        <article key={c.id} className={card}>
          <span><strong>{c.name}</strong> · {c.email} · {c.phone}</span>
          <span>{c.orders} orders · ₹{c.spent} paid</span>
          <CustomerLink id={c.id} />
        </article>
      ))}
    </>
  );
}

async function Memories() {
  const memories = await query<{ id: string; quote: string; author: string; city: string; approved: boolean }>(
    "SELECT * FROM memories ORDER BY approved, created_at DESC LIMIT 200"
  );
  if (!memories.length) return <p className="text-[#5A5048]">No memories yet.</p>;
  return memories.map((m) => (
    <article key={m.id} className={card}>
      <p>{m.quote}</p>
      <p className="text-[#6B6157]">{[m.author, m.city].filter(Boolean).join(", ")} · {m.approved ? "on the wall" : "waiting"}</p>
      <form action={reviewMemory} className="flex gap-2">
        <input type="hidden" name="id" value={m.id} />
        {!m.approved && <button name="decision" value="approve" className={button}>Approve</button>}
        <button name="decision" value="delete" className={button}>Delete</button>
      </form>
    </article>
  ));
}

export default async function AdminPage({ searchParams }: PageProps<"/admin">) {
  await requireAdmin();
  const params = await searchParams;
  const tab: Tab = typeof params.tab === "string" && Object.hasOwn(TABS, params.tab) ? (params.tab as Tab) : "orders";
  const page = Math.max(0, Math.floor(Number(params.page)) || 0);
  return (
    <main className="w-full max-w-4xl mx-auto px-4 py-10 flex flex-col gap-5">
      <div className="flex justify-between items-center">
        <h1 className="font-serif-brand text-3xl">Kitchen</h1>
        <form action={logout}><button className={button}>Log out</button></form>
      </div>
      <nav className="flex gap-2 overflow-x-auto pb-1">
        {Object.entries(TABS).map(([key, label]) => (
          <Link key={key} href={`/admin?tab=${key}`} aria-current={key === tab ? "page" : undefined}
            className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap ${key === tab ? "bg-[#5F252D] text-[#F4EFE6]" : "bg-[#E9DFCE]"}`}>
            {label}
          </Link>
        ))}
      </nav>
      {tab === "subscriptions" ? <Subscriptions /> : tab === "products" ? <Products /> : tab === "customers" ? <Customers search={typeof params.q === "string" ? params.q.trim().slice(0, 100) : ""} /> : tab === "memories" ? <Memories /> : <Orders tab={tab} page={page} />}
    </main>
  );
}
