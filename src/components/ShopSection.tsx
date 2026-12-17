"use client";

import React, { useState } from "react";
import { Layers, UtensilsCrossed } from "lucide-react";
import { ProductCard } from "@/components/ProductCard";
import { useToast } from "@/components/Toast";
import { useKhaadyam } from "@/context/KhaadyamContext";
import { FOOD_FAMILIES } from "@/data/catalog";

export function ShopSection() {
  const { shopDoor, setShopDoor, addMealToPlate, isSoldOut, catalog, lang } = useKhaadyam();
  const [selectedFamilyId, setSelectedFamilyId] = useState("all");
  const [toast, showToast] = useToast();

  const filteredProducts =
    selectedFamilyId === "all"
      ? catalog.products
      : catalog.products.filter((p) => p.familyId === selectedFamilyId);

  return (
    <section id="shop" className="w-full py-16 md:py-24 px-4 md:px-8 bg-[#FAF9F5]">
      {toast}

      <div className="max-w-7xl mx-auto flex flex-col gap-10">
        {/* Header & Prominent Two-Door Segmented Switcher */}
        <div className="flex flex-col gap-6 pb-6 border-b border-[#D9CFBF]/70">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="flex flex-col gap-2">
              <h2 className="font-serif-brand text-3xl md:text-5xl text-[#1D1A17] font-normal">
                {lang === "kn" ? "ಏನ್ ಬಡಿಸ್ಲಿ?" : "What shall I serve?"}
              </h2>
              <p className="text-sm md:text-base text-[#5A5048] max-w-xl">
                {lang === "kn"
                  ? "ಗೊತ್ತಾಗುತ್ತಿಲ್ಲವೇ? ಇಡೀ ತಟ್ಟೆಯಿಂದ ಶುರುಮಾಡಿ. ನಿರ್ದಿಷ್ಟ ಪದಾರ್ಥ ಬೇಕೇ? ಎಂಟು ವಿಭಾಗಗಳಿಗೆ ಬದಲಾಯಿಸಿ."
                  : "Not sure what goes where? Start with a curated meal. Know what you want? Switch to the eight families."}
              </p>
            </div>

            {/* Prominent Segmented Tab Switcher */}
            <div className="inline-flex p-1.5 rounded-2xl bg-[#EBDCCF]/80 border border-[#D9CFBF] shadow-xs self-start md:self-auto">
              <button
                type="button"
                onClick={() => setShopDoor("meal")}
                className={`px-5 py-2.5 rounded-xl text-sm font-medium transition-all flex items-center gap-2 cursor-pointer ${
                  shopDoor === "meal"
                    ? "bg-[#5F252D] text-[#F4EFE6] shadow-sm font-semibold"
                    : "text-[#5A5048] hover:text-[#1D1A17] hover:bg-[#FAF9F5]/60"
                }`}
              >
                <UtensilsCrossed className="w-4 h-4 flex-shrink-0" />
                <span>{lang === "kn" ? "ಕ್ಯುರೇಟೆಡ್ ತಟ್ಟೆಗಳು (೬)" : "Curated Meals"}</span>
              </button>

              <button
                type="button"
                onClick={() => setShopDoor("category")}
                className={`px-5 py-2.5 rounded-xl text-sm font-medium transition-all flex items-center gap-2 cursor-pointer ${
                  shopDoor === "category"
                    ? "bg-[#5F252D] text-[#F4EFE6] shadow-sm font-semibold"
                    : "text-[#5A5048] hover:text-[#1D1A17] hover:bg-[#FAF9F5]/60"
                }`}
              >
                <Layers className="w-4 h-4 flex-shrink-0" />
                <span>{lang === "kn" ? "೮ ಆಹಾರ ವಿಭಾಗಗಳು" : "The 8 Food Families"}</span>
              </button>
            </div>
          </div>
        </div>

        {/* DOOR 1: SHOP BY MEAL */}
        {shopDoor === "meal" && (
          <div className="flex flex-col gap-8 animate-in fade-in duration-300">
            <div className="flex items-center justify-between">
              <p className="text-sm text-[#6B6157]">
                {lang === "kn"
                  ? "೬ ಊಟದ ತಟ್ಟೆಗಳು · ಜೊತೆಯಾಗಿ ಹೊಂದುವ ಪದಾರ್ಥಗಳು."
                  : "Six plates of things that go well together. One pack of each item."}
              </p>
              <span className="text-xs bg-[#E9DFCE] text-[#5F252D] px-3 py-1 rounded-full font-medium hidden sm:inline">
                {lang === "kn" ? "ಆಯ್ಕೆಯು ಈ ಫೋನ್‌ನಲ್ಲಿ ಉಳಿದಿದೆ" : "Door preference saved on this phone"}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {catalog.meals.map((meal) => (
                <div
                  key={meal.id}
                  className="bg-[#FBF8F2] border border-[#E2D9CA] rounded-2xl p-6 flex flex-col justify-between gap-6 hover:shadow-md transition-smooth group"
                >
                  {/* Plate Aesthetic Preview */}
                  <div className="h-44 rounded-xl bg-[#EDE5D6] border border-[#D9CFBF]/60 p-5 flex flex-col justify-between relative overflow-hidden">
                    <div className="flex items-center justify-between">
                      <span className="font-serif-brand text-xl text-[#5F252D] font-medium">
                        {lang === "kn" ? meal.kannadaTitle : meal.title}
                      </span>
                      <div className="flex items-center gap-1.5 bg-[#FAF9F5] px-2.5 py-1 rounded-full text-xs font-semibold text-[#1D1A17]">
                        ₹{meal.price} {lang === "kn" ? "ತಟ್ಟೆ" : "the plate"}
                      </div>
                    </div>

                    <div className="flex items-center justify-center my-auto">
                      <div className="w-20 h-20 rounded-full border-4 border-dashed border-[#BFB3A0] flex items-center justify-center bg-[#FAF9F5]/80 shadow-inner group-hover:scale-105 transition-smooth">
                        <span className="font-serif-brand text-2xl text-[#5F252D]">
                          {lang === "kn" ? "ತಟ್ಟೆ" : "Plate"}
                        </span>
                      </div>
                    </div>

                    {/* Color indicators */}
                    <div className="flex items-center justify-between text-xs text-[#6B6157]">
                      <span>{meal.includedProductIds.length} {lang === "kn" ? "ಪದಾರ್ಥಗಳು" : "items included"}</span>
                      <div className="flex items-center gap-1.5">
                        {meal.colors.map((color, idx) => (
                          <span
                            key={idx}
                            className="w-3.5 h-3.5 rounded-full border border-white/60 shadow-xs"
                            style={{ backgroundColor: color }}
                          />
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Meal Info */}
                  <div className="flex flex-col gap-2">
                    <h3 className="font-serif-brand text-2xl text-[#1D1A17] font-normal">
                      {lang === "kn" ? meal.kannadaTitle : meal.title}
                    </h3>
                    <p className="text-sm text-[#5A5048] leading-relaxed">
                      {lang === "kn" ? meal.kannadaDescription : meal.description}
                    </p>
                    <ul className="text-xs text-[#6B6157] flex flex-col gap-0.5">
                      {meal.includedProductIds.map((id) => {
                        const product = catalog.getProduct(id)!;
                        return (
                          <li key={id}>
                            {lang === "kn" ? product.kannadaTitle : product.title} · {product.variants[0].weight}
                          </li>
                        );
                      })}
                    </ul>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-col gap-2.5 pt-2">
                    <button
                      disabled={meal.includedProductIds.some(isSoldOut)}
                      onClick={() => {
                        addMealToPlate(meal);
                        showToast(`Added ${lang === "kn" ? meal.kannadaTitle : meal.title} to plate!`);
                      }}
                      className="w-full bg-[#5F252D] hover:bg-[#461920] disabled:bg-[#A89C8E] disabled:cursor-not-allowed text-[#F4EFE6] py-3 rounded-full text-sm font-medium transition-smooth flex items-center justify-center gap-2 cursor-pointer shadow-xs"
                    >
                      <span>
                        {meal.includedProductIds.some(isSoldOut)
                          ? lang === "kn" ? "ಕೆಲವು ಪದಾರ್ಥ ಖಾಲಿಯಾಗಿದೆ" : "Some items are sold out"
                          : lang === "kn"
                          ? `ತಟ್ಟೆಗೆ ಹಾಕಿ (₹${meal.price})`
                          : `Serve this plate (₹${meal.price})`}
                      </span>
                    </button>

                    <a
                      href="#subscribe"
                      className="text-center text-xs text-[#5F252D] hover:text-[#461920] font-medium py-1 transition-smooth"
                    >
                      {lang === "kn"
                        ? "ಪ್ರತಿ ತಿಂಗಳೂ ಬೇಕೇ? ಚಂದಾದಾರಿಕೆ ನೋಡಿ →"
                        : "Want this every month? See subscriptions →"}
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* DOOR 2: SHOP BY CATEGORY */}
        {shopDoor === "category" && (
          <div className="flex flex-col gap-8 animate-in fade-in duration-300">
            {/* Category Filter Chips (Positioned naturally below the segmented switch) */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
              <button
                onClick={() => setSelectedFamilyId("all")}
                className={`px-4 py-2 rounded-full text-xs md:text-sm font-medium whitespace-nowrap transition-smooth cursor-pointer ${
                  selectedFamilyId === "all"
                    ? "bg-[#5F252D] text-[#F4EFE6] shadow-xs"
                    : "bg-[#FBF8F2] text-[#5A5048] border border-[#D9CFBF] hover:bg-[#E9DFCE]"
                }`}
              >
                {lang === "kn" ? "ಎಲ್ಲಾ ೮ ವಿಭಾಗಗಳು" : "All 8 Families"}
              </button>

              {FOOD_FAMILIES.map((family) => {
                const isSelected = selectedFamilyId === family.id;
                return (
                  <button
                    key={family.id}
                    onClick={() => setSelectedFamilyId(family.id)}
                    className={`px-4 py-2 rounded-full text-xs md:text-sm font-medium whitespace-nowrap transition-smooth cursor-pointer flex items-center gap-2 ${
                      isSelected
                        ? "bg-[#5F252D] text-[#F4EFE6] shadow-xs"
                        : "bg-[#FBF8F2] text-[#5A5048] border border-[#D9CFBF] hover:bg-[#E9DFCE]"
                    }`}
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: family.accentColor }}
                    />
                    <span>{lang === "kn" ? family.kannadaName : family.name}</span>
                  </button>
                );
              })}
            </div>

            {/* Products Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProducts.map((prod) => (
                <ProductCard key={prod.id} prod={prod} onAdded={showToast} />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
