"use client";

import Link from "next/link";
import { Calendar, Languages, ShoppingBag } from "lucide-react";
import React, { useState } from "react";
import { ProductPhoto } from "@/components/ProductPhoto";
import { useKhaadyam } from "@/context/KhaadyamContext";
import { FOOD_FAMILIES, Product } from "@/data/catalog";

export function ProductCard({ prod, onAdded }: { prod: Product; onAdded: (message: string) => void }) {
  const { lang, addToPlate, addToCustomList, customList, setActiveProductModal, isSoldOut } = useKhaadyam();
  const [variantId, setVariantId] = useState(prod.variants[0].id);
  const [noteOverride, setNoteOverride] = useState<"en" | "kn" | null>(null);

  const kn = lang === "kn";
  const noteLang = noteOverride ?? lang;
  const variant = prod.variants.find((v) => v.id === variantId) ?? prod.variants[0];
  const family = FOOD_FAMILIES.find((f) => f.id === prod.familyId);
  const soldOut = isSoldOut(prod.id);
  const title = kn ? prod.kannadaTitle : prod.title;
  const inMonthly = customList.find((item) => item.variant.id === variant.id)?.quantity;

  return (
    <article className="bg-[#FBF8F2] border border-[#E2D9CA] rounded-2xl flex flex-col hover:shadow-md transition-smooth overflow-hidden">
      <button
        type="button"
        onClick={() => setActiveProductModal(prod)}
        aria-label={`${kn ? "ವಿವರ ನೋಡಿ" : "Quick view"}: ${title}`}
        className="relative w-full h-44 bg-gradient-to-br from-[#F5EDE3] via-[#EFE5D8] to-[#E5D7C6] border-b border-[#D9CFBF]/70 cursor-pointer"
      >
        <ProductPhoto product={prod} lang={lang} sizes="(min-width: 1024px) 400px, (min-width: 768px) 50vw, 100vw" />
        <span
          className="absolute top-3 left-3 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#FAF9F5]/95 border border-[#D9CFBF]/80"
          style={{ color: prod.accentColor }}
        >
          {kn ? family?.kannadaName : family?.name}
        </span>
        {soldOut && (
          <span className="absolute top-3 right-3 text-[10px] font-bold px-2.5 py-1 rounded-full bg-[#1D1A17] text-white">
            {kn ? "ಖಾಲಿಯಾಗಿದೆ" : "Sold out"}
          </span>
        )}
      </button>

      <div className="p-5 sm:p-6 flex flex-col justify-between flex-1 gap-5">
        <div>
          <h3 className="font-serif-brand text-2xl text-[#1D1A17]">
            <Link href={`/product/${prod.slug}`} className="hover:text-[#5F252D] transition-smooth">{title}</Link>
          </h3>
          {!kn && prod.tagline && <p className="text-xs text-[#5A5048] mt-1 italic">{prod.tagline}</p>}

          <div className="mt-4 p-3.5 bg-[#FAF6EE] border border-[#E2D7C3] rounded-xl">
            <div className="flex items-center justify-between text-xs font-semibold text-[#5F252D] mb-1">
              <span>{noteLang === "kn" ? "ಅಮ್ಮನ ಮಾತು" : "Amma's note"}</span>
              <button
                type="button"
                onClick={() => setNoteOverride(noteLang === "kn" ? "en" : "kn")}
                className="text-[10px] px-2 py-0.5 rounded-full border border-[#D9CFBF] bg-[#FAF9F5] text-[#5A5048] hover:text-[#5F252D] flex items-center gap-1 cursor-pointer"
              >
                <Languages className="w-2.5 h-2.5" />
                {noteLang === "kn" ? "English" : "ಕನ್ನಡ"}
              </button>
            </div>
            <p className={noteLang === "kn" ? "font-kannada text-sm leading-[1.65] text-[#2C241E]" : "text-[13px] leading-relaxed text-[#3D352E] italic"}>
              {noteLang === "kn" ? prod.ammaNote : prod.ammaNoteEn}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-3 pt-3 border-t border-[#E9DFCE]/80">
          {prod.variants.length > 1 ? (
            <div className="flex gap-2">
              {prod.variants.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  aria-pressed={v.id === variant.id}
                  onClick={() => setVariantId(v.id)}
                  className={`flex-1 py-2 rounded-xl text-xs font-semibold border cursor-pointer ${
                    v.id === variant.id ? "bg-[#5F252D] text-[#F4EFE6] border-[#5F252D]" : "bg-[#FAF9F5] text-[#5A5048] border-[#D9CFBF]"
                  }`}
                >
                  {v.weight}
                </button>
              ))}
            </div>
          ) : (
            <span className="text-xs text-[#5A5048]">{kn ? "ಪ್ಯಾಕ್" : "Pack"}: <strong>{variant.weight}</strong></span>
          )}

          <button
            type="button"
            disabled={soldOut}
            onClick={() => {
              addToPlate(prod, variant);
              onAdded(kn ? `${title} ತಟ್ಟೆಗೆ ಸೇರಿಸಲಾಗಿದೆ!` : `Added ${title} to your plate`);
            }}
            className="w-full bg-[#5F252D] hover:bg-[#461920] disabled:bg-[#A89C8E] disabled:cursor-not-allowed text-[#F4EFE6] py-3.5 px-4 rounded-xl text-sm font-semibold transition-smooth flex items-center justify-between cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <ShoppingBag className="w-4 h-4" />
              {soldOut ? (kn ? "ಖಾಲಿಯಾಗಿದೆ" : "Sold out") : kn ? "ತಟ್ಟೆಗೆ ಹಾಕಿ" : "Add to plate"}
            </span>
            <span className="font-serif-brand text-lg">₹{variant.price}</span>
          </button>
          {!soldOut && (
            <button
              type="button"
              onClick={() => {
                addToCustomList(prod, variant);
                onAdded(kn ? `${title} ತಿಂಗಳ ಪಟ್ಟಿಗೆ ಸೇರಿಸಲಾಗಿದೆ!` : `Added ${title} to your monthly list`);
              }}
              className="py-1 text-xs text-[#5F252D] font-medium flex items-center justify-center gap-1.5 cursor-pointer underline underline-offset-4 decoration-[#5F252D]/30 hover:decoration-[#5F252D]"
            >
              <Calendar className="w-3.5 h-3.5" />
              {inMonthly
                ? kn ? `ತಿಂಗಳ ಪಟ್ಟಿಯಲ್ಲಿದೆ (${inMonthly}) · ಇನ್ನೊಂದು` : `In monthly list (${inMonthly}) · add another`
                : kn ? "ತಿಂಗಳ ಪಟ್ಟಿಗೆ ಸೇರಿಸಿ" : "Add to monthly list"}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
