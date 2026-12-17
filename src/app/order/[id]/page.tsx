import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionForm, Field } from "@/components/ActionForm";
import { OrderAgain, PrintButton } from "@/components/OrderButtons";
import { OrderSummary } from "@/components/OrderSummary";
import { PayButton } from "@/components/PayButton";
import { getUser } from "@/lib/account";
import { getOrder, Order, OrderStatus, refreshOrder } from "@/lib/orders";
import { paymentsEnabled, publicKey } from "@/lib/razorpay";
import { whatsappLink } from "@/lib/site";
import { cancelOrder, claimOrder } from "./actions";

export const metadata: Metadata = { title: "Your order", robots: { index: false }, referrer: "no-referrer" };

const STEPS: [OrderStatus, string][] = [["new", "Order received"], ["packed", "Packed"], ["shipped", "On its way"], ["delivered", "Delivered"]];
const PAYMENT = { razorpay: "Paid online", subscription: "Paid with your monthly box", whatsapp: "Paid", cod: "Paid in cash" };
const time = (value: Date | string) => new Date(value).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" });

function headline(order: Order) {
  if (order.payment_status === "refunded") return ["This order was refunded", "The money goes back the way you paid. Your bank may take a few days to show it."];
  if (order.status === "cancelled") return ["This order was cancelled", order.payment_status === "paid" ? "We will refund your full payment." : "You have not been charged."];
  if (order.status === "delivered") return ["Delivered", "We hope it tastes like home."];
  if (order.status === "shipped") return ["Your order is on its way", order.channel === "cod" && order.payment_status !== "paid" ? `Please keep ₹${order.total} ready in cash.` : "It will reach you soon."];
  if (order.payment_status === "paid") return ["ಧನ್ಯವಾದ! Your order is confirmed", "We have received your payment and will start packing."];
  if (order.channel === "cod") return ["ಧನ್ಯವಾದ! Your order is placed", `Please keep ₹${order.total} ready in cash when it arrives.`];
  if (order.channel === "whatsapp") return ["One step left", "Send us the order on WhatsApp. We will confirm it and take payment there."];
  return ["Payment not received yet", "If you have just paid, refresh this page in a minute. Otherwise you can pay below."];
}

