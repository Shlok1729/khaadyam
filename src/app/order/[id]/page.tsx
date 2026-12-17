import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { OrderSummary } from "@/components/OrderSummary";
import { PayButton } from "@/components/PayButton";
import { getOrder, Order, refreshOrder } from "@/lib/orders";
import { paymentsEnabled, publicKey } from "@/lib/razorpay";
import { whatsappLink } from "@/lib/site";

export const metadata: Metadata = { title: "Your order", robots: { index: false }, referrer: "no-referrer" };

const STEPS = { new: "Order received", packed: "Packed", shipped: "On its way", delivered: "Delivered" } as const;

function headline(order: Order) {
  if (order.status === "cancelled") return ["This order was cancelled", order.payment_status === "refunded" ? "Your payment has been refunded." : "Contact us if you have a question about it."];
  if (order.payment_status === "refunded") return ["This order was refunded", "The money goes back to your original payment method."];
  if (order.payment_status === "paid") return ["ಧನ್ಯವಾದ! Your order is confirmed", "We have received your payment and will start packing."];
  if (order.channel === "whatsapp") return ["One step left", "Send us the order on WhatsApp. We will confirm it and take payment there."];
  return ["Payment not received yet", "If you have just paid, refresh this page in a minute. Otherwise you can pay below."];
}

export default async function OrderPage({ params }: PageProps<"/order/[id]">) {
  const found = await getOrder((await params).id);
  if (!found) notFound();
  const order = await refreshOrder(found);
  const [title, message] = headline(order);
  const steps = Object.entries(STEPS);
  const reached = steps.findIndex(([key]) => key === order.status);
  const unpaid = order.payment_status === "pending" || order.payment_status === "failed";
  const open = unpaid && order.status !== "cancelled";
  const whatsapp = whatsappLink(
    `Namaskara! I would like to confirm order ${order.number}:\n${order.items.map((i) => `${i.quantity} x ${i.title} (${i.weight})`).join("\n")}\nTotal: ₹${order.total}`
  );

  return (
    <main className="w-full max-w-2xl mx-auto px-4 py-14 flex flex-col gap-6">
      <div>
        <p className="text-sm text-[#6B6157]">Order {order.number}</p>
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
      {order.payment_status === "paid" && order.status !== "cancelled" && (
        <ol className="grid grid-cols-4 gap-2 text-xs">
          {steps.map(([key, label], index) => (
            <li key={key} aria-current={index === reached ? "step" : undefined}
              className={`border-t-4 pt-2 ${index <= reached ? "border-[#506D41] font-semibold" : "border-[#D9CFBF] text-[#6B6157]"}`}>
              {label}
            </li>
          ))}
        </ol>
      )}
      {order.tracking && <p className="text-sm"><strong>Courier tracking:</strong> {order.tracking}</p>}
      <OrderSummary items={order.items} subtotal={order.subtotal} discount={order.discount} delivery={order.delivery} total={order.total} totalLabel="Total" />
      <p className="text-sm text-[#5A5048]">
        Delivering to {order.customer.name}, {order.customer.city} {order.customer.pincode}. Phone ending {order.customer.phone.slice(-4)}.
      </p>
      <p className="text-xs text-[#6B6157]">Save this page&apos;s link to check your order, or use Track your order with your order number and phone number.</p>
    </main>
  );
}
