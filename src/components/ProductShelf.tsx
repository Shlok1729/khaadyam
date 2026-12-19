"use client";

import Image from "next/image";
import React, { useState } from "react";
import { ProductCard } from "@/components/ProductCard";
import { PictureNote } from "@/components/ProductPhoto";
import { useKhaadyam } from "@/context/KhaadyamContext";
import { FOOD_FAMILIES } from "@/data/catalog";

/** Picks one food family: picture tiles in a grid on phones, a sideways row of chips on wider screens. */
export function FamilyPicker({ value, onChange }: { value: string; onChange: (familyId: string) => void }) {
  const kn = useKhaadyam().lang === "kn";
  return (
    <div className="flex gap-2 md:gap-3 overflow-x-auto scrollbar-none -mx-4 px-4 md:mx-0 md:px-0 pb-1 max-md:grid max-md:grid-cols-4 max-md:gap-y-3 max-md:overflow-visible max-md:mx-0 max-md:px-0 max-md:pb-0">
      {FOOD_FAMILIES.map((family) => (
        <button
          key={family.id}
          type="button"
          aria-pressed={value === family.id}
          onClick={() => onChange(family.id)}
          className={`shrink-0 h-12 pl-1.5 pr-5 rounded-full text-sm font-medium whitespace-nowrap transition-smooth cursor-pointer flex items-center gap-2 max-md:h-auto max-md:min-w-0 max-md:flex-col max-md:justify-start max-md:gap-1.5 max-md:px-1 max-md:pt-2 max-md:pb-2.5 max-md:rounded-2xl max-md:whitespace-normal max-md:text-center max-md:leading-tight ${
            value === family.id ? "bg-[#5F252D] text-[#F4EFE6]" : "bg-[#EFE5D6] text-[#3D352E] hover:bg-[#E5D8C4]"
          }`}
        >
          <span className="relative w-9 h-9 max-md:w-12 max-md:h-12 shrink-0 rounded-full overflow-hidden">
            <Image src={`/thali/${family.id}.webp`} alt="" fill sizes="54px" className="scale-[1.45]" />
          </span>
          {kn ? family.kannadaName : family.name}
        </button>
      ))}
    </div>
  );
}

/** The products of one family. Phones show the first four in two columns, the rest on request. */
const PHONE_FIRST = 4;

export function ProductShelf({ familyId, onAdded }: { familyId: string; onAdded: (message: string) => void }) {
  const { catalog, lang } = useKhaadyam();
  const kn = lang === "kn";
  const family = FOOD_FAMILIES.find((f) => f.id === familyId)!;
  const products = catalog.products.filter((product) => product.familyId === familyId);
  const [all, setAll] = useState(false);
  const more = products.length - PHONE_FIRST;
  return (
    <div className="flex flex-col gap-5 md:gap-7">
      <div>
        <h3 className={`text-2xl md:text-4xl text-[#5F252D] ${kn ? "font-kannada" : "font-serif-brand"}`}>{kn ? family.kannadaName : family.name}</h3>
        <p className="text-sm md:text-base text-[#5A5048] mt-1">{kn ? family.kannadaDescription : family.description}</p>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-8 md:gap-y-9 md:gap-x-6">
        {products.map((product, i) => (
          <ProductCard key={product.id} prod={product} onAdded={onAdded} className={i >= PHONE_FIRST && !all ? "max-md:hidden" : ""} />
        ))}
      </div>
      {more > 0 && !all && (
        <button type="button" onClick={() => setAll(true)} className="md:hidden h-12 rounded-full bg-[#EFE5D6] hover:bg-[#E5D8C4] text-[#5F252D] text-base font-semibold transition-smooth cursor-pointer">
          {kn ? `ಇನ್ನೂ ${more} ${family.kannadaName} ತೋರಿಸಿ` : `Show ${more} more`}
        </button>
      )}
      <PictureNote products={products} className="md:pt-7" />
    </div>
  );
}
