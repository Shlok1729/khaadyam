"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Minus, Plus, Trash2, X } from "lucide-react";
import React, { useEffect, useRef, useState } from "react";
import { bowlPicture, PLATE_HOLDS, ServingPlate } from "@/components/ServingPlate";
import { useKhaadyam } from "@/context/KhaadyamContext";
import { Product } from "@/data/catalog";
import { FREE_DELIVERY_FROM, MAX_QUANTITY, ResolvedLine } from "@/lib/pricing";
import { productImage } from "@/lib/product-image";

const ALWAYS_GOOD = ["rice-papad", "lime-pickle", "groundnut-chatnipudi", "chakkuli"];

/** The cart, shown as a brass plate that holds a bowl of everything in it. */
export function PlateDrawer() {
  const { isPlateOpen, setIsPlateOpen, plateItems, plateItemCount, openProduct, lang } = useKhaadyam();
  const dialog = useRef<HTMLDialogElement>(null);
  const pathname = usePathname();
  const kn = lang === "kn";
  const serif = kn ? "font-kannada" : "font-serif-brand";
  const close = () => setIsPlateOpen(false);

  useEffect(() => {
    if (isPlateOpen) dialog.current?.showModal();
    else dialog.current?.close();
  }, [isPlateOpen]);

  const latest = useRef(close);
  useEffect(() => {
    latest.current = close;
  });
  useEffect(() => latest.current(), [pathname]);

  return (
    <dialog
      ref={dialog}
      aria-labelledby="plate-title"
      onClose={close}
      onClick={(event) => event.target === event.currentTarget && close()}
      className="plate-drawer ml-auto mr-0 my-0 w-full max-w-lg h-dvh max-h-none overflow-hidden bg-[#FAF9F5] text-[#1D1A17]"
    >
      {/* One painted wall behind both the bar, which stays, and the plate, which scrolls under it */}
      <div className="wall absolute inset-x-0 top-0 h-96" style={{ "--wall": "#7C2F37", "--grain": 0.26, "--shade": 0.2 } as React.CSSProperties} />
      <div className="relative z-10 h-full flex flex-col">
        <div className="shrink-0 pl-5 md:pl-7 pr-4 py-4 flex items-center gap-3 text-[#FFF6E4]">
          <h2 id="plate-title" className={`text-3xl md:text-4xl leading-11 ${serif}`}>{kn ? "ನಿಮ್ಮ ತಟ್ಟೆ" : "Your plate"}</h2>
          <p role="status" className="mr-auto pt-1.5 text-base">
            {plateItemCount === 0 ? "" : kn ? `${plateItemCount} ಪ್ಯಾಕ್` : `${plateItemCount} ${plateItemCount === 1 ? "pack" : "packs"}`}
          </p>
          <button type="button" onClick={close} aria-label={kn ? "ಮುಚ್ಚಿ" : "Close"} className="shrink-0 w-11 h-11 rounded-full bg-[#EFE5D6] text-[#5F252D] hover:bg-[#FFCF70] transition-smooth flex items-center justify-center cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain flex flex-col">
          <ServingPlate
            products={plateItems.slice(0, PLATE_HOLDS).map((item) => item.product)}
            label={(p) => (kn ? p.kannadaTitle : p.title)}
            onOpen={openProduct}
            className={`shrink-0 mx-auto mt-2 mb-7 ${plateItems.length ? "w-[min(56%,24dvh)]" : "w-[min(62%,32dvh)]"}`}
          />
          <div className="flex-1 bg-[#FAF9F5]">{plateItems.length ? <Filled /> : <Empty />}</div>
        </div>
        {plateItems.length > 0 && <Total />}
      </div>
    </dialog>
  );
}

function Bowl({ product, className }: { product: Product; className: string }) {
  const photo = productImage(product);
  return (
    <span className={`relative shrink-0 rounded-full overflow-hidden ${className}`}>
      <Image src={photo ?? bowlPicture(product)} alt="" fill sizes="120px" className={photo ? "object-cover" : "scale-[1.42]"} />
    </span>
  );
}

