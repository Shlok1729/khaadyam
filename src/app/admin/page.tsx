import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { GIFTS, giftInBox } from "@/data/gifts";
import { requireAdmin } from "@/lib/admin";
import { query } from "@/lib/db";
import { Order, Subscription } from "@/lib/orders";
import { ProductRow } from "@/lib/products";
import { logout } from "./actions";
import { box, link, main, quiet } from "@/lib/styles";
import { CopyButton, MemoryControls, OrderControls, ResetLink, StockButton, SubscriptionControls } from "./ui";

export const metadata: Metadata = { title: "Kitchen", robots: { index: false } };

const TABS = { orders: "To pack", unpaid: "Not paid", refunds: "Refunds due", done: "Finished", subscriptions: "Monthly boxes", products: "Products", customers: "Customers", memories: "Memories" } as const;
type Tab = keyof typeof TABS;
const PAGE_SIZE = 50;

const serif = "font-serif-brand";
const row = "py-6 md:py-7 border-t border-[#D9CFBF]";
const pill = "inline-flex items-center h-8 px-3 rounded-full text-sm font-semibold whitespace-nowrap";
const when = (date: Date) => new Date(date).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
const Empty = ({ children }: { children: React.ReactNode }) => <p className="py-10 text-lg text-[#5A5048] border-t border-[#D9CFBF]">{children}</p>;

const FILTERS: Partial<Record<Tab, string>> = {
  orders: "(payment_status = 'paid' OR (channel = 'cod' AND payment_status = 'pending')) AND status IN ('new', 'packed', 'shipped')",
  unpaid: "payment_status IN ('pending', 'failed') AND status <> 'cancelled' AND (channel <> 'cod' OR status = 'delivered')",
  refunds: "payment_status = 'paid' AND status = 'cancelled'",
  done: "(status IN ('delivered', 'cancelled') AND NOT (status = 'cancelled' AND payment_status = 'paid')) OR payment_status = 'refunded'",
};

/** How the money stands, in a few words, and whether it needs the kitchen's attention. */
function payment(order: Order): [words: string, tone: "ok" | "wait" | "bad"] {
  if (order.payment_status === "refunded") return ["Refunded", "ok"];
  if (order.payment_status === "failed") return ["Payment failed", "bad"];
  if (order.channel === "cod") return order.payment_status === "paid" ? ["Cash received", "ok"] : [`Collect ₹${order.total} in cash`, "wait"];
  if (order.payment_status === "paid") return [order.channel === "subscription" ? "Paid, monthly box" : order.channel === "whatsapp" ? "Paid on WhatsApp" : "Paid online", "ok"];
  return [order.channel === "whatsapp" ? "WhatsApp order, not paid yet" : "Not paid", "bad"];
}
const TONES = { ok: "bg-[#E6EBDC] text-[#34491F]", wait: "bg-[#FFCF70] text-[#4A1820]", bad: "bg-[#F6E1DA] text-[#7A1F14]" };
const STATUS = { new: "New", packed: "Packed", shipped: "Shipped", delivered: "Delivered", cancelled: "Cancelled" };

function Customer({ customer: c }: { customer: Order["customer"] }) {
  const address = [c.line1, c.line2, c.city, c.state].filter(Boolean).join(", ") + (c.pincode ? ` ${c.pincode}` : "");
  return (
    <div className="flex flex-col gap-2">
      <address className="not-italic text-base leading-relaxed">
        <strong className="font-semibold">{c.name}</strong>
        <span className="block text-[#3D352E]">{address}</span>
        <span className="block text-[#5A5048] break-words">{c.phone}{c.email && ` · ${c.email}`}</span>
      </address>
      <div className="flex flex-wrap gap-2">
        <a href={`tel:+91${c.phone}`} className={quiet}>Call</a>
        <a href={`https://wa.me/91${c.phone}`} target="_blank" rel="noopener noreferrer" className={quiet}>WhatsApp</a>
        <CopyButton text={`${c.name}\n${address}\n${c.phone}`} label="Copy address" />
      </div>
    </div>
  );
}

