"use client";

import React from "react";
import { Bowl, PLATE_HOLDS, ServingPlate } from "@/components/ServingPlate";
import { Carrying, House, Jars, line, Standing } from "@/components/WallArt";
import { useKhaadyam } from "@/context/KhaadyamContext";
import type { BothDates } from "@/lib/dates";
import type { OrderItem } from "@/lib/orders";

// Shared by the checkout, the order pages and the list of orders.

const STEPS: [string, string][] = [["Received", "ಬಂದಿದೆ"], ["Packed", "ಪ್ಯಾಕ್"], ["On its way", "ದಾರಿಯಲ್ಲಿ"], ["Delivered", "ತಲುಪಿದೆ"]];

/** The short names from `orderLabel`, as shown to customers. */
export const ORDER_LABELS: Record<string, [string, string]> = {
  refunded: ["Refunded", "ಹಣ ಮರಳಿಸಲಾಗಿದೆ"],
  "cancelled, refund due": ["Cancelled, refund due", "ರದ್ದಾಗಿದೆ, ಹಣ ಮರಳಿ ಬರಲಿದೆ"],
  cancelled: ["Cancelled", "ರದ್ದಾಗಿದೆ"],
  confirmed: ["Confirmed", "ಖಚಿತವಾಗಿದೆ"],
  "pay on delivery": ["Order placed", "ಆರ್ಡರ್ ಬಂದಿದೆ"],
  "payment not received": ["Payment not received", "ಹಣ ಬಂದಿಲ್ಲ"],
  packed: ["Packed", "ಪ್ಯಾಕ್ ಆಗಿದೆ"],
  "on its way": ["On its way", "ದಾರಿಯಲ್ಲಿದೆ"],
  delivered: ["Delivered", "ತಲುಪಿದೆ"],
};

/** A plan is saved with its English name. This finds the Kannada one. */
export function usePlanName() {
  const { catalog, lang } = useKhaadyam();
  return (name: string) => {
    if (lang !== "kn") return name;
    if (name === "Your own list") return "ನಿಮ್ಮದೇ ಪಟ್ಟಿ";
    return catalog.boxes.find((box) => box.title === name)?.kannadaTitle ?? catalog.families.find(({ family }) => `${family.name} family` === name)?.family.kannadaName ?? name;
  };
}

export function useItemName() {
  const { catalog, lang } = useKhaadyam();
  return (item: Pick<OrderItem, "productId" | "title">) => (lang === "kn" && catalog.getProduct(item.productId)?.kannadaTitle) || item.title;
}

/** A brass plate with a bowl for each item. */
export function ItemsPlate({ items, className, still }: { items: Pick<OrderItem, "productId">[]; className: string; still?: boolean }) {
  const { catalog, openProduct, lang } = useKhaadyam();
  const products = items.flatMap((item) => catalog.getProduct(item.productId) ?? []).slice(0, PLATE_HOLDS);
  return <ServingPlate products={products} label={(p) => (lang === "kn" ? p.kannadaTitle : p.title)} onOpen={openProduct} className={className} still={still} />;
}

/** The parcel is carried from the kitchen to the customer's house. Set --wall to the colour behind it. */
export function Journey({ step, dates }: { step: number; dates?: (BothDates | null)[] }) {
  const kn = useKhaadyam().lang === "kn";
  const at = [75, 225, 375, 525];
  return (
    <div>
      <svg viewBox="0 -132 600 148" aria-hidden className="w-full">
        <Jars x={22} count={1} />
        <House x={535} />
        {step === 0 && <Standing x={88}><path d="M12-75L28-64 38-56M-12-75L4-60 34-50" {...line} /><path d="M28-54H50V-36H28Z" /></Standing>}
        {(step === 1 || step === 2) && <Carrying x={at[step]} />}
        {step === 3 && <Standing x={462}><path d="M12-75L24-62 14-70M-12-75L4-60 15-70" {...line} /></Standing>}
        <path d="M75 8H525" {...line} strokeDasharray="0.1 9" opacity=".55" />
        {step > 0 && <path d={`M75 8H${at[step]}`} {...line} strokeWidth={4} />}
        {at.map((x, i) => <circle key={x} cx={x} cy="8" r="6.5" fill={i <= step ? "currentColor" : "var(--wall)"} stroke="currentColor" strokeWidth="2.5" />)}
      </svg>
      <ol className="mt-1.5 grid grid-cols-4 text-center text-sm sm:text-base leading-tight">
        {STEPS.map(([english, kannada], i) => (
          <li key={english} aria-current={i === step ? "step" : undefined} className={i === step ? "font-semibold" : "opacity-80"}>
            {kn ? kannada : english}
            {i <= step && dates?.[i] && <span className="block mt-0.5 text-sm font-normal">{kn ? dates[i].kn : dates[i].en}</span>}
          </li>
        ))}
      </ol>
    </div>
  );
}

/** The items with their bowls, then the sums. */
export function OrderSummary({ items, subtotal, discount, delivery, total, monthly }: { items: OrderItem[]; subtotal: number; discount: number; delivery: number; total: number; monthly?: boolean }) {
  const { catalog, lang } = useKhaadyam();
  const name = useItemName();
  const kn = lang === "kn";
  const row = "flex justify-between gap-4";
  return (
    <div className="text-base">
      <ul>
        {items.map((item) => {
          const product = catalog.getProduct(item.productId);
          return (
            <li key={item.variantId} className="py-2.5 flex items-center gap-4">
              {product ? <Bowl product={product} className="w-14 h-14" /> : <span className="shrink-0 w-14 h-14 rounded-full bg-[#E2D6C0]" />}
              <span className="flex-1 min-w-0 leading-snug">
                <span className="block text-lg font-medium">{name(item)}</span>
                <span className="block text-[#5A5048]">{item.quantity} × {item.weight}</span>
              </span>
              <span className="text-lg tabular-nums">₹{item.price * item.quantity}</span>
            </li>
          );
        })}
      </ul>
      <dl className="mt-2 pt-4 border-t border-[#CDBFA8] flex flex-col gap-1">
        <div className={row}><dt>{kn ? "ಪದಾರ್ಥಗಳು" : "Food"}</dt><dd className="tabular-nums">₹{subtotal}</dd></div>
        {discount > 0 && <div className={`${row} text-[#3F5524]`}><dt>{kn ? "ಉಳಿತಾಯ" : "You save"}</dt><dd className="tabular-nums">−₹{discount}</dd></div>}
        <div className={row}><dt>{kn ? "ವಿತರಣೆ" : "Delivery"}</dt><dd className="tabular-nums">{delivery ? `₹${delivery}` : kn ? "ಉಚಿತ" : "Free"}</dd></div>
        <div className={`${row} mt-2 items-end font-semibold`}><dt className="text-lg">{monthly ? (kn ? "ಪ್ರತಿ ತಿಂಗಳು" : "Every month") : kn ? "ಒಟ್ಟು" : "Total"}</dt><dd className="text-3xl leading-none tabular-nums">₹{total}</dd></div>
      </dl>
    </div>
  );
}
