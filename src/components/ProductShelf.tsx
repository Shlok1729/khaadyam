"use client";

import Image from "next/image";
import React from "react";
import { ProductCard } from "@/components/ProductCard";
import { PictureNote } from "@/components/ProductPhoto";
import { useKhaadyam } from "@/context/KhaadyamContext";
import { FOOD_FAMILIES, Product } from "@/data/catalog";

/** Picks one food family, or "all" where that is offered. */
export function FamilyPicker({ value, onChange, offerAll }: { value: string; onChange: (familyId: string) => void; offerAll?: boolean }) {
  const kn = useKhaadyam().lang === "kn";
  const options = [...(offerAll ? [{ id: "all", name: "All", kannadaName: "ಎಲ್ಲಾ" }] : []), ...FOOD_FAMILIES];
  return (
    <div className="flex gap-2 md:gap-3 overflow-x-auto scrollbar-none -mx-4 px-4 md:mx-0 md:px-0 pb-1">
      {options.map((family) => (
        <button
          key={family.id}
          type="button"
          aria-pressed={value === family.id}
          onClick={() => onChange(family.id)}
          className={`shrink-0 h-12 pr-5 rounded-full text-sm font-medium whitespace-nowrap transition-smooth cursor-pointer flex items-center gap-2 ${family.id === "all" ? "pl-5" : "pl-1.5"} ${
            value === family.id ? "bg-[#5F252D] text-[#F4EFE6]" : "bg-[#EFE5D6] text-[#3D352E] hover:bg-[#E5D8C4]"
          }`}
        >
          {family.id !== "all" && (
            <span className="relative w-9 h-9 rounded-full overflow-hidden">
              <Image src={`/thali/${family.id}.webp`} alt="" fill sizes="54px" className="scale-[1.45]" />
            </span>
          )}
          {kn ? family.kannadaName : family.name}
        </button>
      ))}
    </div>
  );
}

/** Product cards under a heading for each family. With `swipe`, phones show each family as one sideways row. */
export function ProductShelf({ products, onAdded, swipe }: { products: Product[]; onAdded: (message: string) => void; swipe?: boolean }) {
  const kn = useKhaadyam().lang === "kn";
  return (
    <div className="flex flex-col gap-14 md:gap-20">
      {FOOD_FAMILIES.map((family) => {
        const items = products.filter((product) => product.familyId === family.id);
        if (!items.length) return null;
        return (
          <div key={family.id} className="flex flex-col gap-5 md:gap-7">
            <div>
              <h3 className={`text-2xl md:text-4xl text-[#5F252D] ${kn ? "font-kannada" : "font-serif-brand"}`}>{kn ? family.kannadaName : family.name}</h3>
              <p className="text-sm md:text-base text-[#5A5048] mt-1">{kn ? family.kannadaDescription : family.description}</p>
            </div>
            <div
              className={`md:grid md:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-9 md:gap-x-6 ${
                swipe ? "flex overflow-x-auto md:overflow-visible snap-x scroll-px-4 scrollbar-none -mx-4 px-4 md:mx-0 md:px-0 max-md:*:w-[60%] max-md:*:shrink-0 max-md:*:snap-start" : "grid grid-cols-2"
              }`}
            >
              {items.map((product) => <ProductCard key={product.id} prod={product} onAdded={onAdded} />)}
            </div>
          </div>
        );
      })}
      <PictureNote products={products} />
    </div>
  );
}