const Items = ({ items }: { items: Order["items"] }) => (
  <ul className="flex flex-col gap-1">
    {items.map((i) => (
      <li key={i.variantId} className="text-lg leading-snug">
        <span className="inline-block min-w-9 font-semibold text-[#5F252D]">{i.quantity} ×</span> {i.title} <span className="text-[#5A5048]">{i.weight}</span>
      </li>
    ))}
  </ul>
);

function Pages({ tab, page, more }: { tab: Tab; page: number; more: boolean }) {
  if (!page && !more) return null;
  return (
    <div className="pt-6 flex justify-between">
      {page > 0 ? <Link href={`/admin?tab=${tab}&page=${page - 1}`} className={quiet}>Newer</Link> : <span />}
      {more && <Link href={`/admin?tab=${tab}&page=${page + 1}`} className={quiet}>Older</Link>}
    </div>
  );
}

const EMPTY: Partial<Record<Tab, string>> = {
  orders: "Nothing to pack. Every paid order has gone out.",
  unpaid: "No orders waiting for payment.",
  refunds: "No refunds due.",
  done: "No finished orders yet.",
};

async function Orders({ tab, page }: { tab: Tab; page: number }) {
  // For a monthly box: which box of the plan it is, counted from the first payment.
  const orders = await query<Order & { box: number; tenure: number | null; days: number }>(
    `SELECT *, (SELECT tenure FROM subscriptions s WHERE s.id = orders.subscription_id) AS tenure,
       (SELECT count(*)::int FROM orders b WHERE b.subscription_id = orders.subscription_id AND (b.created_at, b.id) <= (orders.created_at, orders.id)) AS box,
       floor(extract(epoch FROM now() - created_at) / 86400)::int AS days
     FROM orders WHERE ${FILTERS[tab]} ORDER BY created_at ${tab === "orders" ? "ASC" : "DESC"} LIMIT $1 OFFSET $2`,
    [PAGE_SIZE + 1, page * PAGE_SIZE]
  );
  if (!orders.length) return <Empty>{EMPTY[tab]}</Empty>;
  return (
    <>
      <ol className="border-b border-[#D9CFBF]">
        {orders.slice(0, PAGE_SIZE).map((order) => {
          const gift = order.tenure && order.status !== "cancelled" ? giftInBox(order.box) : undefined;
          const [paid, tone] = payment(order);
          const late = tab === "orders" && order.status === "new" && order.days >= 2;
          return (
            <li key={order.id} className={`${row} grid lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] gap-x-12 gap-y-5`}>
              <div className="flex flex-col gap-4 min-w-0">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <Link href={`/order/${order.id}`} className={`min-h-11 inline-flex items-center text-2xl md:text-3xl ${serif} hover:text-[#5F252D] underline-offset-4 hover:underline`}>{order.number}</Link>
                  <span className={`${pill} bg-[#EFE5D6] text-[#3D352E]`}>{STATUS[order.status]}</span>
                  <span className={`${pill} ${TONES[tone]}`}>{paid}</span>
                </div>
                <p className="-mt-2 text-base text-[#5A5048]">
                  ₹{order.total} · ordered {when(order.created_at)}
                  {late && <strong className="font-semibold text-[#7A1F14]"> · waiting {order.days} days</strong>}
                  {order.tenure && <> · Monthly box {order.box} of {order.tenure}</>}
                </p>
                {gift && <p className="rounded-2xl bg-[#FFCF70] text-[#4A1820] px-4 py-3 text-lg font-semibold">Include gift: {gift.title}</p>}
                <Items items={order.items} />
                {order.note && <p className="rounded-2xl bg-[#EFE5D6] px-4 py-3 text-base whitespace-pre-wrap"><span className="font-semibold">Note from {order.customer.name.split(" ")[0]}: </span>{order.note}</p>}
                {order.tracking && <p className="text-base text-[#3D352E]">Sent with {order.tracking_url ? <a href={order.tracking_url} target="_blank" rel="noopener noreferrer" className={`${link} inline-flex items-center min-h-11`}>{order.tracking}</a> : order.tracking}</p>}
                <OrderControls order={{
                  id: order.id, number: order.number, status: order.status, tracking: order.tracking, trackingUrl: order.tracking_url, total: order.total, name: order.customer.name,
                  online: Boolean(order.razorpay_payment_id), paid: order.payment_status === "paid",
                  collect: (order.channel === "whatsapp" || order.channel === "cod") && order.payment_status === "pending" && order.status !== "cancelled",
                }} />
              </div>
              <Customer customer={order.customer} />
            </li>
          );
        })}
      </ol>
      <Pages tab={tab} page={page} more={orders.length > PAGE_SIZE} />
    </>
  );
}

