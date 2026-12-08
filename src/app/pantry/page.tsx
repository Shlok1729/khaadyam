"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { useKhaadyam } from "@/context/KhaadyamContext";
import { FOOD_FAMILIES, PRODUCTS, Product, ProductVariant } from "@/data/catalog";
import { ProductCardVisual } from "@/components/ShopSection";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Info,
  Languages,
  Plus,
  Search,
  ShoppingBag,
  X,
} from "lucide-react";

export default function PantryPage() {
  const {
    customList,
    addToCustomList,
    addToPlate,
    setActiveProductModal,
    subscriptionTenure,
    monthlyAmount,
    lang,
  } = useKhaadyam();

  const [selectedFamilyId, setSelectedFamilyId] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedVariants, setSelectedVariants] = useState<Record<string, string>>({});
  const [noteLangs, setNoteLangs] = useState<Record<string, "kn" | "en">>({});
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2500);
  };

  const getProductVariant = (prod: Product): ProductVariant => {
    const varId = selectedVariants[prod.id];
    return prod.variants.find((v) => v.id === varId) || prod.variants[1] || prod.variants[0];
  };

  const handleSelectVariant = (productId: string, variantId: string) => {
    setSelectedVariants((prev) => ({ ...prev, [productId]: variantId }));
  };

  const getNoteLang = (prodId: string) => {
    return noteLangs[prodId] || (lang === "kn" ? "kn" : "en");
  };

  const toggleNoteLang = (prodId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setNoteLangs((prev) => {
      const current = prev[prodId] || (lang === "kn" ? "kn" : "en");
      return { ...prev, [prodId]: current === "kn" ? "en" : "kn" };
    });
  };

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return PRODUCTS.filter((prod) => {
      const matchesFamily = selectedFamilyId === "all" || prod.familyId === selectedFamilyId;
      if (!matchesFamily) return false;
      if (!q) return true;
      return (
        prod.title.toLowerCase().includes(q) ||
        prod.kannadaTitle.toLowerCase().includes(q) ||
        prod.tagline.toLowerCase().includes(q) ||
        prod.ingredients.toLowerCase().includes(q)
      );
    });
  }, [selectedFamilyId, searchQuery]);

  const totalMonthlyItems = customList.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="flex-1 flex flex-col bg-[#FAF9F5] pb-24">
      {/* Toast feedback */}
      {toastMsg && (
        <div className="fixed bottom-24 right-6 z-50 bg-[#5F252D] text-[#F4EFE6] px-5 py-3 rounded-full shadow-lg flex items-center gap-2 text-sm font-medium animate-in fade-in slide-in-from-bottom duration-200">
          <Check className="w-4 h-4 text-[#F4EFE6]" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Top Breadcrumb & Monthly List Status */}
      <div className="w-full bg-[#F4EFE6] border-b border-[#D9CFBF] py-5 px-4 md:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-xs text-[#6B6157]">
            <Link
              href="/#subscribe"
              className="flex items-center gap-1.5 hover:text-[#5F252D] transition-smooth font-medium"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{lang === "kn" ? "ತಿಂಗಳ ಪೆಟ್ಟಿಗೆಗೆ ಹಿಂತಿರುಗಿ" : "Back to Monthly Box"}</span>
            </Link>
            <span>/</span>
            <span className="font-semibold text-[#5F252D]">
              {lang === "kn" ? "ಪೂರ್ಣ ಅಡುಗೆಮನೆ ಪಟ್ಟಿ" : "Full Pantry"}
            </span>
          </div>

          <Link
            href="/#subscribe"
            className="inline-flex items-center gap-2 text-xs text-[#5F252D] font-semibold bg-[#FAF9F5] hover:bg-white px-4 py-2 rounded-full border border-[#D9CFBF] transition-smooth self-start sm:self-auto"
          >
            <span>
              {lang === "kn"
                ? `ನಿಮ್ಮ ತಿಂಗಳ ಪಟ್ಟಿ: ${totalMonthlyItems} ಪದಾರ್ಥಗಳು (₹${monthlyAmount}/ತಿಂಗಳು)`
                : `Monthly List: ${totalMonthlyItems} items (₹${monthlyAmount}/mo)`}
            </span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Main Pantry Content */}
      <section className="w-full py-12 md:py-16 px-4 md:px-8">
        <div className="max-w-7xl mx-auto flex flex-col gap-8">
          {/* Header & Search */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-[#D9CFBF]/70">
            <div className="flex flex-col gap-2">
              <span className="text-xs font-semibold uppercase tracking-widest text-[#5F252D]">
                {lang === "kn" ? "೮ ಆಹಾರ ವಿಭಾಗಗಳು · ದಾವಣಗೆರೆ ಅಡುಗೆಮನೆ" : "The 8 Food Families · Davangere Kitchen"}
              </span>
              <h1 className="font-serif-brand text-3xl md:text-5xl text-[#1D1A17] font-normal">
                {lang === "kn" ? "ಪೂರ್ಣ ಅಡುಗೆಮನೆ ನೋಡಿ." : "Browse the full pantry."}
              </h1>
              <p className="text-sm md:text-base text-[#5A5048] max-w-2xl">
                {lang === "kn"
                  ? "ನಿಮ್ಮ ತಿಂಗಳ ಚಂದಾದಾರಿಕೆ ಪಟ್ಟಿಗೆ ಬೇಕಾದ ಪದಾರ್ಥಗಳನ್ನು ಸೇರಿಸಿ ಅಥವಾ ಒಂದೇ ಬಾರಿಗೆ ತಟ್ಟೆಗೆ ಹಾಕಿ."
                  : "Explore all stone-ground podis, Bharanis, and regional staples. Add packs straight to your monthly subscription list or order once."}
              </p>
            </div>

            {/* Search Input */}
            <div className="relative w-full lg:w-80">
              <Search className="w-4 h-4 text-[#7C6F64] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={lang === "kn" ? "ಪದಾರ್ಥ ಹುಡುಕಿ..." : "Search podis, pickles, ingredients..."}
                className="w-full pl-10 pr-9 py-2.5 bg-[#FBF8F2] border border-[#D9CFBF] rounded-full text-xs md:text-sm text-[#1D1A17] focus:outline-hidden focus:border-[#5F252D]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7C6F64] hover:text-[#1D1A17] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* 8 Food Family Filter Chips */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
            <button
              type="button"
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
                  type="button"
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

          {/* Empty Search State or Product Grid */}
          {filteredProducts.length === 0 ? (
            <div className="bg-[#F4EFE6] border border-[#D9CFBF] rounded-3xl p-12 text-center flex flex-col items-center gap-3">
              <p className="font-serif-brand text-2xl text-[#1D1A17]">
                {lang === "kn" ? "ಯಾವುದೇ ಪದಾರ್ಥಗಳು ಸಿಗಲಿಲ್ಲ" : "No pantry items matched your search"}
              </p>
              <p className="text-xs md:text-sm text-[#5A5048]">
                {lang === "kn"
                  ? "ಬೇರೆ ಪದದಿಂದ ಹುಡುಕಿ ಅಥವಾ ಎಲ್ಲಾ ವಿಭಾಗಗಳನ್ನು ವೀಕ್ಷಿಸಿ."
                  : "Try clearing your search or switching back to all 8 food families."}
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setSelectedFamilyId("all");
                }}
                className="mt-2 bg-[#5F252D] hover:bg-[#461920] text-[#F4EFE6] px-5 py-2.5 rounded-full text-xs font-semibold transition-smooth cursor-pointer"
              >
                {lang === "kn" ? "ಎಲ್ಲಾ ಪದಾರ್ಥಗಳನ್ನು ತೋರಿಸಿ" : "Show all pantry items"}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProducts.map((prod) => {
                const activeVariant = getProductVariant(prod);
                const currentNoteLang = getNoteLang(prod.id);
                const monthlyEntry = customList.find(
                  (item) => item.product.id === prod.id && item.variant.id === activeVariant.id
                );

                return (
                  <div
                    key={prod.id}
                    className="bg-[#FBF8F2] border border-[#E2D9CA] rounded-2xl flex flex-col justify-between hover:shadow-md transition-smooth relative overflow-hidden group"
                  >
                    <ProductCardVisual prod={prod} lang={lang} />

                    <div className="p-5 sm:p-6 flex flex-col justify-between flex-1 gap-5">
                      <div>
                        <h3
                          onClick={() => setActiveProductModal(prod)}
                          className="font-serif-brand text-2xl text-[#1D1A17] font-normal hover:text-[#5F252D] transition-smooth cursor-pointer"
                        >
                          {lang === "kn" ? prod.kannadaTitle : prod.title}
                        </h3>
                        <p className="text-xs text-[#5A5048] mt-1 italic">
                          {prod.tagline}
                        </p>

                        {/* Amma's Note */}
                        <div
                          onClick={() => setActiveProductModal(prod)}
                          className="mt-4 p-3.5 bg-[#FAF6EE] border border-[#E2D7C3] rounded-xl cursor-pointer hover:border-[#5F252D]/40 transition-smooth group/note"
                        >
                          <div className="flex items-center justify-between font-semibold text-[#5F252D] mb-1">
                            <div className="flex items-center gap-1.5 text-xs">
                              <span>{currentNoteLang === "kn" ? "ಅಮ್ಮನ ಮಾತು" : "Amma's note"}</span>
                              <Info className="w-3.5 h-3.5 text-[#5F252D] opacity-70 group-hover/note:opacity-100" />
                            </div>

                            <button
                              type="button"
                              onClick={(e) => toggleNoteLang(prod.id, e)}
                              className="text-[10px] px-2 py-0.5 rounded-full border border-[#D9CFBF] bg-[#FAF9F5] text-[#5A5048] hover:text-[#5F252D] hover:border-[#5F252D] flex items-center gap-1 font-medium transition-colors"
                            >
                              <Languages className="w-2.5 h-2.5" />
                              <span>{currentNoteLang === "kn" ? "English" : "ಕನ್ನಡ"}</span>
                            </button>
                          </div>

                          {currentNoteLang === "kn" ? (
                            <p className="font-kannada text-sm leading-[1.65] text-[#2C241E] mt-1">
                              {prod.ammaNote}
                            </p>
                          ) : (
                            <p className="font-sans text-xs sm:text-[13px] leading-relaxed text-[#3D352E] mt-1 italic">
                              "{prod.ammaNoteEn || prod.ammaNote}"
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Pack Size Selector & Actions */}
                      <div className="flex flex-col gap-3 pt-3 border-t border-[#E9DFCE]/80">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold uppercase tracking-wider text-[#7C6F64]">
                            {lang === "kn" ? "ತೂಕ ಆರಿಸಿ" : "Select pack"}
                          </span>
                          <span className="text-xs text-[#5F252D] font-medium">
                            {activeVariant.weight} · ₹{activeVariant.price}
                          </span>
                        </div>

                        <div className="grid grid-cols-3 gap-2">
                          {prod.variants.map((v) => {
                            const isSelected = activeVariant.id === v.id;
                            return (
                              <button
                                key={v.id}
                                type="button"
                                onClick={() => handleSelectVariant(prod.id, v.id)}
                                className={`py-2 px-2.5 rounded-xl text-xs font-semibold transition-all border cursor-pointer text-center ${
                                  isSelected
                                    ? "bg-[#5F252D] text-[#F4EFE6] border-[#5F252D] shadow-xs"
                                    : "bg-[#FAF9F5] text-[#5A5048] border-[#D9CFBF] hover:bg-[#EBDCCF]/60 hover:text-[#1D1A17]"
                                }`}
                              >
                                {v.weight}
                              </button>
                            );
                          })}
                        </div>

                        <div className="flex flex-col gap-2 pt-1">
                          {/* Primary CTA: Add to Monthly List */}
                          <button
                            type="button"
                            onClick={() => {
                              addToCustomList(prod, activeVariant);
                              showToast(
                                lang === "kn"
                                  ? `${prod.kannadaTitle} (${activeVariant.weight}) ತಿಂಗಳ ಪಟ್ಟಿಗೆ ಸೇರಿಸಲಾಗಿದೆ!`
                                  : `Added ${prod.title} (${activeVariant.weight}) to your monthly list!`
                              );
                            }}
                            className="w-full bg-[#5F252D] hover:bg-[#461920] text-[#F4EFE6] py-3 px-4 rounded-full text-xs sm:text-sm font-semibold transition-smooth shadow-sm hover:shadow-md flex items-center justify-center gap-2 cursor-pointer"
                          >
                            {monthlyEntry ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                            <span>
                              {monthlyEntry
                                ? lang === "kn"
                                  ? `ಪಟ್ಟಿಯಲ್ಲಿದೆ (${monthlyEntry.quantity}) · ಇನ್ನೊಂದು ಸೇರಿಸಿ`
                                  : `In monthly list (${monthlyEntry.quantity}) · Add another`
                                : lang === "kn"
                                ? `ತಿಂಗಳ ಪಟ್ಟಿಗೆ ಸೇರಿಸಿ (₹${activeVariant.price})`
                                : `Add to monthly list (₹${activeVariant.price})`}
                            </span>
                          </button>

                          {/* Secondary Action: Single one-time order to Plate */}
                          <button
                            type="button"
                            onClick={() => {
                              addToPlate(prod, activeVariant);
                              showToast(
                                lang === "kn"
                                  ? `${prod.kannadaTitle} ತಟ್ಟೆಗೆ ಸೇರಿಸಲಾಗಿದೆ!`
                                  : `Added ${prod.title} (${activeVariant.weight}) to plate!`
                              );
                            }}
                            className="py-1 px-2 text-center text-xs text-[#5F252D] hover:text-[#461920] font-medium transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <ShoppingBag className="w-3.5 h-3.5 text-[#5F252D]/80" />
                            <span className="underline underline-offset-4 decoration-[#5F252D]/30 hover:decoration-[#5F252D]">
                              {lang === "kn" ? "ಒಮ್ಮೆ ಮಾತ್ರ · ತಟ್ಟೆಗೆ ಹಾಕಿ" : "Order once · Add to plate"}
                            </span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Bottom Sticky Monthly Box Summary Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-[#F4EFE6]/95 backdrop-blur-md border-t border-[#D9CFBF] px-4 md:px-8 py-3.5 shadow-lg">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-3 text-xs sm:text-sm text-[#1D1A17]">
            <span className="px-2.5 py-1 rounded-full bg-[#5F252D]/10 text-[#5F252D] font-bold">
              {totalMonthlyItems} {lang === "kn" ? "ಪದಾರ್ಥಗಳು" : "items"}
            </span>
            <span className="font-medium text-[#5A5048]">
              {lang === "kn"
                ? `${subscriptionTenure} ತಿಂಗಳ ಪೆಟ್ಟಿಗೆ: ₹${monthlyAmount}/ತಿಂಗಳು`
                : `${subscriptionTenure}-month box total: `}
              {lang === "en" && <strong className="text-[#5F252D]">₹{monthlyAmount}/month</strong>}
            </span>
          </div>

          <Link
            href="/#subscribe"
            className="w-full sm:w-auto bg-[#5F252D] hover:bg-[#461920] text-[#F4EFE6] px-6 py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-smooth shadow-sm flex items-center justify-center gap-2"
          >
            <span>{lang === "kn" ? "ತಿಂಗಳ ಪೆಟ್ಟಿಗೆಯನ್ನು ಪೂರ್ಣಗೊಳಿಸಿ" : "Finish setting up monthly box"}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
