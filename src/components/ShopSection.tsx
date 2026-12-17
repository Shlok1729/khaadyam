"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import React, { useState } from "react";
import { PictureNote } from "@/components/ProductPhoto";
import { FamilyPicker, ProductShelf } from "@/components/ProductShelf";
import { ServingPlate } from "@/components/ServingPlate";
import { useToast } from "@/components/Toast";
import { useKhaadyam } from "@/context/KhaadyamContext";
import { FOOD_FAMILIES } from "@/data/catalog";

// The wall behind each meal, in the order the meals are listed.
const WALLS = ["#3F4B28", "#64230F", "#4A2A18", "#5B1F2A", "#2F4540", "#6E3418"];

export function ShopSection() {
  const { shopDoor, setShopDoor, catalog, lang } = useKhaadyam();
  const [familyId, setFamilyId] = useState(FOOD_FAMILIES[0].id);
  const [toast, showToast] = useToast();
  const kn = lang === "kn";

  return (
    <section id="shop" className="w-full py-16 md:py-24 px-4 md:px-8 bg-[#FAF9F5]">
      {toast}
      <div className="max-w-7xl mx-auto flex flex-col gap-8 md:gap-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="flex flex-col gap-3">
            <h2 className={`text-4xl md:text-6xl text-[#1D1A17] ${kn ? "font-kannada" : "font-serif-brand"}`}>{kn ? "ಏನ್ ಬಡಿಸ್ಲಿ?" : "What shall I serve?"}</h2>
            <p className="text-base md:text-lg text-[#5A5048] max-w-xl">
              {kn
                ? "ಗೊತ್ತಾಗುತ್ತಿಲ್ಲವೇ? ಇಡೀ ತಟ್ಟೆಯಿಂದ ಶುರುಮಾಡಿ. ನಿರ್ದಿಷ್ಟ ಪದಾರ್ಥ ಬೇಕೇ? ಎಂಟು ವಿಭಾಗಗಳಿಗೆ ಬದಲಾಯಿಸಿ."
                : "Not sure what goes where? Start with a whole meal. Know what you want? Switch to the eight families."}
            </p>
          </div>
          <div className="grid grid-cols-2 p-1 rounded-full bg-[#EFE5D6] shrink-0">
            {([["meal", "Whole meals", "ಇಡೀ ತಟ್ಟೆಗಳು"], ["category", "The 8 families", "೮ ವಿಭಾಗಗಳು"]] as const).map(([door, name, nameKn]) => (
              <button
                key={door}
                type="button"
                aria-pressed={shopDoor === door}
                onClick={() => setShopDoor(door)}
                className={`h-12 px-5 md:px-7 rounded-full text-sm md:text-base font-semibold whitespace-nowrap transition-smooth cursor-pointer ${shopDoor === door ? "bg-[#5F252D] text-[#F4EFE6]" : "text-[#5A5048] hover:text-[#1D1A17]"}`}
              >
                {kn ? nameKn : name}
              </button>
            ))}
          </div>
        </div>

        {shopDoor === "meal" ? (
          <Meals onAdded={showToast} />
        ) : (
          <div className="flex flex-col gap-10">
            <FamilyPicker value={familyId} onChange={setFamilyId} />
            {/* One family at a time keeps the home page short. The pantry page has everything. */}
            <ProductShelf key={familyId} swipe products={catalog.products.filter((p) => p.familyId === familyId)} onAdded={showToast} />
            <Link
              href="/pantry"
              className="group self-stretch sm:self-center h-14 px-8 rounded-full border-2 border-[#5F252D] text-[#5F252D] hover:bg-[#5F252D] hover:text-[#F4EFE6] text-base font-semibold transition-smooth flex items-center justify-center gap-2"
            >
              {kn ? `ಎಲ್ಲಾ ${catalog.products.length} ಪದಾರ್ಥಗಳನ್ನು ನೋಡಿ` : `See all ${catalog.products.length} products`}
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}

/** The meals by name, with the chosen one served on a plate beside them. */
function Meals({ onAdded }: { onAdded: (message: string) => void }) {
  const { addMealToPlate, isSoldOut, catalog, lang, setActiveProductModal } = useKhaadyam();
  const [mealId, setMealId] = useState(catalog.meals[0]?.id);
  const kn = lang === "kn";
  const index = Math.max(0, catalog.meals.findIndex((m) => m.id === mealId));
  const meal = catalog.meals[index];
  if (!meal) return null;

  const products = meal.includedProductIds.map((id) => catalog.getProduct(id)!);
  const soldOut = products.some((p) => isSoldOut(p.id));
  const serif = kn ? "font-kannada" : "font-serif-brand";

  return (
    <div className="flex flex-col gap-6">
      <div className="grid lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)] gap-5 lg:gap-12">
        {/* Names slide sideways on phones and stack beside the plate on wide screens */}
        <div className="flex lg:flex-col gap-2 lg:gap-0 lg:justify-between overflow-x-auto scrollbar-none -mx-4 px-4 lg:mx-0 lg:px-0">
          {catalog.meals.map((m) => {
            const on = m.id === meal.id;
            return (
              <button
                key={m.id}
                type="button"
                aria-pressed={on}
                onClick={(event) => {
                  setMealId(m.id);
                  const strip = event.currentTarget.parentElement!;
                  strip.scrollTo({ left: event.currentTarget.offsetLeft - strip.offsetLeft - 16, behavior: "smooth" });
                }}
                className={`shrink-0 text-left cursor-pointer transition-smooth rounded-full px-5 h-12 lg:h-auto lg:flex-1 lg:rounded-none lg:px-0 lg:py-4 lg:border-b lg:last:border-0 border-[#D9CFBF] lg:flex lg:flex-col lg:justify-center lg:bg-transparent ${
                  on ? "bg-[#5F252D] text-[#F4EFE6] lg:text-[#5F252D]" : "bg-[#EFE5D6] text-[#3D352E] lg:text-[#6B6157] lg:hover:text-[#1D1A17]"
                }`}
              >
                <span className="flex items-baseline justify-between gap-4">
                  <span className={`whitespace-nowrap text-base transition-[font-size] duration-300 ${serif} ${on ? "lg:text-4xl" : "lg:text-[1.7rem]"}`}>{kn ? m.kannadaTitle : m.title}</span>
                  <span className="hidden lg:inline text-lg font-medium">₹{m.price}</span>
                </span>
                {on && <span className="hidden lg:block mt-1.5 text-base text-[#5A5048]">{kn ? m.kannadaDescription : m.description}</span>}
              </button>
            );
          })}
        </div>

        <div className="wall rounded-3xl overflow-hidden text-[#FFF6E4] transition-[background-color] p-5 pt-8 md:p-10 flex flex-col gap-7 md:gap-9" style={{ "--wall": WALLS[index % WALLS.length] } as React.CSSProperties}>
          <ServingPlate
            key={meal.id}
            products={products}
            label={(p) => (kn ? p.kannadaTitle : p.title)}
            onOpen={setActiveProductModal}
            className="z-10 w-[88%] max-w-[27rem] mx-auto"
          />
          <div className="relative z-10 flex flex-col gap-5" aria-live="polite">
            <div className="lg:hidden">
              <h3 className={`text-3xl ${serif}`}>{kn ? meal.kannadaTitle : meal.title}</h3>
              <p className="mt-1 text-base">{kn ? meal.kannadaDescription : meal.description}</p>
            </div>
            <ul className="grid sm:grid-cols-2 gap-x-10">
              {products.map((p) => (
                <li key={p.id}>
                  <button type="button" onClick={() => setActiveProductModal(p)} className="w-full min-h-11 py-2 flex items-baseline justify-between gap-3 text-left border-b border-[#FFF6E4]/25 cursor-pointer hover:border-[#FFCF70]">
                    <span className="font-medium">{kn ? p.kannadaTitle : p.title}</span>
                    <span className="text-sm whitespace-nowrap">{p.variants[0].weight} · ₹{p.variants[0].price}</span>
                  </button>
                </li>
              ))}
            </ul>
            <button
              type="button"
              disabled={soldOut}
              onClick={() => {
                addMealToPlate(meal);
                onAdded(kn ? `${meal.kannadaTitle} ತಟ್ಟೆಗೆ ಸೇರಿಸಲಾಗಿದೆ!` : `Added ${meal.title} to your plate`);
              }}
              className="self-stretch sm:self-start h-14 px-8 rounded-full bg-[#FFCF70] hover:bg-[#FFDD95] disabled:bg-[#D9CFBF] disabled:cursor-not-allowed text-[#4A1A0C] text-base font-semibold transition-smooth cursor-pointer"
            >
              {soldOut ? (kn ? "ಕೆಲವು ಪದಾರ್ಥ ಖಾಲಿಯಾಗಿದೆ" : "Some items are sold out") : kn ? `ಈ ತಟ್ಟೆ ಬಡಿಸಿ · ₹${meal.price}` : `Serve this plate · ₹${meal.price}`}
            </button>
          </div>
        </div>
      </div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <a href="#subscribe" className="text-sm md:text-base font-medium text-[#5F252D] underline underline-offset-4 decoration-[#5F252D]/30 hover:decoration-[#5F252D]">
          {kn ? "ಪ್ರತಿ ತಿಂಗಳೂ ಬೇಕೇ? ತಿಂಗಳ ಪೆಟ್ಟಿಗೆ ನೋಡಿ" : "Want this every month? See the monthly box"}
        </a>
        <PictureNote products={products} />
      </div>
    </div>
  );
}