/** One dot per box of the plan: filled once sent, ringed in gold where a gift goes in. */
function Boxes({ sent, tenure }: { sent: number; tenure: number }) {
  return (
    <span aria-hidden className="flex flex-wrap gap-2">
      {Array.from({ length: tenure }, (_, i) => (
        <span key={i} className={`size-4 rounded-full border-2 ${i < sent ? "bg-[#5F252D] border-[#5F252D]" : "border-[#CDBFA8]"} ${giftInBox(i + 1) ? "outline-2 outline-offset-2 outline-[#E5A93A]" : ""}`} />
      ))}
    </span>
  );
}

async function Subscriptions() {
  const subs = await query<Subscription & { boxes: number }>(
    `SELECT s.*, (SELECT count(*)::int FROM orders o WHERE o.subscription_id = s.id) AS boxes
     FROM subscriptions s WHERE status <> 'created' ORDER BY (status IN ('cancelled', 'completed', 'expired')), created_at DESC LIMIT 200`
  );
  if (!subs.length) return <Empty>No monthly boxes yet.</Empty>;
  return (
    <ol className="border-b border-[#D9CFBF]">
      {subs.map((sub) => {
        const ended = ["cancelled", "completed", "expired"].includes(sub.status);
        const next = GIFTS.find((gift) => gift.month > sub.boxes && gift.month <= sub.tenure);
        return (
          <li key={sub.id} className={`${row} grid lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] gap-x-12 gap-y-5`}>
            <div className="flex flex-col gap-4 min-w-0">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                <Link href={`/subscription/${sub.id}`} className={`min-h-11 inline-flex items-center text-2xl md:text-3xl ${serif} hover:text-[#5F252D] underline-offset-4 hover:underline`}>{sub.number}</Link>
                <span className={`${pill} ${sub.status === "active" ? TONES.ok : sub.status === "paused" ? TONES.wait : "bg-[#EFE5D6] text-[#3D352E]"}`}>{sub.status[0].toUpperCase() + sub.status.slice(1)}</span>
              </div>
              <p className="-mt-2 text-base text-[#5A5048]">{sub.plan_name} · ₹{sub.monthly_total} a month · started {when(sub.created_at)}</p>
              <div className="flex flex-col gap-2">
                <p className="text-base font-medium">Box {sub.boxes} of {sub.tenure} sent</p>
                <Boxes sent={sub.boxes} tenure={sub.tenure} />
              </div>
              {next && !ended && <p className="text-base">Next gift: <strong>{next.title}</strong>, in box {next.month}</p>}
              <Items items={sub.items} />
              {!ended && <SubscriptionControls id={sub.id} number={sub.number} status={sub.status} />}
            </div>
            <Customer customer={sub.customer} />
          </li>
        );
      })}
    </ol>
  );
}

