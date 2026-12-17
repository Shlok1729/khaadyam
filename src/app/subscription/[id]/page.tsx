import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { OrderSummary } from "@/components/OrderSummary";
import { ActionForm } from "@/components/ActionForm";
import { PayButton } from "@/components/PayButton";
import { getUser } from "@/lib/account";
import { query } from "@/lib/db";
import { getSubscriptionRecord, Order, refreshSubscription } from "@/lib/orders";
import { paymentsEnabled, publicKey } from "@/lib/razorpay";

import { changeMyBox } from "./actions";

export const metadata: Metadata = { title: "Your monthly box", robots: { index: false }, referrer: "no-referrer" };

const STATUS: Record<string, [string, string]> = {
  created: ["Payment not set up yet", "If you have just paid, refresh this page in a minute. Otherwise you can finish below."],
  authenticated: ["Your monthly box is set up", "We will start packing as soon as the first payment arrives."],
  active: ["ಧನ್ಯವಾದ! Your monthly box is active", "A new box is packed after each monthly payment."],
  pending: ["A payment did not go through", "Razorpay will try again. Check the message from your bank."],
  halted: ["Your monthly box is on hold", "Several payments failed. Contact us to restart it."],
  paused: ["Your monthly box is paused", "No payments are taken while it is paused."],
  cancelled: ["Your monthly box was cancelled", "No more payments will be taken."],
  completed: ["Your monthly box is complete", "Thank you for eating with us. Start a new one any time."],
  expired: ["This setup link has expired", "Start again from the monthly box page."],
};

export default async function SubscriptionPage({ params }: PageProps<"/subscription/[id]">) {
  const found = await getSubscriptionRecord((await params).id);
  if (!found) notFound();
  const sub = await refreshSubscription(found);
  const user = await getUser();
  const mine = Boolean(user && sub.user_id === user.id);
  const ended = ["created", "cancelled", "completed", "expired"].includes(sub.status);
  const small = "border border-[#5F252D] text-[#5F252D] hover:bg-[#E9DFCE] disabled:opacity-60 px-5 py-2.5 rounded-full text-xs font-semibold cursor-pointer";
  const boxes = await query<Order>("SELECT * FROM orders WHERE subscription_id = $1 ORDER BY created_at", [sub.id]);
  const [title, message] = STATUS[sub.status] ?? ["Your monthly box", ""];
  return (
    <main className="w-full max-w-2xl mx-auto px-4 py-14 flex flex-col gap-6">
      <div>
        <p className="text-sm text-[#6B6157]">{sub.plan_name} · {sub.number}</p>
        <h1 className="font-serif-brand text-3xl md:text-4xl mt-1">{title}</h1>
        <p className="text-[#5A5048] mt-2">{message}</p>
      </div>
      {sub.status === "created" && paymentsEnabled() && (
        <PayButton mode="subscription" id={sub.id} publicKey={publicKey()} razorpayId={sub.razorpay_subscription_id} label={`Set up ₹${sub.monthly_total} a month`} />
      )}
      <OrderSummary items={sub.items} subtotal={sub.subtotal} discount={sub.discount} delivery={sub.delivery} total={sub.monthly_total} totalLabel="Every month" />
      <section>
        <h2 className="font-serif-brand text-xl mb-2">Boxes ({boxes.length} of {sub.tenure})</h2>
        {boxes.length === 0 && <p className="text-sm text-[#5A5048]">Your first box appears here after the first payment.</p>}
        <ul className="text-sm flex flex-col gap-1">
          {boxes.map((box, index) => (
            <li key={box.id}>
              Box {index + 1}: <Link href={`/order/${box.id}`} className="underline">{box.number}</Link>, {box.status === "new" ? "being packed" : box.status}
            </li>
          ))}
        </ul>
      </section>
      {mine && !ended && (
        <section className="flex flex-wrap items-start gap-4">
          {(sub.status === "active" || sub.status === "paused") && (
            <ActionForm action={changeMyBox}>
              <input type="hidden" name="id" value={sub.id} />
              <button name="action" value={sub.status === "active" ? "pause" : "resume"} className={small}>{sub.status === "active" ? "Pause my box" : "Start it again"}</button>
            </ActionForm>
          )}
          <ActionForm action={changeMyBox} confirm="Cancel this monthly box for good? No more payments will be taken.">
            <input type="hidden" name="id" value={sub.id} />
            <button name="action" value="cancel" className={small}>Cancel my box</button>
          </ActionForm>
        </section>
      )}
      {!mine && !ended && <p className="text-sm text-[#5A5048]">To pause or cancel, <Link href="/policies/contact" className="underline">contact us</Link> and mention {sub.number}.</p>}
    </main>
  );
}