function Filled() {
  const { plateItems, addToPlate, isSoldOut, catalog, boxNote, setBoxNote, lang } = useKhaadyam();
  const [removed, setRemoved] = useState<ResolvedLine | null>(null);
  const kn = lang === "kn";
  const onPlate = new Set(plateItems.map((item) => item.product.id));

  // First whatever shares a meal with something on the plate
  const mates = catalog.meals.filter((meal) => meal.includedProductIds.some((id) => onPlate.has(id))).flatMap((meal) => meal.includedProductIds);
  const suggestions = [...new Set([...mates, ...ALWAYS_GOOD])].filter((id) => !onPlate.has(id) && !isSoldOut(id)).flatMap((id) => catalog.getProduct(id) ?? []).slice(0, 4);

  return (
    <div className="px-5 md:px-7 pb-7">
      {removed && !onPlate.has(removed.product.id) && (
        <p role="status" className="mt-4 pl-4 rounded-xl bg-[#EFE5D6] flex items-center justify-between gap-3 text-base">
          {kn ? `${removed.product.kannadaTitle} ತೆಗೆಯಲಾಗಿದೆ` : `${removed.product.title} removed`}
          <button type="button" onClick={() => addToPlate(removed.product, removed.variant, removed.quantity)} className="min-h-12 px-4 font-semibold text-[#5F252D] underline underline-offset-4 cursor-pointer">{kn ? "ಹಿಂದಕ್ಕೆ ಹಾಕಿ" : "Undo"}</button>
        </p>
      )}

      <ul>
        {plateItems.map((item) => <Row key={item.variant.id} item={item} onRemoved={() => setRemoved(item)} />)}
      </ul>

      {suggestions.length > 0 && (
        <section className="mt-7">
          <h3 className={`text-2xl ${kn ? "font-kannada" : "font-serif-brand"}`}>{kn ? "ಇದರ ಜೊತೆ ಇದೂ?" : "Goes well with this"}</h3>
          <ul className="mt-3 -mx-5 md:-mx-7 px-5 md:px-7 flex gap-3 overflow-x-auto scrollbar-none snap-x scroll-px-5 md:scroll-px-7">
            {suggestions.map((product) => (
              <li key={product.id} className="snap-start shrink-0 w-38 rounded-2xl bg-[#EFE5D6] p-3 flex flex-col items-center text-center">
                <Bowl product={product} className="w-20 h-20" />
                <span className="mt-2 mb-3 text-base font-medium leading-tight">{kn ? product.kannadaTitle : product.title}</span>
                <button type="button" onClick={() => addToPlate(product)} aria-label={`${kn ? "ತಟ್ಟೆಗೆ ಹಾಕಿ" : "Add to plate"}: ${kn ? product.kannadaTitle : product.title}`}
                  className="mt-auto w-full h-11 rounded-full border border-[#5F252D] text-[#5F252D] hover:bg-[#5F252D] hover:text-[#FFF6E4] text-base font-semibold transition-smooth flex items-center justify-center gap-1 cursor-pointer">
                  <Plus aria-hidden className="w-4 h-4" />₹{product.variants[0].price}
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <label className="mt-7 block">
        <span className={`text-2xl ${kn ? "font-kannada" : "font-serif-brand"}`}>{kn ? "ಪೆಟ್ಟಿಗೆಗೆ ಒಂದು ಸಂದೇಶ" : "A note for the box"}</span>
        <textarea
          rows={2} maxLength={500} value={boxNote} onChange={(event) => setBoxNote(event.target.value)}
          placeholder={kn ? "ಬೇಕಿದ್ದರೆ ಮಾತ್ರ. ಉದಾ: ಅಜ್ಜಿಗೆ ಪ್ರೀತಿಯಿಂದ" : "Optional, for example: With love for Ajji"}
          className="mt-2 w-full p-4 rounded-2xl bg-white border border-[#D9CFBF] text-base placeholder:text-[#6B6157] focus:outline-2 outline-[#5F252D] resize-none"
        />
      </label>
    </div>
  );
}

function Row({ item, onRemoved }: { item: ResolvedLine; onRemoved: () => void }) {
  const { updateQuantity, removeFromPlate, isSoldOut, openProduct, lang } = useKhaadyam();
  const kn = lang === "kn";
  const { product, variant, quantity } = item;
  const title = kn ? product.kannadaTitle : product.title;
  const remove = () => {
    removeFromPlate(variant.id);
    onRemoved();
  };
  const step = "w-11 h-full flex items-center justify-center cursor-pointer disabled:opacity-35 disabled:cursor-default";

  return (
    <li className="py-4 flex gap-4 border-b border-[#E2D9CA]">
      <button type="button" onClick={(event) => openProduct(product, event.currentTarget)} aria-label={`${kn ? "ವಿವರ ನೋಡಿ" : "Quick view"}: ${title}`} className="shrink-0 self-start rounded-full cursor-pointer">
        <Bowl product={product} className="block w-18 h-18" />
      </button>
      <div className="flex-1 min-w-0">
        <div className="flex justify-between gap-3 text-lg leading-snug">
          <span className="font-medium">{title}</span>
          <span className="font-semibold tabular-nums">₹{variant.price * quantity}</span>
        </div>
        <p className="text-base text-[#5A5048]">
          {isSoldOut(product.id) ? <strong className="font-semibold text-[#5F252D]">{kn ? "ಖಾಲಿಯಾಗಿದೆ" : "Sold out"}</strong> : `${variant.weight}${quantity > 1 ? `, ₹${variant.price} ${kn ? "ಒಂದಕ್ಕೆ" : "each"}` : ""}`}
        </p>
        <div className="mt-2 flex items-center justify-between">
          <div role="group" aria-label={`${kn ? "ಎಷ್ಟು ಪ್ಯಾಕ್" : "How many packs"}: ${title}`} className="h-11 flex items-center rounded-full border border-[#5F252D]/35">
            <button type="button" aria-label={kn ? "ಒಂದು ಕಡಿಮೆ" : "One less"} disabled={quantity <= 1} onClick={() => updateQuantity(variant.id, quantity - 1)} className={step}><Minus className="w-4 h-4" /></button>
            <span aria-live="polite" className="w-6 text-center text-base font-semibold tabular-nums">{quantity}</span>
            <button type="button" aria-label={kn ? "ಒಂದು ಹೆಚ್ಚು" : "One more"} disabled={quantity >= MAX_QUANTITY} onClick={() => updateQuantity(variant.id, quantity + 1)} className={step}><Plus className="w-4 h-4" /></button>
          </div>
          <button type="button" onClick={remove} aria-label={`${kn ? "ತೆಗೆಯಿರಿ" : "Remove"}: ${title}`} className="w-11 h-11 -mr-3 flex items-center justify-center text-[#5A5048] hover:text-[#5F252D] cursor-pointer">
            <Trash2 className="w-5 h-5" />
          </button>
        </div>
      </div>
    </li>
  );
}

function Total() {
  const { plateItems, plateSubtotal, deliveryFee, plateTotal, isSoldOut, setIsPlateOpen, lang } = useKhaadyam();
  const kn = lang === "kn";
  const missing = FREE_DELIVERY_FROM - plateSubtotal;
  const soldOut = plateItems.filter((item) => isSoldOut(item.product.id)).map((item) => (kn ? item.product.kannadaTitle : item.product.title));
  const button = "mt-3 h-14 rounded-full text-base font-semibold flex items-center justify-center";

  return (
    <div className="shrink-0 px-5 md:px-7 pt-4 pb-5 bg-[#EFE5D6]">
      <p className="text-base">
        {missing > 0
          ? kn ? <>ಇನ್ನೂ <strong className="font-semibold">₹{missing}</strong> ಸೇರಿಸಿದರೆ ವಿತರಣೆ ಉಚಿತ</> : <>Add <strong className="font-semibold">₹{missing}</strong> more and delivery is free</>
          : kn ? "ನಿಮಗೆ ವಿತರಣೆ ಉಚಿತ" : "Your delivery is free"}
      </p>
      {missing > 0 && (
        <div aria-hidden className="mt-2 h-1.5 rounded-full bg-[#D9CBB4] overflow-hidden">
          <div className="h-full rounded-full bg-[#5F252D] origin-left transition-transform duration-500" style={{ transform: `scaleX(${plateSubtotal / FREE_DELIVERY_FROM})` }} />
        </div>
      )}
      <div className="mt-3 flex items-end justify-between gap-4">
        <span className="text-base text-[#3D352E]">{kn ? (deliveryFee ? `ಪದಾರ್ಥಗಳು ₹${plateSubtotal}, ವಿತರಣೆ ₹${deliveryFee}` : "ಒಟ್ಟು") : deliveryFee ? `Food ₹${plateSubtotal}, delivery ₹${deliveryFee}` : "Total"}</span>
        <strong className="text-3xl leading-none font-semibold tabular-nums">₹{plateTotal}</strong>
      </div>
      {soldOut.length > 0 ? (
        <p role="alert" className={`${button} px-5 text-center leading-tight border border-[#5F252D] text-[#5F252D]`}>{kn ? `${soldOut[0]} ಖಾಲಿಯಾಗಿದೆ. ಮುಂದುವರಿಯಲು ತೆಗೆಯಿರಿ.` : `${soldOut[0]} is sold out. Remove it to go on.`}</p>
      ) : (
        <Link href="/checkout" onClick={() => setIsPlateOpen(false)} className={`${button} bg-[#5F252D] hover:bg-[#461920] text-[#FFF6E4] transition-smooth`}>{kn ? "ವಿಳಾಸ ಮತ್ತು ಪಾವತಿಗೆ" : "Go to checkout"}</Link>
      )}
    </div>
  );
}

function Empty() {
  const { catalog, addMealToPlate, isSoldOut, setIsPlateOpen, lang } = useKhaadyam();
  const kn = lang === "kn";
  const meals = catalog.meals.filter((meal) => !meal.includedProductIds.some(isSoldOut)).slice(0, 4);
  return (
    <div className="px-5 md:px-7 py-7">
      <h3 className={`text-2xl md:text-3xl ${kn ? "font-kannada" : "font-serif-brand"}`}>{kn ? "ಇನ್ನೂ ಖಾಲಿ ಇದೆ. ಇಡೀ ಊಟದಿಂದ ಶುರುಮಾಡೋಣವೇ?" : "Nothing on it yet. Start with a whole meal?"}</h3>
      <ul className="mt-2">
        {meals.map((meal) => (
          <li key={meal.id} className="py-3 flex items-center justify-between gap-4 border-b border-[#E2D9CA]">
            <span>
              <span className="block text-lg font-medium leading-snug">{kn ? meal.kannadaTitle : meal.title}</span>
              <span className="block text-base text-[#5A5048] leading-snug">{kn ? meal.kannadaDescription : meal.description}</span>
            </span>
            <button type="button" onClick={() => addMealToPlate(meal)} aria-label={`${kn ? "ತಟ್ಟೆಗೆ ಹಾಕಿ" : "Add to plate"}: ${kn ? meal.kannadaTitle : meal.title}`}
              className="shrink-0 h-11 px-4 rounded-full border border-[#5F252D] text-[#5F252D] hover:bg-[#5F252D] hover:text-[#FFF6E4] text-base font-semibold transition-smooth flex items-center gap-1 cursor-pointer">
              <Plus aria-hidden className="w-4 h-4" />₹{meal.price}
            </button>
          </li>
        ))}
      </ul>
      <Link href="/pantry" onClick={() => setIsPlateOpen(false)} className="mt-6 h-14 rounded-full bg-[#5F252D] hover:bg-[#461920] text-[#FFF6E4] text-base font-semibold transition-smooth flex items-center justify-center">
        {kn ? `ಎಲ್ಲಾ ${catalog.products.length} ಪದಾರ್ಥಗಳನ್ನು ನೋಡಿ` : `See all ${catalog.products.length} products`}
      </Link>
    </div>
  );
}