async function Products() {
  const products = await query<ProductRow>("SELECT * FROM products ORDER BY position");
  return (
    <>
      <Link href="/admin/product/new" className={`${main} self-start mb-6`}>Add a product</Link>
      <ol className="border-b border-[#D9CFBF]">
        {products.map((p) => (
          <li key={p.id} className="py-4 border-t border-[#D9CFBF] grid grid-cols-[4rem_minmax(0,1fr)] sm:grid-cols-[4rem_minmax(0,1fr)_auto] gap-x-4 gap-y-3 items-center">
            <div className="relative size-16 rounded-xl overflow-hidden bg-[#EFE5D6] flex items-center justify-center text-2xl text-[#5F252D] font-serif-brand">
              {p.image_url ? <Image src={p.image_url} alt="" fill sizes="64px" className="object-cover" /> : p.name[0]}
            </div>
            <div className="min-w-0">
              <p className="text-lg leading-snug">{p.name} {p.name_kn && <span className="font-kannada text-base text-[#5A5048]">· {p.name_kn}</span>}</p>
              <p className="text-base text-[#5A5048]">{p.weight} · ₹{p.price}</p>
              {(p.sold_out || !p.image_url) && (
                <div className="mt-1 flex flex-wrap gap-2">
                  {p.sold_out && <span className={`${pill} ${TONES.bad}`}>Sold out</span>}
                  {!p.image_url && <span className={`${pill} bg-[#EFE5D6] text-[#3D352E]`}>No photo</span>}
                </div>
              )}
            </div>
            <div className="col-start-2 sm:col-start-3 flex flex-wrap gap-2">
              <Link href={`/admin/product/${p.id}`} className={quiet}>Edit</Link>
              <StockButton id={p.id} soldOut={p.sold_out} />
            </div>
          </li>
        ))}
      </ol>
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
      <form className="flex flex-wrap gap-3 mb-3">
        <input type="hidden" name="tab" value="customers" />
        <input name="q" type="search" defaultValue={search} maxLength={100} placeholder="Name, email or phone" aria-label="Search customers" className={`${box} flex-1 min-w-56`} />
        <button className={`${main} h-14`}>Search</button>
      </form>
      <p className="mb-6 text-base text-[#5A5048]">A reset link lets whoever has it into the account. Send it only to the email or phone number shown here.</p>
      {!customers.length ? <Empty>{search ? `No accounts match “${search}”.` : "No customer accounts yet."}</Empty> : (
        <ol className="border-b border-[#D9CFBF]">
          {customers.map((c) => (
            <li key={c.id} className="py-5 border-t border-[#D9CFBF] grid md:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] gap-x-12 gap-y-3 items-start">
              <div className="min-w-0 text-base leading-relaxed">
                <p className="text-lg font-semibold">{c.name}</p>
                <p className="break-words text-[#3D352E]">{c.email} · <a href={`tel:+91${c.phone}`} className={`${link} inline-flex items-center min-h-11`}>{c.phone}</a></p>
                <p className="text-[#5A5048]">{c.orders === 1 ? "1 order" : `${c.orders} orders`} · ₹{c.spent} paid</p>
              </div>
              <ResetLink id={c.id} />
            </li>
          ))}
        </ol>
      )}
    </>
  );
}

type MemoryRow = { id: string; quote: string; author: string; city: string; approved: boolean; created_at: Date };

const Memory = ({ m }: { m: MemoryRow }) => (
  <li className={`${row} flex flex-col gap-4`}>
    <figure className="max-w-2xl rounded-sm bg-[#FBF8F2] border-[6px] border-[#8A5A36] shadow-[inset_0_0_0_3px_#B9875A] px-6 py-5">
      <blockquote className={`text-xl leading-relaxed whitespace-pre-wrap break-words ${/[ಀ-೿]/.test(m.quote) ? "font-kannada" : serif}`}>{m.quote}</blockquote>
      <figcaption className="mt-3 text-base text-[#5A5048]"><span className="font-semibold text-[#5F252D]">{m.author}</span>{m.city && `, ${m.city}`} · {when(m.created_at)}</figcaption>
    </figure>
    <MemoryControls id={m.id} approved={m.approved} author={m.author} />
  </li>
);

async function Memories() {
  const memories = await query<MemoryRow>("SELECT * FROM memories ORDER BY approved, created_at DESC LIMIT 200");
  if (!memories.length) return <Empty>No memories yet. They appear here when someone writes one on the memory wall.</Empty>;
  const waiting = memories.filter((m) => !m.approved);
  const hung = memories.filter((m) => m.approved);
  return (
    <>
      <h2 className={`text-2xl md:text-3xl ${serif} mb-4`}>{waiting.length ? `Waiting for you (${waiting.length})` : "Nothing waiting"}</h2>
      {waiting.length > 0 && <ol className="border-b border-[#D9CFBF] mb-12">{waiting.map((m) => <Memory key={m.id} m={m} />)}</ol>}
      {hung.length > 0 && (
        <>
          <h2 className={`text-2xl md:text-3xl ${serif} mb-4`}>On the wall ({hung.length})</h2>
          <ol className="border-b border-[#D9CFBF]">{hung.map((m) => <Memory key={m.id} m={m} />)}</ol>
        </>
      )}
    </>
  );
}

