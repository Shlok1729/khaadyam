"use client";

import Link from "next/link";
import { CalendarPlus, Plus } from "lucide-react";
import React from "react";
import { ProductPhoto } from "@/components/ProductPhoto";
import { useKhaadyam } from "@/context/KhaadyamContext";
import { Product } from "@/data/catalog";

/**
 * A small card. Amma's note and the rest are in the quick view and on the product page.
 * worded: on phones the monthly box button says what it does, below Add to plate, since a phone cannot hover for its title.
 */
export function ProductCard({ prod, onAdded, className = "", worded }: { prod: Product; onAdded: (message: string) => void; className?: string; worded?: boolean }) {
  const { lang, addToPlate, addToCustomList, customList, openProduct, isSoldOut } = useKhaadyam();
  const kn = lang === "kn";
  const variant = prod.variants[0];
  const soldOut = isSoldOut(prod.id);
  const title = kn ? prod.kannadaTitle : prod.title;
  const inMonthly = customList.find((item) => item.variant.id === variant.id)?.quantity;
  const monthlyLabel = kn ? "ತಿಂಗಳ ಪೆಟ್ಟಿಗೆಗೆ ಸೇರಿಸಿ" : "Add to monthly box";

  return (
    <article className={`group flex flex-col gap-3 ${className}`}>
      <button
        type="button"
        onClick={(event) => openProduct(prod, event.currentTarget)}
        aria-label={`${kn ? "ವಿವರ ನೋಡಿ" : "Quick view"}: ${title}`}
        className="relative w-full aspect-square rounded-2xl overflow-hidden bg-[#EFE5D6] cursor-pointer"
      >
        <span className="absolute inset-0 transition-transform duration-500 ease-out group-hover:scale-105">
          <ProductPhoto product={prod} sizes="(min-width: 1024px) 300px, (min-width: 768px) 33vw, 50vw" />
        </span>
        {soldOut && (
          <span className="absolute inset-0 bg-[#FAF9F5]/70 flex items-center justify-center text-sm font-semibold text-[#5F252D]">
            {kn ? "ಖಾಲಿಯಾಗಿದೆ" : "Sold out"}
          </span>
        )}
      </button>

      <div className="flex flex-col flex-1 gap-1">
        <h3 className={`text-lg md:text-xl leading-snug text-[#1D1A17] ${kn ? "font-kannada" : "font-serif-brand"}`}>
          <Link href={`/product/${prod.slug}`} className="hover:text-[#5F252D] transition-smooth">{title}</Link>
        </h3>
        {!kn && prod.tagline && <p className="hidden sm:block text-sm text-[#5A5048] leading-snug">{prod.tagline}</p>}
        <p className="mt-auto pt-1 text-base text-[#1D1A17]">
          <strong className="font-semibold">₹{variant.price}</strong> <span className="text-sm text-[#6B6157]">/ {variant.weight}</span>
        </p>
      </div>

      <div className={`flex gap-2 ${worded ? "max-md:flex-col" : ""}`}>
        <button
          type="button"
          disabled={soldOut}
          aria-label={`${kn ? "ತಟ್ಟೆಗೆ ಹಾಕಿ" : "Add to plate"}: ${title}`}
          onClick={() => {
            addToPlate(prod, variant);
            onAdded(kn ? `${title} ತಟ್ಟೆಗೆ ಸೇರಿಸಲಾಗಿದೆ!` : `Added ${title} to your plate`);
          }}
          className={`flex-1 h-11 rounded-full bg-[#5F252D] hover:bg-[#461920] disabled:bg-[#A89C8E] disabled:cursor-not-allowed text-[#F4EFE6] text-sm font-semibold transition-smooth flex items-center justify-center gap-1.5 cursor-pointer ${worded ? "max-md:flex-none" : ""}`}
        >
          {!soldOut && <Plus className="w-4 h-4 shrink-0" />}
          {soldOut ? (kn ? "ಖಾಲಿಯಾಗಿದೆ" : "Sold out") : kn ? "ತಟ್ಟೆಗೆ ಹಾಕಿ" : "Add to plate"}
        </button>
        {!soldOut && (
          <button
            type="button"
            title={monthlyLabel}
            aria-label={`${monthlyLabel}: ${title}${inMonthly ? ` (${inMonthly})` : ""}`}
            onClick={() => {
              addToCustomList(prod, variant);
              onAdded(kn ? `${title} ತಿಂಗಳ ಪೆಟ್ಟಿಗೆಗೆ ಸೇರಿಸಲಾಗಿದೆ!` : `Added ${title} to your monthly box`);
            }}
            className={`relative w-11 h-11 shrink-0 rounded-full border border-[#5F252D]/40 hover:bg-[#E9DFCE] text-[#5F252D] transition-smooth flex items-center justify-center cursor-pointer ${worded ? "max-md:w-full max-md:gap-1.5 max-md:text-sm max-md:font-semibold" : ""}`}
          >
            <CalendarPlus className="w-4.5 h-4.5 shrink-0" />
            {worded && <span className="md:hidden">{kn ? "ತಿಂಗಳ ಪೆಟ್ಟಿಗೆಗೆ" : "Monthly box"}</span>}
            {inMonthly && <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full bg-[#506D41] text-white text-[11px] font-semibold flex items-center justify-center">{inMonthly}</span>}
          </button>
        )}
      </div>
    </article>
  );
}
