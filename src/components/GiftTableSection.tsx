"use client";

import React, { useState } from "react";
import { ProductPhoto } from "@/components/ProductPhoto";
import { useKhaadyam } from "@/context/KhaadyamContext";
import { Product } from "@/data/catalog";
import { Heart, Send, Check, Package, Sparkles } from "lucide-react";

export function GiftTableSection() {
  const { addMealToPlate, setBoxNote, isSoldOut, catalog, lang } = useKhaadyam();

  const meals = catalog.meals.slice(0, 4);
  const [mealId, setMealId] = useState("festival-table");
  const selectedMeal = meals.find((m) => m.id === mealId) ?? meals[0];
  const [recipientName, setRecipientName] = useState("");
  const [giftNote, setGiftNote] = useState("");
  const [senderName, setSenderName] = useState("");
  const [recipientCity, setRecipientCity] = useState("");
  const [sentSuccess, setSentSuccess] = useState(false);
  const [error, setError] = useState("");

  if (!selectedMeal) return null;

  // Resolve included products for selected meal plate
  const includedProducts: Product[] = selectedMeal.includedProductIds
    .map(catalog.getProduct)
    .filter((p): p is Product => Boolean(p));

  const handleSendGift = () => {
    if (!recipientName.trim() || !senderName.trim() || !giftNote.trim()) {
      setError(lang === "kn" ? "ಸಂದೇಶ ಮತ್ತು ಎರಡೂ ಹೆಸರುಗಳನ್ನು ಬರೆಯಿರಿ." : "Please write a note and fill in both names.");
      return;
    }
    if (selectedMeal.includedProductIds.some(isSoldOut)) {
      setError(lang === "kn" ? "ಈ ಪೆಟ್ಟಿಗೆಯ ಕೆಲವು ಪದಾರ್ಥ ಖಾಲಿಯಾಗಿದೆ." : "Something in this box is sold out. Please choose another.");
      return;
    }
    setError("");
    setBoxNote(
      `GIFT (${selectedMeal.title}) | To: ${recipientName.trim()}${recipientCity.trim() ? `, ${recipientCity.trim()}` : ""} | Note: ${giftNote.trim()} | From: ${senderName.trim()}`
    );
    addMealToPlate(selectedMeal);
    setSentSuccess(true);
    setTimeout(() => setSentSuccess(false), 3500);
  };

  return (
    <div id="gift" className="w-full scroll-mt-20">
      <section className="w-full py-16 md:py-24 px-4 md:px-8 text-[#1D1A17] border-b border-[#D9CFBF]/70">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
        {/* Left Column: Context, Visual Box Selector & Note Form */}
        <div className="lg:col-span-7 flex flex-col justify-between gap-6">
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#5F252D] uppercase tracking-wider">
              <Heart className="w-4 h-4 fill-current text-[#5F252D]" />
              <span>{lang === "kn" ? "ಬಡಿಸಿ ಕಳಿಸಿ · ದೂರದಲ್ಲಿರುವ ಆಪ್ತರಿಗೆ" : "Gift a Basket · For someone far from home"}</span>
            </div>

            <h2 className="font-serif-brand text-3xl md:text-5xl font-normal text-[#1D1A17] leading-tight">
              {lang === "kn" ? "ಬಡಿಸಿ ಕಳಿಸಿ." : "Gift a basket."}
            </h2>

            <p className="text-sm md:text-base text-[#5A5048] leading-relaxed max-w-xl">
              {lang === "kn"
                ? "ಊಟವನ್ನು ಆರಿಸಿ, ಪ್ರೀತಿಯ ನಾಲ್ಕು ಮಾತುಗಳನ್ನು ಬರೆಯಿರಿ. ಅಮ್ಮನ ತಂಡವೇ ಕಾರ್ಡ್‌ನಲ್ಲಿ ಕೈಬರಹ ಬರೆದು ಸುಂದರವಾದ ಪೆಟ್ಟಿಗೆಯಲ್ಲಿ ಕಳಿಸುತ್ತದೆ."
                : "Pick a meal box, write a few words from the heart, and Amma's kitchen team will handwrite your note on authentic stationery in real ink."}
            </p>

            {/* Meal Box Visual Cards Selector */}
            <div className="flex flex-col gap-2.5 pt-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#6B6157]">
                  {lang === "kn" ? "ಉಡುಗೊರೆ ಊಟದ ಪೆಟ್ಟಿಗೆ ಆರಿಸಿ:" : "Choose Gift Meal Box:"}
                </span>
                <span className="text-[11px] text-[#5F252D] font-medium">
                  {lang === "kn" ? "4 ವಿಶೇಷ ತಟ್ಟೆಗಳು" : "4 Curated Selections"}
                </span>
              </div>

              {/* 4 Compact Visual Tiles */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {meals.map((meal) => {
                  const isSelected = selectedMeal.id === meal.id;
                  return (
                    <button
                      key={meal.id}
                      type="button"
                      onClick={() => setMealId(meal.id)}
                      className={`text-left p-3 rounded-2xl border transition-smooth cursor-pointer flex items-center gap-3.5 relative ${
                        isSelected
                          ? "bg-[#F4EFE6] border-[#5F252D] ring-2 ring-[#5F252D]/20 shadow-sm"
                          : "bg-[#FBF8F2] border-[#E2D9CA] hover:border-[#B8AB99] hover:bg-white"
                      }`}
                    >
                      {/* Thumbnail photo */}
                      <div className="w-14 h-14 rounded-xl overflow-hidden shrink-0 border border-[#D9CFBF] bg-[#F4EFE6] relative">
                        <ProductPhoto product={catalog.getProduct(meal.includedProductIds[0])!} sizes="56px" />
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0 pr-5">
                        <div className="flex items-center justify-between gap-1">
                          <h4 className="font-serif-brand text-sm font-medium text-[#1D1A17] truncate">
                            {lang === "kn" ? meal.kannadaTitle : meal.title}
                          </h4>
                          <span className="text-xs font-bold text-[#5F252D] shrink-0">
                            ₹{meal.price}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#6B6157] line-clamp-1 mt-0.5">
                          {lang === "kn" ? meal.kannadaDescription : meal.description}
                        </p>
                        <span className="text-[10px] text-[#8A7E72] font-medium inline-block mt-0.5">
                          {meal.includedProductIds.length} {lang === "kn" ? "ಪದಾರ್ಥಗಳು" : "artisanal items"}
                        </span>
                      </div>

                      {/* Check badge when selected */}
                      {isSelected && (
                        <div className="absolute top-2.5 right-2.5 w-4 h-4 rounded-full bg-[#5F252D] text-[#F4EFE6] flex items-center justify-center shadow-xs">
                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Inline Box Contents Breakdown Drawer */}
              <div className="bg-[#F4EFE6] border border-[#D9CFBF] rounded-2xl p-3.5 mt-1 flex flex-col gap-2 shadow-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#5F252D] flex items-center gap-1.5">
                    <Package className="w-3.5 h-3.5 text-[#5F252D]" />
                    <span>
                      {lang === "kn"
                        ? `ಪೆಟ್ಟಿಗೆಯಲ್ಲಿ ಒಳಗೊಂಡಿರುವ ಪದಾರ್ಥಗಳು (${selectedMeal.kannadaTitle}):`
                        : `Included in ${selectedMeal.title} (${includedProducts.length} items):`}
                    </span>
                  </span>
                  <span className="text-[10px] text-[#6B6157] font-medium bg-[#E9DFCE] px-2 py-0.5 rounded-full">
                    {lang === "kn" ? "ಪ್ಯಾಕ್ ಬೆಲೆ ₹" + selectedMeal.price : "Fixed Pack ₹" + selectedMeal.price}
                  </span>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {includedProducts.map((prod) => (
                    <span
                      key={prod.id}
                      className="inline-flex items-center gap-1 text-[11px] font-medium bg-[#FAF9F5] text-[#1D1A17] border border-[#E0D5C3] px-2.5 py-1 rounded-lg"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-[#5F252D]" />
                      <span>{lang === "kn" ? prod.kannadaTitle : prod.title}</span>
                      <span className="text-[#8A7E72] text-[10px]">({prod.variants[0].weight})</span>
                    </span>
                  ))}
                </div>

                <p className="text-[11px] text-[#6B6157] italic">
                  {lang === "kn"
                    ? "ಅಮ್ಮನ ದಾವಣಗೆರೆ ಪರಂಪರೆಯ ಚಿನ್ನದ ಸೀಲ್ ಪೆಟ್ಟಿಗೆಯಲ್ಲಿ ಮತ್ತು ಶುದ್ಧ ಕೈಬರಹ ಪೋಸ್ಟ್‌ಕಾರ್ಡ್‌ನೊಂದಿಗೆ ಜೋಡಿಸಲಾಗುತ್ತದೆ."
                    : "Packed in a rigid heritage tin with moisture-proof wax wrapping and a handwritten keepsake postcard."}
                </p>
              </div>
            </div>

            {/* Form Inputs for Note & Personalization */}
            <div className="flex flex-col gap-3.5 pt-1">
              {/* Note input with Character Limit Indicator */}
              <div className="flex flex-col gap-1">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-[#1D1A17]">
                    {lang === "kn" ? "ಕೈಬರಹ ಕಾರ್ಡ್‌ಗೆ ನಿಮ್ಮ ಸಂದೇಶ:" : "Your personal note for the handwritten card:"}
                  </label>
                  <span
                    className={`text-[11px] font-mono ${
                      giftNote.length > 180 ? "text-[#B45431] font-bold" : "text-[#7C7164]"
                    }`}
                  >
                    {giftNote.length} / 200 {lang === "kn" ? "ಅಕ್ಷರಗಳು" : "characters"}
                  </span>
                </div>
                <textarea
                  rows={2}
                  maxLength={200}
                  value={giftNote}
                  onChange={(e) => setGiftNote(e.target.value)}
                  placeholder={lang === "kn" ? "ಇಲ್ಲಿ ನಿಮ್ಮ ಸಂದೇಶ ಬರೆಯಿರಿ (ಗರಿಷ್ಠ 200 ಅಕ್ಷರಗಳು)..." : "Write your message here (max 200 characters)..."}
                  className="w-full p-3 bg-[#FBF8F2] border border-[#D9CFBF] rounded-xl text-xs text-[#1D1A17] focus:outline-hidden focus:border-[#5F252D] focus:ring-1 focus:ring-[#5F252D]"
                />
              </div>

              {/* Recipient, City, and Sender Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-semibold text-[#1D1A17] block mb-1">
                    {lang === "kn" ? "ಸ್ವೀಕರಿಸುವವರ ಹೆಸರು:" : "Recipient's Name:"}
                  </label>
                  <input
                    type="text"
                    value={recipientName}
                    maxLength={50}
                    onChange={(e) => setRecipientName(e.target.value)}
                    placeholder="e.g. Priya"
                    className="w-full p-2.5 bg-[#FBF8F2] border border-[#D9CFBF] rounded-xl text-xs text-[#1D1A17] focus:outline-hidden focus:border-[#5F252D]"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#1D1A17] block mb-1">
                    {lang === "kn" ? "ಕಳುಹಿಸುವ ಊರು:" : "Sending To (City):"}
                  </label>
                  <input
                    type="text"
                    value={recipientCity}
                    maxLength={50}
                    onChange={(e) => setRecipientCity(e.target.value)}
                    placeholder="e.g. Mysuru, Pune"
                    className="w-full p-2.5 bg-[#FBF8F2] border border-[#D9CFBF] rounded-xl text-xs text-[#1D1A17] focus:outline-hidden focus:border-[#5F252D]"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#1D1A17] block mb-1">
                    {lang === "kn" ? "ನಿಮ್ಮ ಹೆಸರು (ಕಳುಹಿಸುವವರು):" : "Your Name (Sender):"}
                  </label>
                  <input
                    type="text"
                    value={senderName}
                    maxLength={50}
                    onChange={(e) => setSenderName(e.target.value)}
                    placeholder="e.g. Amrutha"
                    className="w-full p-2.5 bg-[#FBF8F2] border border-[#D9CFBF] rounded-xl text-xs text-[#1D1A17] focus:outline-hidden focus:border-[#5F252D]"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* CTA Button & Baseline Alignment */}
          <div className="pt-2">
            <button
              onClick={handleSendGift}
              className="bg-[#5F252D] hover:bg-[#461920] text-[#F4EFE6] px-8 py-3.5 rounded-full text-sm font-semibold transition-smooth shadow-md flex items-center justify-center gap-2 cursor-pointer w-full sm:w-auto"
            >
              <Send className="w-4 h-4 text-[#F4EFE6]" />
              <span>
                {lang === "kn"
                  ? `ಈ ಬುಟ್ಟಿಯನ್ನು ಪ್ಯಾಕ್ ಮಾಡಿ ಕಳಿಸಿ (₹${selectedMeal.price})`
                  : `Pack & Gift This Basket (₹${selectedMeal.price})`}
              </span>
            </button>
            {error && <p role="alert" className="text-xs text-[#B45431] font-semibold mt-2.5">{error}</p>}
            {sentSuccess && (
              <span className="text-xs text-[#506D41] font-semibold mt-2.5 inline-flex items-center gap-1.5 animate-in fade-in">
                <Check className="w-3.5 h-3.5 text-[#506D41]" />
                <span>
                  {lang === "kn" ? "ಉಡುಗೊರೆ ತಟ್ಟೆ ತಟ್ಟೆಗೆ ಸೇರಿಸಲಾಗಿದೆ!" : "Added to your plate! Enter their address at checkout."}
                </span>
              </span>
            )}
          </div>
        </div>

        {/* Right Column: Authentic Stationery Postcard Preview */}
        <div className="w-full lg:col-span-5 flex flex-col justify-between">
          <div data-reveal="post" className="h-full bg-gradient-to-br from-[#FFFDF9] via-[#FAF6EE] to-[#F3EDE2] border-2 border-[#D4C7B3] rounded-3xl p-5 sm:p-7 shadow-2xl relative flex flex-col justify-between gap-6 overflow-hidden">
            {/* Cotton Paper Subtle Texture Watermark */}
            <div className="absolute inset-0 pointer-events-none opacity-[0.03] bg-[radial-gradient(#1D1A17_1px,transparent_1px)] [background-size:12px_12px]" />

            {/* Inner Fine Postal Border (Deckle edge / postal border effect) */}
            <div className="absolute inset-2 border border-[#E3D8C8] rounded-2xl pointer-events-none" />

            {/* Top Postcard Bar: Heritage Post Office Heading & Vintage Illustrated Stamp */}
            <div className="flex items-start justify-between border-b border-[#D8CCBA] pb-4 relative z-10">
              <div className="flex flex-col gap-0.5">
                <span className="font-serif-brand text-xs font-bold uppercase tracking-widest text-[#5F252D]">
                  {lang === "kn" ? "ಖಾದ್ಯಂ ಅಂಚೆ ಸೇವೆ" : "Khaadyam Dâk Sevâ"}
                </span>
                <span className="font-serif-brand text-2xl text-[#1D1A17] font-semibold leading-none">
                  {lang === "kn" ? "ಅಂಚೆ ಕಾರ್ಡ್ · POST CARD" : "POST CARD"}
                </span>
                <span className="text-[10px] text-[#7A6F62] uppercase tracking-wider font-medium mt-1">
                  {lang === "kn"
                    ? "ದಾವಣಗೆರೆ ಪರಂಪರೆ ಕೇಂದ್ರ • ವಿಶೇಷ ಅಂಚೆ"
                    : "Davangere Heritage Dispatch • Express"}
                </span>
              </div>

              {/* Vintage Illustrated Stamp Graphic with Perforated Edges & Cancellation Waves */}
              <div className="relative shrink-0">
                {/* Stamp Container with serrated edges simulation */}
                <div className="w-20 h-24 sm:w-22 sm:h-26 bg-[#FDF9F2] border-2 border-dashed border-[#8B3A44] p-1.5 rounded-xs shadow-sm flex flex-col justify-between items-center text-center relative overflow-hidden bg-cover">
                  {/* Stamp Header */}
                  <div className="w-full flex items-center justify-between text-[8px] font-bold text-[#8B3A44] border-b border-[#8B3A44]/30 pb-0.5">
                    <span>KARNATAKA</span>
                    <span>₹5.00</span>
                  </div>

                  {/* Stamp Illustration: Davangere Heritage Bharani & Pestle */}
                  <div className="my-auto flex flex-col items-center">
                    <svg
                      className="w-8 h-8 text-[#8B3A44]"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                    >
                      {/* Heritage Bharani Jar & Mortar */}
                      <path d="M7 6h10M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2" />
                      <path d="M5 10c0-2 1.5-4 4-4h6c2.5 0 4 2 4 4v7a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3v-7z" fill="#8B3A44" fillOpacity="0.1" />
                      <path d="M9 13h6M12 10v6" />
                      <circle cx="12" cy="18" r="1.5" fill="#8B3A44" />
                    </svg>
                    <span className="text-[7px] font-serif-brand font-bold uppercase tracking-tight text-[#8B3A44] mt-0.5">
                      DAVANGERE
                    </span>
                  </div>

                  {/* Stamp Denomination Footer */}
                  <div className="w-full text-[7px] font-bold text-[#8B3A44] border-t border-[#8B3A44]/30 pt-0.5 uppercase tracking-tighter">
                    POSTAGE PAID
                  </div>
                </div>

                {/* Overlapping Authentic Circular Postmark (Cancellation Stamp) */}
                <div className="absolute -bottom-3 -left-5 w-14 h-14 rounded-full border border-[#1E3A8A]/60 flex flex-col items-center justify-center text-[#1E3A8A] transform -rotate-12 pointer-events-none bg-[#FAF6EE]/30 backdrop-blur-[0.5px]">
                  <div className="w-12 h-12 rounded-full border border-dashed border-[#1E3A8A]/50 flex flex-col items-center justify-center p-0.5">
                    <span className="text-[6px] font-bold tracking-tighter uppercase">DAVANGERE</span>
                    <span className="text-[6.5px] font-bold text-[#8B3A44]">G.P.O.</span>
                    <span className="text-[5.5px] font-mono tracking-tighter">1974</span>
                  </div>
                </div>

                {/* Cancellation Waves slicing across stamp into the postcard */}
                <svg
                  className="absolute -left-12 top-6 w-16 h-8 text-[#1E3A8A]/60 pointer-events-none"
                  viewBox="0 0 64 32"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.2"
                >
                  <path d="M0 6 Q 8 2, 16 6 T 32 6 T 48 6 T 64 6" />
                  <path d="M0 14 Q 8 10, 16 14 T 32 14 T 48 14 T 64 14" />
                  <path d="M0 22 Q 8 18, 16 22 T 32 22 T 48 22 T 64 22" />
                </svg>
              </div>
            </div>

            {/* Postcard Center: Salutation, Personal Note in Royal Ink Script & Sender Sign-off */}
            <div className="flex-1 flex flex-col justify-center gap-3 relative z-10 py-1">
              {/* Recipient Greeting in Handwriting */}
              <p className="font-handwriting text-2xl sm:text-3xl text-[#1E3A8A] font-normal tracking-wide">
                {lang === "kn" ? "ಪ್ರೀತಿಯ" : "Dear"}{" "}
                <span className="underline decoration-[#1E3A8A]/30 underline-offset-4 font-semibold">
                  {recipientName || (lang === "kn" ? "ಸ್ನೇಹಿತರಿಗೆ" : "Friend")}
                </span>
                ,
              </p>

              {/* Personal Handwritten Message in Royal Blue Ink */}
              <div className="min-h-[100px] flex items-center">
                <p className="font-handwriting text-xl sm:text-[25px] text-[#1E3A8A] leading-relaxed italic tracking-wide">
                  &ldquo;{giftNote || (lang === "kn" ? "ನಿಮ್ಮ ಸಂದೇಶ ಇಲ್ಲಿ ಸುಂದರ ಕೈಬರಹದಲ್ಲಿ ಕಾಣಿಸುತ್ತದೆ..." : "Your personal note appears here in Amma's kitchen handwriting...")}&rdquo;
                </p>
              </div>

              {/* Sign-off in Handwriting */}
              <div className="flex flex-col items-end pt-1">
                <p className="font-handwriting text-lg sm:text-xl text-[#1E3A8A] italic">
                  {lang === "kn" ? "ಪ್ರೀತಿಯಿಂದ & ಆಶೀರ್ವಾದಗಳೊಂದಿಗೆ," : "With love & warm memories,"}
                </p>
                <p className="font-handwriting text-2xl sm:text-3xl text-[#1E3A8A] font-bold tracking-wide">
                  — {senderName || (lang === "kn" ? "[ನಿಮ್ಮ ಹೆಸರು]" : "[Your Name]")}
                </p>
              </div>
            </div>

            {/* Postcard Footer: Address Delivery Lines & Kitchen Guarantee */}
            <div className="border-t border-[#D8CCBA] pt-3.5 flex flex-col sm:flex-row items-start sm:items-end justify-between gap-3 relative z-10">
              {/* Destination Address Mockup */}
              <div className="flex flex-col gap-0.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#7A6F62]">
                  {lang === "kn" ? "ತಲುಪಬೇಕಾದ ವಿಳಾಸ:" : "Deliver To (Destination):"}
                </span>
                <p className="text-xs font-serif-brand font-medium text-[#1D1A17]">
                  {recipientName || "Recipient"} • {recipientCity || "Any City"}
                </p>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#506D41]" />
                  <span className="text-[10px] text-[#5A5048]">
                    {lang === "kn" ? "ದಾವಣಗೆರೆ ಕೇಂದ್ರದಿಂದ ನೇರ ರವಾನೆ" : "Dispatched directly from Davangere kitchen"}
                  </span>
                </div>
              </div>

              {/* Amma's Handwritten Guarantee Stamp */}
              <div className="flex items-center gap-1.5 bg-[#FAF6EE] border border-[#D9CFBF] px-3 py-1.5 rounded-full shadow-2xs self-end sm:self-auto">
                <Sparkles className="w-3.5 h-3.5 text-[#5F252D]" />
                <span className="text-[11px] font-medium text-[#5F252D]">
                  {lang === "kn" ? "ಅಸಲಿ ಶಾಯಿಯಲ್ಲಿ ಕೈಬರಹ" : "Handwritten in Real Ink"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

      {/* Gifting Care & Trust Notes */}
      <section className="w-full pt-16 pb-10 md:pt-20 md:pb-12 px-4 md:px-8">
        <div className="max-w-7xl mx-auto flex flex-col gap-10">
          <div className="text-center max-w-2xl mx-auto flex flex-col gap-2">
            <span className="text-xs font-semibold uppercase tracking-widest text-[#5F252D]">
              {lang === "kn" ? "ಉಡುಗೊರೆ ಪೆಟ್ಟಿಗೆಯ ವಿಶೇಷತೆ" : "The Khaadyam Gifting Promise"}
            </span>
            <h3 className="font-serif-brand text-2xl md:text-3xl text-[#1D1A17]">
              {lang === "kn"
                ? "ದೂರದಲ್ಲಿದ್ದರೂ ಮನೆಯ ಪ್ರೀತಿ ತಲುಪಿಸುವ ರೀತಿ"
                : "How Amma packs every gift box"}
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Promise 1: Handwritten With Real Ink (Fountain Pen Nib) */}
            <div data-reveal className="bg-[#FBF8F2] border border-[#E2D9CA] rounded-2xl p-6 flex flex-col gap-3 hover:border-[#D0C2AE] transition-smooth shadow-xs">
              <div className="w-12 h-12 rounded-2xl bg-[#5F252D]/10 border border-[#5F252D]/20 flex items-center justify-center text-[#5F252D]">
                <svg
                  className="w-6 h-6 text-[#5F252D]"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  {/* Calligraphy Fountain Pen Nib */}
                  <path d="M12 2L19 9L15 13L12 10L9 13L5 9L12 2Z" fill="#5F252D" fillOpacity="0.08" />
                  <path d="M12 10V18" />
                  <circle cx="12" cy="15" r="1.2" fill="currentColor" />
                  <path d="M19 9L21 21L12 18L3 21L5 9" />
                </svg>
              </div>
              <h4 className="font-serif-brand text-lg text-[#1D1A17]">
                {lang === "kn" ? "ಅಸಲಿ ಕೈಬರಹ ಕಾರ್ಡ್" : "Handwritten With Real Ink"}
              </h4>
              <p className="text-xs text-[#5A5048] leading-relaxed">
                {lang === "kn"
                  ? "ಯಾವುದೇ ಕಂಪ್ಯೂಟರ್ ಪ್ರಿಂಟ್ ಅಲ್ಲ. ಅಮ್ಮನ ತಂಡವೇ ನಿಮ್ಮ ಸಂದೇಶವನ್ನು ನಿಜವಾದ ಶಾಯಿಯಲ್ಲಿ ಅಂಚೆ ಕಾರ್ಡ್ ಮೇಲೆ ಬರೆಯುತ್ತದೆ."
                  : "Zero digital printouts. Amma's kitchen team writes your personal note word-for-word in real ink on a heavy textured postcard."}
              </p>
            </div>

            {/* Promise 2: No Price Tags Inside (Crossed-Out Rupee Tag) */}
            <div data-reveal className="bg-[#FBF8F2] border border-[#E2D9CA] rounded-2xl p-6 flex flex-col gap-3 hover:border-[#D0C2AE] transition-smooth shadow-xs">
              <div className="w-12 h-12 rounded-2xl bg-[#5F252D]/10 border border-[#5F252D]/20 flex items-center justify-center text-[#5F252D]">
                <svg
                  className="w-6 h-6 text-[#5F252D]"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  {/* Price Tag Outline */}
                  <path d="M12.5 3H6a2 2 0 0 0-2 2v6.5a2 2 0 0 0 .59 1.41l7.5 7.5a2 2 0 0 0 2.82 0l4.5-4.5a2 2 0 0 0 0-2.82l-7.5-7.5A2 2 0 0 0 12.5 3z" />
                  <circle cx="8" cy="7" r="1.5" fill="currentColor" />
                  {/* Crossed-out Rupee Slash */}
                  <line x1="12" y1="10" x2="18" y2="16" stroke="#8B3A44" strokeWidth="2.2" strokeLinecap="round" />
                  <line x1="13" y1="12" x2="16" y2="12" stroke="currentColor" strokeWidth="1.5" />
                </svg>
              </div>
              <h4 className="font-serif-brand text-lg text-[#1D1A17]">
                {lang === "kn" ? "ಬೆಲೆಯ ಚೀಟಿ ಇಲ್ಲದೆ ರವಾನೆ" : "No Price Tags Inside"}
              </h4>
              <p className="text-xs text-[#5A5048] leading-relaxed">
                {lang === "kn"
                  ? "ಪೆಟ್ಟಿಗೆಯೊಳಗೆ ಯಾವುದೇ ಬಿಲ್ ಅಥವಾ ಬೆಲೆಯ ವಿವರ ಇರುವುದಿಲ್ಲ. ಡಿಜಿಟಲ್ ರಸೀದಿ ನೇರವಾಗಿ ನಿಮ್ಮ ಮೊಬೈಲ್‌ಗೆ ಮಾತ್ರ ಬರುತ್ತದೆ."
                  : "We ensure invoices and price tags are never placed inside the gift box. Digital receipts go directly and privately to you."}
              </p>
            </div>

            {/* Promise 3: Airtight Heritage Seal (Airtight Wax Seal with Ribbons) */}
            <div data-reveal className="bg-[#FBF8F2] border border-[#E2D9CA] rounded-2xl p-6 flex flex-col gap-3 hover:border-[#D0C2AE] transition-smooth shadow-xs">
              <div className="w-12 h-12 rounded-2xl bg-[#5F252D]/10 border border-[#5F252D]/20 flex items-center justify-center text-[#5F252D]">
                <svg
                  className="w-6 h-6 text-[#5F252D]"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  {/* Scalloped Wax Seal Medallion */}
                  <circle cx="12" cy="10" r="6.5" fill="#5F252D" fillOpacity="0.08" />
                  <circle cx="12" cy="10" r="3" strokeWidth="1.4" />
                  <path d="M12 4v2M12 14v2M6 10h2M16 10h2" strokeWidth="1.2" />
                  {/* Hanging Wax Seal Ribbons */}
                  <path d="M9.5 16L8 21.5L12 19.5L16 21.5L14.5 16" fill="#5F252D" fillOpacity="0.1" />
                </svg>
              </div>
              <h4 className="font-serif-brand text-lg text-[#1D1A17]">
                {lang === "kn" ? "ಸುವಾಸನೆ ಉಳಿಯುವ ಸೀಲ್" : "Airtight Heritage Seal"}
              </h4>
              <p className="text-xs text-[#5A5048] leading-relaxed">
                {lang === "kn"
                  ? "ಪ್ರತಿ ಚಟ್ನಿ ಪುಡಿ ಮತ್ತು ಗೊಜ್ಜು ಗಾಳಿ ಸೋಕದಂತೆ ಸೀಲ್ ಆಗಿರುತ್ತದೆ. ಪ್ರಯಾಣದಲ್ಲಿ ಯಾವುದೇ ಸೋರುವಿಕೆ ಇರುವುದಿಲ್ಲ."
                  : "Every podi and preserve is sealed in multi-layer airtight pouches inside festive rigid boxes so freshness lasts 6+ months."}
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