/** How many are in each list that needs doing. */
async function counts(): Promise<Partial<Record<Tab, number>>> {
  const [orders] = await query<Record<"orders" | "unpaid" | "refunds", number>>(
    `SELECT ${(["orders", "unpaid", "refunds"] as const).map((tab) => `count(*) FILTER (WHERE ${FILTERS[tab]})::int AS ${tab}`).join(", ")} FROM orders`
  );
  const [{ memories }] = await query<{ memories: number }>("SELECT count(*)::int AS memories FROM memories WHERE NOT approved");
  return { ...orders, memories };
}

function Summary({ count }: { count: Partial<Record<Tab, number>> }) {
  const parts = [
    count.orders && `${count.orders} ${count.orders === 1 ? "order" : "orders"} to pack or send`,
    count.refunds && `${count.refunds} ${count.refunds === 1 ? "refund" : "refunds"} due`,
    count.memories && `${count.memories} ${count.memories === 1 ? "memory" : "memories"} to read`,
  ].filter(Boolean);
  return <p className="mt-2 text-lg text-[#3D352E]">{parts.length ? `${parts.join(", ")}.` : "All done for now."}</p>;
}

export default async function AdminPage({ searchParams }: PageProps<"/admin">) {
  await requireAdmin();
  const params = await searchParams;
  const tab: Tab = typeof params.tab === "string" && Object.hasOwn(TABS, params.tab) ? (params.tab as Tab) : "orders";
  const page = Math.max(0, Math.floor(Number(params.page)) || 0);
  const count = await counts();
  const today = new Date().toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", weekday: "long", day: "numeric", month: "long" });
  return (
    <main className="w-full max-w-6xl mx-auto px-4 md:px-8 pt-8 md:pt-12 pb-16 md:pb-24 flex flex-col">
      {/* On phones Log out sits beside the heading instead of on a row of its own, where there is room */}
      <div className="flex flex-wrap items-start justify-between gap-4 max-md:relative">
        <div>
          <p className="text-base text-[#5A5048]">{today}</p>
          <h1 className={`text-4xl md:text-5xl leading-tight ${serif}`}>The kitchen</h1>
          <Summary count={count} />
        </div>
        <form action={logout} className="max-md:absolute max-md:right-0 max-md:top-5 max-[359px]:static!"><button className={`${quiet} max-md:h-11 max-md:px-4`}>Log out</button></form>
      </div>

      {/* Two columns on a phone, so every list and its count shows without swiping */}
      <nav aria-label="Kitchen lists" className="relative mt-7 max-md:mt-6 md:overflow-x-auto [scrollbar-width:none]">
        <div className="flex w-max gap-1 p-1 rounded-full bg-[#EFE5D6] max-md:grid max-md:grid-cols-2 max-md:w-full max-md:rounded-3xl">
          {(Object.entries(TABS) as [Tab, string][]).map(([key, label]) => (
            <Link key={key} href={`/admin?tab=${key}`} aria-current={key === tab ? "page" : undefined}
              className="group h-12 px-5 max-md:h-11 max-md:px-4 max-[359px]:px-3! max-[359px]:gap-1! max-md:justify-between rounded-full text-base font-medium whitespace-nowrap flex items-center gap-2 transition-smooth hover:text-[#5F252D] aria-[current=page]:bg-[#5F252D] aria-[current=page]:text-[#FFF6E4] aria-[current=page]:hover:text-[#FFF6E4]">
              {label}
              {Boolean(count[key]) && (
                <span className="min-w-6 h-6 px-1.5 rounded-full bg-[#5F252D] text-[#FFF6E4] group-aria-[current=page]:bg-[#FFCF70] group-aria-[current=page]:text-[#4A1820] text-sm font-semibold flex items-center justify-center">
                  {count[key]}<span className="sr-only"> waiting</span>
                </span>
              )}
            </Link>
          ))}
        </div>
      </nav>

      <section className="mt-8 flex flex-col" aria-label={TABS[tab]}>
        {tab === "subscriptions" ? <Subscriptions /> : tab === "products" ? <Products /> : tab === "customers" ? <Customers search={typeof params.q === "string" ? params.q.trim().slice(0, 100) : ""} /> : tab === "memories" ? <Memories /> : <Orders tab={tab} page={page} />}
      </section>
    </main>
  );
}
