"use client";

import Link from "next/link";
import { CalendarPlus, Minus, Plus } from "lucide-react";
import React, { useState } from "react";
import { useKhaadyam } from "@/context/KhaadyamContext";
import { Product } from "@/data/catalog";
import { MAX_QUANTITY } from "@/lib/pricing";

/** Price, how many, and the two ways to buy. `dark` is for use on a maroon wall. */
export function BuyControls({ product, dark = false, onAdded }: { product: Product; dark?: boolean; onAdded?: () => void }) {
  const { lang, addToPlate, addToCustomList, customList, isSoldOut } = useKhaadyam();
  const [variantId, setVariantId] = useState(product.variants[0].id);
  const [quantity, setQuantity] = useState(1);
  const kn = lang === "kn";
  const variant = product.variants.find((v) => v.id === variantId) ?? product.variants[0];
  const soldOut = isSoldOut(product.id);
  const inMonthly = customList.find((item) => item.variant.id === variant.id)?.quantity;
  const line = dark ? "border-[#FFF6E4]/45" : "border-[#5F252D]/35";
  const stepButton = "w-12 h-full flex items-center justify-center cursor-pointer disabled:opacity-35 disabled:cursor-default";

  return (
    <div className="flex flex-col gap-4">
      <p className="flex items-baseline gap-2.5">
        <strong className="text-3xl md:text-4xl font-semibold">₹{variant.price}</strong>
        {variant.originalPrice && <s className="text-base">₹{variant.originalPrice}</s>}
        <span className={`text-base ${dark ? "" : "text-[#5A5048]"}`}>{kn ? `${variant.weight} ಪ್ಯಾಕ್` : `for a ${variant.weight} pack`}</span>
      </p>

      {product.variants.length > 1 && (
        <div className="flex flex-wrap gap-2">
          {product.variants.map((v) => (
            <button key={v.id} type="button" aria-pressed={v.id === variant.id} onClick={() => setVariantId(v.id)}
              className={`h-12 px-5 rounded-full border text-base font-medium cursor-pointer ${line} ${v.id === variant.id ? (dark ? "bg-[#FFF6E4] text-[#5F252D]" : "bg-[#5F252D] text-[#FFF6E4]") : ""}`}>
              {v.weight}
            </button>
          ))}
        </div>
      )}

      <div className="flex gap-3">
        {!soldOut && (
          <div role="group" aria-label={kn ? "ಎಷ್ಟು ಪ್ಯಾಕ್" : "How many packs"} className={`h-14 shrink-0 flex items-center rounded-full border ${line}`}>
            <button type="button" aria-label={kn ? "ಒಂದು ಕಡಿಮೆ" : "One less"} disabled={quantity <= 1} onClick={() => setQuantity(quantity - 1)} className={stepButton}><Minus className="w-4.5 h-4.5" /></button>
            <span aria-live="polite" className="w-6 text-center text-lg font-semibold tabular-nums">{quantity}</span>
            <button type="button" aria-label={kn ? "ಒಂದು ಹೆಚ್ಚು" : "One more"} disabled={quantity >= MAX_QUANTITY} onClick={() => setQuantity(quantity + 1)} className={stepButton}><Plus className="w-4.5 h-4.5" /></button>
          </div>
        )}
        <button
          type="button"
          disabled={soldOut}
          onClick={() => {
            onAdded?.();
            addToPlate(product, variant, quantity);
          }}
          className={`flex-1 h-14 px-4 rounded-full text-base font-semibold whitespace-nowrap transition-smooth cursor-pointer disabled:bg-[#D9CFBF] disabled:text-[#5A5048] disabled:cursor-not-allowed ${dark ? "bg-[#FFCF70] hover:bg-[#FFDD95] text-[#4A1820]" : "bg-[#5F252D] hover:bg-[#461920] text-[#FFF6E4]"}`}
        >
          {soldOut ? (kn ? "ಖಾಲಿಯಾಗಿದೆ" : "Sold out") : `${kn ? "ತಟ್ಟೆಗೆ ಹಾಕಿ" : "Add to plate"}${quantity > 1 ? ` · ₹${variant.price * quantity}` : ""}`}
        </button>
      </div>

      {!soldOut && (
        <div className="min-h-11 flex flex-wrap items-center gap-x-5 text-base">
          <button type="button" onClick={() => addToCustomList(product, variant, quantity)}
            className={`min-h-11 inline-flex items-center gap-2 font-medium underline underline-offset-4 cursor-pointer ${dark ? "text-[#FFCF70] decoration-[#FFCF70]/40 hover:decoration-[#FFCF70]" : "text-[#5F252D] decoration-[#5F252D]/35 hover:decoration-[#5F252D]"}`}>
            <CalendarPlus aria-hidden className="w-4.5 h-4.5" />
            {kn ? "ತಿಂಗಳ ಪೆಟ್ಟಿಗೆಗೆ ಸೇರಿಸಿ" : "Add to monthly box"}
          </button>
          <span role="status">
            {inMonthly && <Link href="/#subscribe" onClick={onAdded} className="text-sm max-md:text-base max-md:min-h-11 max-md:inline-flex max-md:items-center max-md:underline max-md:decoration-current/40 hover:underline underline-offset-4">{kn ? `ಪೆಟ್ಟಿಗೆಯಲ್ಲಿ ${inMonthly} ಇದೆ` : `${inMonthly} in your box`}</Link>}
          </span>
        </div>
      )}
    </div>
  );
}
