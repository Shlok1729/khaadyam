"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Layers, Minus, Package, Plus, ShieldCheck, SlidersHorizontal, Trash2 } from "lucide-react";
import { ProductPhoto } from "@/components/ProductPhoto";
import { useToast } from "@/components/Toast";
import { useKhaadyam } from "@/context/KhaadyamContext";
import { FOOD_FAMILIES, linesForProducts, Product } from "@/data/catalog";
import { quoteSubscription } from "@/lib/pricing";

// Miniature thumbnail for list item rows
function ItemThumbnail({ product, lang }: { product: Product; lang: string }) {
  return (
    <div className="relative w-11 h-11 rounded-xl overflow-hidden border border-[#D9CFBF] bg-[#FAF9F5] flex-shrink-0">
      <ProductPhoto product={product} lang={lang} sizes="44px" label={false} />
    </div>
  );
}

const QUICK_ADD = ["bengal-gram-chatnipudi", "sambar-powder", "puliogare-mixture", "mango-pickle", "rice-papad"];

export function SubscriptionSection() {
  const {
    customList,
    removeFromCustomList,
    updateCustomListQuantity,
    updateCustomListItemVariant,
    subscriptionTenure,
    setSubscriptionTenure,
    monthlyAmount,
    addToCustomList,
    isSoldOut,
    catalog,
    lang,
  } = useKhaadyam();

  // Active Tab: "builder" | "ready-made" | "category"
  const [activeTab, setActiveTab] = useState<"builder" | "ready-made" | "category">("builder");
  const [toast, showToast] = useToast();

  const monthlyFor = (productIds: string[]) =>
    quoteSubscription(catalog.resolve(linesForProducts(productIds)), subscriptionTenure);
  const customQuote = quoteSubscription(customList, subscriptionTenure);
  const anySoldOut = (productIds: string[]) => productIds.some(isSoldOut);
  const names = (productIds: string[]) =>
    productIds
      .map((id) => catalog.getProduct(id)!)
      .map((p) => `${lang === "kn" ? p.kannadaTitle : p.title} (${p.variants[0].weight})`)
      .join(" + ");

  return (
    <section id="subscribe" className="w-full py-20 md:py-28 px-4 md:px-8 text-[#1D1A17] border-t border-b border-[#D9CFBF]/70">
      {toast}

      <div className="max-w-7xl mx-auto flex flex-col gap-10">
        {/* Section Header */}
        <div className="flex flex-col gap-4 max-w-3xl">
          <h2 className="font-serif-brand text-3xl md:text-5xl text-[#1D1A17] font-normal">
            {lang === "kn" ? "ಪ್ರತಿ ತಿಂಗಳೂ ಬಡಿಸ್ತೀನಿ" : "Every month, we serve you."}
          </h2>
          <p className="text-base md:text-xl text-[#5A5048] font-light leading-relaxed">
            {lang === "kn"
              ? "ಏನು ಬರಬೇಕು ಮತ್ತು ಎಷ್ಟು ಕಾಲ ಎಂದು ಆರಿಸಿ. ಮರುಆರ್ಡರ್ ಮಾಡುವ ಚಿಂತೆಯೇ ಇಲ್ಲದೆ ತಾಜಾ ಪೆಟ್ಟಿಗೆ ನಿಮ್ಮ ಮನೆಗೆ ತಲುಪುತ್ತದೆ."
              : "Choose what comes, choose how long, and never think about re-ordering. A freshly packed box arrives along The Step."}
          </p>
        </div>

        {/* 1. Method Tabs (Prominently placed at the top, cleanly labeled by method) */}
        <div className="flex items-center gap-3 border-b border-[#D9CFBF] pb-4 overflow-x-auto scrollbar-none">
          {/* Tab 1: Custom Builder */}
          <button
            type="button"
            onClick={() => setActiveTab("builder")}
            className={`px-5 py-3 rounded-2xl text-sm font-semibold transition-all cursor-pointer flex items-center gap-2.5 whitespace-nowrap ${
              activeTab === "builder"
                ? "bg-[#5F252D] text-[#F4EFE6] shadow-md scale-[1.02]"
                : "bg-[#F4EFE6] text-[#1D1A17] hover:bg-white border border-[#D9CFBF]"
            }`}
          >
            <SlidersHorizontal className="w-4 h-4 flex-shrink-0" />
            <span>{lang === "kn" ? "ನಿಮ್ಮದೇ ಪಟ್ಟಿ (ಕಸ್ಟಮ್)" : "Build Your Own (Custom)"}</span>
            <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${
              activeTab === "builder"
                ? "bg-[#F4EFE6] text-[#5F252D]"
                : "bg-[#5F252D]/10 text-[#5F252D]"
            }`}>
              {lang === "kn" ? "ಹೆಚ್ಚು ಜನಪ್ರಿಯ" : "Most Popular"}
            </span>
          </button>

          {/* Tab 2: Amma's Curated Boxes */}
          <button
            type="button"
            onClick={() => setActiveTab("ready-made")}
            className={`px-5 py-3 rounded-2xl text-sm font-semibold transition-all cursor-pointer flex items-center gap-2 whitespace-nowrap ${
              activeTab === "ready-made"
                ? "bg-[#5F252D] text-[#F4EFE6] shadow-md scale-[1.02]"
                : "bg-[#F4EFE6] text-[#1D1A17] hover:bg-white border border-[#D9CFBF]"
            }`}
          >
            <Package className="w-4 h-4 flex-shrink-0" />
            <span>{lang === "kn" ? "ಅಮ್ಮನ ಕ್ಯುರೇಟೆಡ್ ಪೆಟ್ಟಿಗೆ" : "Amma's Curated Boxes"}</span>
          </button>

          {/* Tab 3: Single Family Focus */}
          <button
            type="button"
            onClick={() => setActiveTab("category")}
            className={`px-5 py-3 rounded-2xl text-sm font-semibold transition-all cursor-pointer flex items-center gap-2 whitespace-nowrap ${
              activeTab === "category"
                ? "bg-[#5F252D] text-[#F4EFE6] shadow-md scale-[1.02]"
                : "bg-[#F4EFE6] text-[#1D1A17] hover:bg-white border border-[#D9CFBF]"
            }`}
          >
            <Layers className="w-4 h-4 flex-shrink-0" />
            <span>{lang === "kn" ? "ಒಂದು ಕುಟುಂಬದ ಚಂದಾದಾರಿಕೆ" : "Single Family Focus"}</span>
          </button>
        </div>

        {/* 2. Global Tenure Card & "The Step" Milestone Perks */}
        <div className="bg-[#F4EFE6] border border-[#D9CFBF] rounded-3xl p-6 md:p-8 flex flex-col gap-8 shadow-sm">
          {/* Top Row: Tenure Selector */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-[#D9CFBF]">
            <div>
              <span className="text-xs uppercase tracking-widest text-[#5F252D] font-semibold block">
                {lang === "kn"
                  ? "ಅವಧಿ ಆರಿಸಿ · ಇಡೀ ಅವಧಿಗೆ ಒಂದೇ ನಿಗದಿತ ಮೊತ್ತ"
                  : "Choose tenure · One fixed amount for the whole stretch"}
              </span>
              <p className="text-sm text-[#5A5048] mt-1">
                {lang === "kn"
                  ? "ನಿಮ್ಮ ಮಾಸಿಕ ಬೆಲೆ ಸಂಪೂರ್ಣ ಅವಧಿಗೆ ಬದಲಾಗದೆ ಸ್ಥಿರವಾಗಿರುತ್ತದೆ."
                  : "Your monthly price is locked and held for the full duration."}
              </p>
            </div>

            {/* Tenure Buttons */}
            <div className="inline-flex p-1.5 bg-[#E9DFCE] rounded-2xl border border-[#D9CFBF] self-start md:self-auto gap-1">
              <button
                type="button"
                onClick={() => setSubscriptionTenure(6)}
                className={`px-2 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-smooth cursor-pointer ${
                  subscriptionTenure === 6
                    ? "bg-[#5F252D] text-[#F4EFE6] shadow-md font-bold"
                    : "text-[#5A5048] hover:text-[#1D1A17]"
                }`}
              >
                {lang === "kn" ? "೬ ತಿಂಗಳು" : "6 months"}
              </button>

              <button
                type="button"
                onClick={() => setSubscriptionTenure(9)}
                className={`px-2 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-smooth cursor-pointer flex items-center gap-1.5 ${
                  subscriptionTenure === 9
                    ? "bg-[#5F252D] text-[#F4EFE6] shadow-md font-bold"
                    : "text-[#5A5048] hover:text-[#1D1A17]"
                }`}
              >
                <span>{lang === "kn" ? "೯ ತಿಂಗಳು" : "9 months"}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                    subscriptionTenure === 9
                      ? "bg-[#F4EFE6] text-[#5F252D]"
                      : "bg-[#5F252D]/10 text-[#5F252D]"
                  }`}
                >
                  {lang === "kn" ? "೫% ರಿಯಾಯಿತಿ" : "Save 5%"}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setSubscriptionTenure(12)}
                className={`px-2 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-smooth cursor-pointer flex items-center gap-1.5 ${
                  subscriptionTenure === 12
                    ? "bg-[#5F252D] text-[#F4EFE6] shadow-md font-bold"
                    : "text-[#5A5048] hover:text-[#1D1A17]"
                }`}
              >
                <span>{lang === "kn" ? "೧೨ ತಿಂಗಳು" : "12 months"}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                    subscriptionTenure === 12
                      ? "bg-[#F4EFE6] text-[#5F252D]"
                      : "bg-[#5F252D]/10 text-[#5F252D]"
                  }`}
                >
                  {lang === "kn" ? "೧೦% ರಿಯಾಯಿತಿ" : "Save 10%"}
                </span>
              </button>
            </div>
          </div>

          {/* Explicit Milestone Perks Graphic (Replaces the confusing progress line) */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between text-xs text-[#5A5048] font-medium">
              <span className="uppercase tracking-wider text-[11px] text-[#5F252D] font-semibold">
                {lang === "kn" ? "ಹೆಜ್ಜೆ ಗುರುತಿನ ವಿಶೇಷ ಉಡುಗೊರೆಗಳು (The Step Perks)" : "The Step · Milestone Journey Perks"}
              </span>
              <span className="text-[11px] text-[#6B6157]">
                {subscriptionTenure === 12
                  ? (lang === "kn" ? "ಎಲ್ಲಾ ೩ ಉಡುಗೊರೆಗಳು ಅನ್‌ಲಾಕ್ ಆಗಿವೆ" : "All 3 milestone gifts unlocked")
                  : (lang === "kn" ? "೨ ಉಡುಗೊರೆಗಳು ಅನ್‌ಲಾಕ್ ಆಗಿವೆ" : "2 milestone gifts unlocked")}
              </span>
            </div>

            {/* 3 Milestone Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {/* Milestone 1: Box 1 */}
              <div
                className={`p-3.5 rounded-2xl border transition-all ${
                  subscriptionTenure >= 6
                    ? "bg-[#FAF9F5] border-[#5F252D]/30 text-[#1D1A17] shadow-2xs"
                    : "bg-[#FAF9F5]/60 border-[#D9CFBF] text-[#6B6157] opacity-70"
                }`}
              >
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="w-5 h-5 rounded-full bg-[#5F252D] text-[#F4EFE6] text-xs font-bold flex items-center justify-center">
                    1
                  </span>
                  <span className="text-xs font-bold text-[#1D1A17]">
                    {lang === "kn" ? "ಪೆಟ್ಟಿಗೆ ೧ · ಆರಂಭಿಕ ಕಿಟ್" : "Box 1 · Welcome Kit"}
                  </span>
                </div>
                <p className="text-xs text-[#5F252D] font-medium">
                  {lang === "kn" ? "ಹಿತ್ತಾಳೆಯ ಸಾಂಪ್ರದಾಯಿಕ ಭರಣಿ ಚಮಚ" : "Authentic Brass Bharani Spoon"}
                </p>
                <span className="text-[10px] text-[#6B6157] block mt-0.5">
                  {lang === "kn" ? "ಮೊದಲ ತಿಂಗಳ ಪೆಟ್ಟಿಗೆಯ ಜೊತೆ" : "Included in your inaugural box"}
                </span>
              </div>

              {/* Milestone 2: Box 6 */}
              <div
                className={`p-3.5 rounded-2xl border transition-all ${
                  subscriptionTenure >= 6
                    ? "bg-[#FAF9F5] border-[#5F252D]/30 text-[#1D1A17] shadow-2xs"
                    : "bg-[#FAF9F5]/60 border-[#D9CFBF] text-[#6B6157] opacity-70"
                }`}
              >
                <div className="flex items-center gap-2 mb-1.5">
                  <span className={`w-5 h-5 rounded-full text-xs font-bold flex items-center justify-center ${
                    subscriptionTenure >= 6 ? "bg-[#5F252D] text-[#F4EFE6]" : "bg-[#D9CFBF] text-[#5A5048]"
                  }`}>
                    6
                  </span>
                  <span className="text-xs font-bold text-[#1D1A17]">
                    {lang === "kn" ? "ಪೆಟ್ಟಿಗೆ ೬ · ವಿಶೇಷ ಉಡುಗೊರೆ" : "Box 6 · Season's Gift"}
                  </span>
                </div>
                <p className="text-xs text-[#5F252D] font-medium">
                  {lang === "kn" ? "ಉಚಿತ ಮಲೆನಾಡು ಮಾವಿನ ತೊಕ್ಕು" : "Free Seasonal Malnad Tokku"}
                </p>
                <span className="text-[10px] text-[#6B6157] block mt-0.5">
                  {lang === "kn" ? "ಅಜ್ಜಿಯ ಕೈರುಚಿಯ ವಿಶೇಷ ಸಂಭ್ರಮ" : "Handcrafted seasonal harvest batch"}
                </span>
              </div>

              {/* Milestone 3: Box 12 */}
              <div
                className={`p-3.5 rounded-2xl border transition-all ${
                  subscriptionTenure === 12
                    ? "bg-[#FAF9F5] border-[#5F252D]/45 text-[#1D1A17] ring-1 ring-[#5F252D]/25 shadow-2xs"
                    : "bg-[#FAF9F5]/60 border-[#D9CFBF] text-[#6B6157] opacity-70"
                }`}
              >
                <div className="flex items-center gap-2 mb-1.5">
                  <span className={`w-5 h-5 rounded-full text-xs font-bold flex items-center justify-center ${
                    subscriptionTenure === 12 ? "bg-[#5F252D] text-[#F4EFE6]" : "bg-[#D9CFBF] text-[#5A5048]"
                  }`}>
                    12
                  </span>
                  <span className="text-xs font-bold text-[#1D1A17]">
                    {lang === "kn" ? "ಪೆಟ್ಟಿಗೆ ೧೨ · ಮಹಾ ಮೈಲಿಗಲ್ಲು" : "Box 12 · Heritage Keepsake"}
                  </span>
                </div>
                <p className="text-xs text-[#5F252D] font-medium">
                  {lang === "kn" ? "ದಾವಣಗೆರೆ ಅಡುಗೆ ದಿನಚರಿ & ಮಸಾಲೆ ಡಬ್ಬಿ" : "Heirloom Recipe Diary & Spice Tin"}
                </p>
                <span className="text-[10px] text-[#6B6157] block mt-0.5">
                  {lang === "kn" ? "೧೨ ತಿಂಗಳ ಕುಟುಂಬ ಸದಸ್ಯರಿಗೆ" : "For completing 1 full year"}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* TAB 1: BUILD YOUR OWN LIST (Custom Pantry) */}
        {activeTab === "builder" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-in fade-in duration-300">
            {/* Left: Custom Item List */}
            <div className="lg:col-span-8 flex flex-col gap-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-2xl text-[#1D1A17] font-serif-brand">
                    {lang === "kn" ? "ನಿಮ್ಮ ಮನೆಗೆ ನಿಮ್ಮದೇ ಪಟ್ಟಿ" : "Your home, your list."}
                  </h3>
                  <p className="text-sm text-[#5A5048]">
                    {lang === "kn"
                      ? "ನಿಮಗೆ ಬೇಕಾದ ಪದಾರ್ಥಗಳನ್ನು ನಿಮ್ಮಿಷ್ಟದ ತೂಕದಲ್ಲಿ ಸೇರಿಸಿ."
                      : "Add what you use, in the sizes you use."}
                  </p>
                </div>

                <span className="text-xs text-[#5F252D] bg-[#F4EFE6] px-3.5 py-1.5 rounded-full border border-[#D9CFBF] font-medium">
                  {customList.length} {lang === "kn" ? "ಪದಾರ್ಥಗಳು" : "items configured"}
                </span>
              </div>

              {/* Items List Rows */}
              <div className="flex flex-col gap-3">
                {customList.length === 0 ? (
                  <div className="bg-[#F4EFE6] border border-[#D9CFBF] rounded-2xl p-8 text-center text-[#1D1A17]">
                    <p>{lang === "kn" ? "ನಿಮ್ಮ ತಿಂಗಳ ಪಟ್ಟಿ ಖಾಲಿಯಾಗಿದೆ." : "Your custom monthly list is empty."}</p>
                    <p className="text-xs mt-1 text-[#5A5048]">
                      {lang === "kn" ? "ಕೆಳಗೆ ಕಾಣುವ ಪದಾರ್ಥಗಳನ್ನು ಸೇರಿಸಿ." : "Add items below or browse the full pantry."}
                    </p>
                  </div>
                ) : (
                  customList.map((item) => {
                    const family = FOOD_FAMILIES.find((f) => f.id === item.product.familyId);

                    return (
                      <div
                        key={item.variant.id}
                        className="bg-[#F4EFE6] text-[#1D1A17] rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm border border-[#D9CFBF]"
                      >
                        {/* Item Thumbnail & Details */}
                        <div className="flex items-center gap-3.5">
                          <ItemThumbnail product={item.product} lang={lang} />

                          <div className="flex flex-col">
                            {/* Taxonomy Category Tag */}
                            <span
                              className="text-[10px] font-bold uppercase tracking-wider mb-0.5"
                              style={{ color: item.product.accentColor }}
                            >
                              {lang === "kn" ? family?.kannadaName : family?.name}
                            </span>

                            <span className="font-serif-brand text-lg font-medium leading-tight">
                              {lang === "kn" ? item.product.kannadaTitle : item.product.title}
                            </span>

                            {/* Weight / Size Inline Dropdown */}
                            <div className="flex items-center gap-1.5 text-xs text-[#6B6157] mt-1">
                              <span className="text-[11px] font-medium text-[#7C6F64]">
                                {lang === "kn" ? "ತೂಕ:" : "Pack:"}
                              </span>
                              {item.product.variants.length === 1 ? (
                                <span className="font-semibold text-[#1D1A17]">{item.variant.weight} · ₹{item.variant.price}</span>
                              ) : (
                                <select
                                  value={item.variant.id}
                                  onChange={(e) => updateCustomListItemVariant(item.variant.id, e.target.value)}
                                  className="bg-[#EAE2D5] text-[#1D1A17] font-semibold text-xs rounded-md px-2 py-0.5 border border-[#D9CFBF] cursor-pointer"
                                >
                                  {item.product.variants.map((v) => (
                                    <option key={v.id} value={v.id}>{v.weight} (₹{v.price})</option>
                                  ))}
                                </select>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Quantity Controls & Price */}
                        <div className="flex items-center justify-between sm:justify-end gap-5 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#E2D9CA]">
                          {/* Quantity Controls */}
                          <div className="flex items-center gap-2 bg-[#E9DFCE] rounded-full px-2.5 py-1 border border-[#D9CFBF]">
                            <button
                              type="button"
                              onClick={() =>
                                updateCustomListQuantity(item.variant.id, item.quantity - 1)
                              }
                              className="p-1 hover:text-[#5F252D] cursor-pointer"
                              aria-label="Decrease quantity"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="font-bold text-xs w-4 text-center">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                updateCustomListQuantity(item.variant.id, item.quantity + 1)
                              }
                              className="p-1 hover:text-[#5F252D] cursor-pointer"
                              aria-label="Increase quantity"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          {/* Line Total */}
                          <span className="font-semibold text-base w-16 text-right">
                            ₹{item.variant.price * item.quantity}
                          </span>

                          {/* Remove */}
                          <button
                            type="button"
                            onClick={() =>
                              removeFromCustomList(item.variant.id)
                            }
                            className="text-[#8C4A55] hover:text-[#B45431] p-1.5 rounded-lg hover:bg-[#EAE2D5] cursor-pointer transition-colors"
                            aria-label="Remove item"
                            title="Remove from list"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* 4. High-Contrast Quick-Add Chips & Escape Hatch */}
              <div className="flex flex-col gap-3 pt-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs uppercase tracking-wider text-[#5F252D] font-bold">
                    {lang === "kn" ? "+ ಪಟ್ಟಿಗೆ ಇನ್ನಷ್ಟು ಸೇರಿಸಿ:" : "+ Add more essentials to your list:"}
                  </span>

                  {/* Navigate to dedicated Full Pantry page */}
                  <Link
                    href="/pantry"
                    className="text-xs text-[#5F252D] hover:text-[#461920] underline underline-offset-4 decoration-[#5F252D]/40 hover:decoration-[#5F252D] font-medium flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{lang === "kn" ? "ಪೂರ್ಣ ಅಡುಗೆಮನೆ ನೋಡಿ (೮ ವಿಭಾಗಗಳು)" : "Browse full pantry"}</span>
                  </Link>
                </div>

                {/* High Contrast Quick Add Pills */}
                <div className="flex flex-wrap gap-2.5">
                  {catalog.products.filter((p) => QUICK_ADD.includes(p.id) && !p.soldOut).map((prod) => (
                    <button
                      key={prod.id}
                      type="button"
                      onClick={() => {
                        addToCustomList(prod, prod.variants[0]);
                        showToast(lang === "kn" ? `${prod.kannadaTitle} ಪಟ್ಟಿಗೆ ಸೇರಿಸಲಾಗಿದೆ!` : `Added ${prod.title} to your monthly list`);
                      }}
                      className="bg-[#F4EFE6] hover:bg-[#FAF9F5] text-[#5F252D] font-semibold border border-[#D9CFBF] px-3.5 py-2 rounded-full text-xs flex items-center gap-1.5 cursor-pointer transition-all hover:scale-[1.02] shadow-xs"
                    >
                      <Plus className="w-3 h-3 text-[#5F252D]" />
                      <span>{lang === "kn" ? prod.kannadaTitle : prod.title} ({prod.variants[0].weight})</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: Fixed Monthly Amount Summary Card */}
            <div className="lg:col-span-4 flex flex-col gap-6">
              <div className="bg-[#F4EFE6] text-[#1D1A17] rounded-3xl p-6 md:p-8 flex flex-col justify-between gap-6 shadow-md border border-[#D9CFBF] sticky top-28">
                <div>
                  <div className="flex items-center justify-between text-xs font-bold text-[#5F252D] uppercase tracking-wider mb-2">
                    <span>{lang === "kn" ? "ನಿಮ್ಮ ತಿಂಗಳ ಮೊತ್ತ" : "Your Monthly Amount"}</span>
                    {subscriptionTenure > 6 && (
                      <span className="text-[11px] bg-[#5F252D] text-[#F4EFE6] px-2 py-0.5 rounded-full font-bold">
                        {subscriptionTenure === 12 ? "10% OFF" : "5% OFF"}
                      </span>
                    )}
                  </div>

                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="font-serif-brand text-4xl md:text-5xl text-[#5F252D] font-bold">
                      ₹{monthlyAmount}
                    </span>
                    <span className="text-sm text-[#6B6157] font-medium">
                      {lang === "kn" ? "/ ತಿಂಗಳು" : "/ month"}
                    </span>
                  </div>

                  <p className="text-xs text-[#5A5048] mt-2 leading-relaxed">
                    {lang === "kn"
                      ? `${subscriptionTenure} ತಿಂಗಳಿಗೂ ಇದೇ ಬೆಲೆ. ಪ್ರತಿ ತಿಂಗಳು ತಾಜಾ ಪೆಟ್ಟಿಗೆ ನಿಮ್ಮ ಮನೆಗೆ ತಲುಪುತ್ತದೆ.`
                      : `Fixed for the whole ${subscriptionTenure} months. Arrives automatically every month along The Step.`}
                  </p>
                </div>

                <div className="space-y-2.5 text-xs text-[#6B6157] pt-4 border-t border-[#D9CFBF]">
                  <div className="flex justify-between">
                    <span>{lang === "kn" ? "ಆಯ್ಕೆಯ ಅವಧಿ:" : "Tenure commitment:"}</span>
                    <span className="font-semibold text-[#1D1A17]">
                      {subscriptionTenure} {lang === "kn" ? "ತಿಂಗಳು" : "months"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>{lang === "kn" ? "ವಿತರಣಾ ಶುಲ್ಕ:" : "Delivery cost:"}</span>
                    <span className="font-semibold text-[#1D1A17]">
                      {customQuote.delivery ? `₹${customQuote.delivery}` : lang === "kn" ? "ಉಚಿತ" : "Free"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>{lang === "kn" ? "ಯುಪಿಐ ಆಟೋಪೇ ಮ್ಯಾಂಡೇಟ್:" : "UPI AutoPay mandate:"}</span>
                    <span className="font-semibold text-[#1D1A17]">₹{monthlyAmount}</span>
                  </div>
                </div>

                {/* 5. High-Impact Visual Anchor Button & Trust Reassurance */}
                <div className="flex flex-col gap-3">
                  {customList.length > 0 && !customList.some((i) => isSoldOut(i.product.id)) ? (
                    <Link
                      href="/checkout?plan=custom"
                      className="w-full bg-[#5F252D] hover:bg-[#461920] text-[#F4EFE6] py-3.5 px-6 rounded-full text-sm font-semibold transition-smooth shadow-md flex items-center justify-center gap-2.5"
                    >
                      <span>{lang === "kn" ? "ತಿಂಗಳ ಪೆಟ್ಟಿಗೆ ಪ್ರಾರಂಭಿಸಿ" : "Set up monthly box"}</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  ) : (
                    <p className="text-xs text-center text-[#B45431] font-medium">
                      {customList.length === 0
                        ? lang === "kn" ? "ಮೊದಲು ಪದಾರ್ಥ ಸೇರಿಸಿ." : "Add an item to begin."
                        : lang === "kn" ? "ಖಾಲಿಯಾದ ಪದಾರ್ಥಗಳನ್ನು ತೆಗೆಯಿರಿ." : "Remove sold-out items to continue."}
                    </p>
                  )}

                  {/* Trust Reassurance Line */}
                  <div className="flex items-center justify-center gap-1.5 text-center text-[11px] text-[#7C6F64] font-medium pt-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#506D41] shrink-0" />
                    <span>
                      {lang === "kn"
                        ? "ಯಾವಾಗ ಬೇಕಾದರೂ ವಿರಾಮಗೊಳಿಸಿ ಅಥವಾ ರದ್ದುಮಾಡಿ. ನಮಗೆ ಸಂದೇಶ ಕಳಿಸಿದರೆ ಸಾಕು."
                        : "Pause or cancel any time. Just message us."}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab !== "builder" && (
          <p className="text-xs text-[#6B6157] -mb-4">
            {lang === "kn"
              ? "ಬೆಲೆಯಲ್ಲಿ ಅವಧಿಯ ರಿಯಾಯಿತಿ ಮತ್ತು ವಿತರಣೆ ಸೇರಿದೆ. ₹500 ಕ್ಕಿಂತ ಕಡಿಮೆಯ ಪೆಟ್ಟಿಗೆಗೆ ವಿತರಣೆ ₹49."
              : "Prices include your tenure saving and delivery. Delivery is ₹49 for boxes under ₹500."}
          </p>
        )}

        {/* TAB 2: READY-MADE MONTHLY BOXES */}
        {activeTab === "ready-made" && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-in fade-in duration-300">
            {catalog.boxes.map((box) => (
              <div
                key={box.id}
                className="bg-[#F4EFE6] text-[#1D1A17] rounded-3xl p-6 flex flex-col justify-between gap-6 shadow-md border border-[#D9CFBF] relative overflow-hidden"
              >
                <div
                  className="absolute top-0 left-0 right-0 h-2"
                  style={{ backgroundColor: box.accentColor }}
                />

                <div>
                  <div className="flex items-center justify-between text-xs text-[#6B6157] mb-2">
                    <span className="font-semibold uppercase tracking-wider text-[11px] text-[#5F252D]">
                      {lang === "kn" ? "ಸಿದ್ಧಪಡಿಸಿದ ಪೆಟ್ಟಿಗೆ" : "Amma's Curated Box"}
                    </span>
                  </div>

                  <h3 className="font-serif-brand text-2xl text-[#1D1A17]">
                    {lang === "kn" ? box.kannadaTitle : box.title}
                  </h3>
                  <p className="text-xs text-[#5A5048] mt-1">{lang === "kn" ? box.kannadaDescription : box.description}</p>

                  <div className="mt-4 p-3.5 bg-[#FAF9F5] border border-[#E2D9CA] rounded-xl text-xs text-[#5A5048]">
                    <span className="font-semibold text-[#1D1A17] block mb-1">
                      {lang === "kn" ? `ಒಳಗೊಂಡಿರುವ ${box.includedProductIds.length} ಪದಾರ್ಥಗಳು:` : `Includes ${box.includedProductIds.length} curated items:`}
                    </span>
                    <p className="leading-relaxed">{names(box.includedProductIds)}</p>
                  </div>
                </div>

                <div className="pt-2">
                  <div className="flex items-baseline gap-1.5 mb-4">
                    <span className="font-serif-brand text-3xl text-[#5F252D] font-bold">
                      ₹{monthlyFor(box.includedProductIds).total}
                    </span>
                    <span className="text-xs text-[#6B6157]">
                      {lang === "kn" ? "/ ತಿಂಗಳು" : "/ month"}
                    </span>
                  </div>

                  {anySoldOut(box.includedProductIds) ? (
                    <p className="text-xs text-[#B45431] font-medium py-2.5">{lang === "kn" ? "ಕೆಲವು ಪದಾರ್ಥ ಖಾಲಿಯಾಗಿದೆ" : "Some items are sold out"}</p>
                  ) : (
                    <Link href={`/checkout?plan=box:${box.id}`} className="block text-center w-full bg-[#5F252D] hover:bg-[#461920] text-[#F4EFE6] py-3 rounded-full text-xs font-semibold transition-smooth">
                      {lang === "kn" ? "ಇದು ಸಾಕು · ಆಯ್ಕೆ ಮಾಡಿ" : "Choose this box"}
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* TAB 3: BY CATEGORY FAMILY */}
        {activeTab === "category" && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 animate-in fade-in duration-300">
            {catalog.families.map(({ family: fam, productIds }) => (
              <div
                key={fam.id}
                className="bg-[#F4EFE6] text-[#1D1A17] rounded-2xl p-5 flex flex-col justify-between gap-4 shadow-sm border border-[#D9CFBF] border-t-4"
                style={{ borderTopColor: fam.accentColor }}
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-[#6B6157] mb-1">
                    <span className="text-[10px] font-semibold uppercase">
                      {lang === "kn" ? "ತಿಂಗಳ ಚಂದಾದಾರಿಕೆ" : "Monthly Family"}
                    </span>
                  </div>
                  <h4 className="font-serif-brand text-xl text-[#1D1A17]">
                    {lang === "kn" ? fam.kannadaName : fam.name}
                  </h4>
                  <p className="text-xs text-[#5A5048] mt-1">
                    {lang === "kn" ? `${productIds.length} ಪದಾರ್ಥಗಳು, ಪ್ರತಿಯೊಂದರ ಒಂದು ಪ್ಯಾಕ್.` : `One pack of each: ${productIds.map((id) => catalog.getProduct(id)!.title).join(", ")}.`}
                  </p>
                </div>

                <div className="pt-2">
                  <span className="text-sm font-semibold text-[#5F252D] block mb-2">
                    ₹{monthlyFor(productIds).total} {lang === "kn" ? "/ ತಿಂಗಳು" : "/ month"}
                  </span>
                  {anySoldOut(productIds) ? (
                    <p className="text-xs text-[#B45431] font-medium py-2.5">{lang === "kn" ? "ಕೆಲವು ಪದಾರ್ಥ ಖಾಲಿಯಾಗಿದೆ" : "Some items are sold out"}</p>
                  ) : (
                    <Link href={`/checkout?plan=family:${fam.id}`} className="block text-center w-full bg-[#5F252D] text-[#F4EFE6] py-2.5 rounded-full text-xs font-medium transition-smooth hover:bg-[#461920]">
                      {lang === "kn" ? `${fam.kannadaName} ಪಡೆಯಿರಿ` : `Subscribe to ${fam.name}`}
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