export default async function OrderPage({ params }: PageProps<"/order/[id]">) {
  const found = await getOrder((await params).id);
  if (!found) notFound();
  const [order, user] = await Promise.all([refreshOrder(found), getUser()]);
  const mine = Boolean(user && order.user_id === user.id);
  const [title, message] = headline(order);
  const unpaid = order.payment_status === "pending" || order.payment_status === "failed";
  const open = unpaid && order.status !== "cancelled";
  const confirmed = order.status !== "cancelled" && (order.payment_status === "paid" || order.channel === "cod" || order.status !== "new");
  const reached = STEPS.findIndex(([key]) => key === order.status);
  const canCancel = order.status === "new" && order.channel !== "subscription" && order.payment_status !== "refunded";
  const c = order.customer;
  const whatsapp = whatsappLink(
    `Namaskara! I would like to confirm order ${order.number}:\n${order.items.map((i) => `${i.quantity} x ${i.title} (${i.weight})`).join("\n")}\nTotal: ₹${order.total}`
  );
  const phone = !mine && <Field label="Mobile number on this order" name="phone" type="tel" required maxLength={20} autoComplete="tel" />;
  const id = <input type="hidden" name="id" value={order.id} />;
  const small = "self-start border border-[#5F252D] text-[#5F252D] hover:bg-[#E9DFCE] disabled:opacity-60 px-5 py-2.5 rounded-full text-xs font-semibold cursor-pointer";

  return (
    <main className="w-full max-w-2xl mx-auto px-4 py-14 flex flex-col gap-6">
      <div>
        <p className="text-sm text-[#6B6157]">Order {order.number} · {time(order.created_at)}</p>
        <h1 className="font-serif-brand text-3xl md:text-4xl mt-1">{title}</h1>
        <p className="text-[#5A5048] mt-2">{message}</p>
      </div>
      {open && order.channel === "whatsapp" && whatsapp && (
        <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="bg-[#1A7A3E] text-white text-center px-8 py-3.5 rounded-full text-sm font-semibold">
          Send on WhatsApp
        </a>
      )}
      {open && order.razorpay_order_id && paymentsEnabled() && (
        <PayButton mode="order" id={order.id} publicKey={publicKey()} razorpayId={order.razorpay_order_id} label={`Pay ₹${order.total}`} />
      )}
      {confirmed && (
        <ol className="flex flex-col text-sm">
          {STEPS.map(([key, label], index) => {
            const done = index <= reached;
            const at = key === "new" ? order.paid_at && order.channel !== "cod" ? order.paid_at : order.created_at : order.history[key];
            return (
              <li key={key} aria-current={index === reached ? "step" : undefined}
                className={`border-l-4 pl-4 pb-5 last:pb-0 ${done ? "border-[#506D41]" : "border-[#D9CFBF] text-[#6B6157]"}`}>
                <span className={done ? "font-semibold" : ""}>{label}</span>
                {done && at && <span className="block text-xs text-[#6B6157]">{time(at)}</span>}
                {key === "shipped" && done && (order.tracking || order.tracking_url) && (
                  <span className="block mt-1">
                    {order.tracking}{order.tracking && order.tracking_url && " · "}
                    {order.tracking_url && <a href={order.tracking_url} target="_blank" rel="noopener noreferrer" className="underline font-semibold">Track with the courier</a>}
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      )}
      <OrderSummary items={order.items} subtotal={order.subtotal} discount={order.discount} delivery={order.delivery} total={order.total} totalLabel="Total" />
      <p className="text-sm text-[#5A5048]">
        {mine ? (
          <>Delivering to {c.name}, {[c.line1, c.line2, c.city, c.state].filter(Boolean).join(", ")} {c.pincode}. Phone {c.phone}.</>
        ) : (
          <>Delivering to {c.name}, {c.city} {c.pincode}. Phone ending {c.phone.slice(-4)}.</>
        )}
        {order.payment_status === "paid" && order.paid_at && <><br />{PAYMENT[order.channel]}, {time(order.paid_at)}.</>}
      </p>
      <div className="flex flex-wrap items-center gap-3 print:hidden">
        <OrderAgain items={order.items.map(({ productId, quantity }) => ({ productId, quantity }))} />
        {confirmed && <PrintButton />}
      </div>
      <div className="flex flex-col gap-4 text-sm print:hidden">
        {canCancel && (
          <details className="border border-[#D9CFBF] rounded-2xl p-5">
            <summary className="cursor-pointer font-semibold">Cancel this order</summary>
            <div className="mt-4">
              <ActionForm action={cancelOrder}>
                {id}
                <p className="text-[#5A5048]">You can cancel until we start packing.{order.payment_status === "paid" && " We will refund your full payment."}</p>
                {phone}
                <button className={small}>Yes, cancel my order</button>
              </ActionForm>
            </div>
          </details>
        )}
        {!order.user_id && (user ? (
          <details className="border border-[#D9CFBF] rounded-2xl p-5">
            <summary className="cursor-pointer font-semibold">Save this order to my account</summary>
            <div className="mt-4"><ActionForm action={claimOrder}>{id}{phone}<button className={small}>Save to my account</button></ActionForm></div>
          </details>
        ) : (
          <p className="text-[#5A5048]">
            <Link href={`/account/signup?next=/order/${order.id}`} className="underline">Create an account</Link> or <Link href={`/account/login?next=/order/${order.id}`} className="underline">log in</Link> to keep this order with your others. You can also save this page&apos;s link, or use Track your order.
          </p>
        ))}
        <p className="text-[#5A5048]">Something wrong? <Link href="/policies/contact" className="underline">Contact us</Link> and mention {order.number}.</p>
      </div>
    </main>
  );
}
