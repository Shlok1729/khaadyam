import type { OrderItem } from "@/lib/orders";

export function OrderSummary(props: { items: OrderItem[]; subtotal: number; discount: number; delivery: number; total: number; totalLabel: string }) {
  return (
    <div className="bg-[#FBF8F2] border border-[#E2D9CA] rounded-2xl p-6 text-sm flex flex-col gap-2">
      {props.items.map((item) => (
        <div key={item.variantId} className="flex justify-between gap-4">
          <span>{item.quantity} × {item.title} <span className="text-[#6B6157]">({item.weight})</span></span>
          <span>₹{item.price * item.quantity}</span>
        </div>
      ))}
      <div className="border-t border-[#E2D9CA] pt-2 flex justify-between"><span>Subtotal</span><span>₹{props.subtotal}</span></div>
      {props.discount > 0 && <div className="flex justify-between text-[#506D41]"><span>Saving</span><span>−₹{props.discount}</span></div>}
      <div className="flex justify-between"><span>Delivery</span><span>{props.delivery ? `₹${props.delivery}` : "Free"}</span></div>
      <div className="flex justify-between font-serif-brand text-xl text-[#5F252D]"><span>{props.totalLabel}</span><span>₹{props.total}</span></div>
    </div>
  );
}
