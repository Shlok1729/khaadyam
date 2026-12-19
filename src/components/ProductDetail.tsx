"use client";

import Link from "next/link";
import { ArrowDown } from "lucide-react";
import React, { useEffect, useRef, useState } from "react";
import { BuyControls } from "@/components/BuyControls";
import { ProductCard } from "@/components/ProductCard";
import { PictureNote, ProductPhoto } from "@/components/ProductPhoto";
import { onScroll } from "@/components/ScrollEffects";
import { ServingPlate } from "@/components/ServingPlate";
import { useToast } from "@/components/Toast";
import { useKhaadyam } from "@/context/KhaadyamContext";
import { FOOD_FAMILIES, MealPlate, Product } from "@/data/catalog";
import { productImage } from "@/lib/product-image";

export function ProductDetail({ initial }: { initial: Product }) {
  const { lang, catalog } = useKhaadyam();
  const [toast, showToast] = useToast();
  const product = catalog.getProduct(initial.id) ?? initial;
  const family = FOOD_FAMILIES.find((f) => f.id === product.familyId);
  const meal = catalog.meals.find((m) => m.includedProductIds.includes(product.id));
  const kn = lang === "kn";
  const serif = kn ? "font-kannada" : "font-serif-brand";
  const buy = useRef<HTMLDivElement>(null);

  // The ones after this in the pantry, its own family first
  const index = catalog.products.findIndex((p) => p.id === product.id);
  const others = [...catalog.products.slice(index + 1), ...catalog.products.slice(0, Math.max(index, 0))].filter((p) => p.id !== product.id);
  const isFamily = (p: Product) => p.familyId === product.familyId;
  const related = [...others.filter(isFamily), ...others.filter((p) => !isFamily(p))].slice(0, 4);

  const details: [string, React.ReactNode][] = [];
  if (!kn && product.goesWith.length) details.push(["Goes with", product.goesWith.join(", ")]);
  details.push([
    kn ? "ಸಾಮಗ್ರಿಗಳು" : "Ingredients",
    product.ingredients ?? (
      <>
        {kn ? "ಪ್ಯಾಕ್ ಮೇಲಿನ ಲೇಬಲ್ ನೋಡಿ. ಅಲರ್ಜಿ ಇದ್ದರೆ " : "Printed on the pack. If you have an allergy, "}
        <Link href="/policies/contact" className="text-[#5F252D] underline underline-offset-4">{kn ? "ಮೊದಲು ಕೇಳಿ" : "ask us before ordering"}</Link>.
      </>
    ),
  ]);
  if (product.nutrition) details.push([kn ? "ಪೌಷ್ಟಿಕಾಂಶ" : "Nutrition", product.nutrition]);
  if (product.shelfLife) details.push([kn ? "ಬಾಳಿಕೆ" : "Shelf life", product.shelfLife]);

  return (
    <main className="w-full">
      {toast}
      <PhoneBuyBar product={product} watch={buy} />
      <section className="wall overflow-x-clip text-[#FFF6E4]" style={{ "--wall": "#7C2F37", "--grain": 0.26, "--shade": 0.2 } as React.CSSProperties}>
        <div className="relative z-10 max-w-7xl mx-auto px-4 md:px-8 pt-2 md:pt-5 pb-8 md:pb-14">
          <nav aria-label={kn ? "ನೀವು ಇಲ್ಲಿದ್ದೀರಿ" : "Breadcrumb"} className="flex items-center gap-2 text-base">
            <Link href="/pantry" className="min-h-11 inline-flex items-center hover:text-[#FFCF70]">{kn ? "ಅಡುಗೆಮನೆ" : "Pantry"}</Link>
            {family && (
              <>
                <span aria-hidden>/</span>
                <Link href={`/pantry#${family.id}`} className="min-h-11 inline-flex items-center hover:text-[#FFCF70]">{kn ? family.kannadaName : family.name}</Link>
              </>
            )}
          </nav>
          {/* Phones: the buy buttons fill the first screen, so this says there is more about it below */}
          <a href="#details" className="md:hidden absolute z-20 right-4 top-2 h-11 px-3 rounded-full border border-[#FFF6E4]/45 text-base font-medium flex items-center gap-1 hover:bg-[#FFF6E4] hover:text-[#5F252D] transition-smooth">
            {kn ? "ವಿವರಗಳು" : "Details"}
            <ArrowDown aria-hidden className="w-4 h-4" />
          </a>
          <div className="grid md:grid-cols-2 gap-4 md:gap-12 lg:gap-16 items-center">
            <div className={`relative aspect-square w-full max-w-[17rem] max-md:[@media(min-height:701px)_and_(max-height:800px)]:max-w-[12.5rem] max-md:[@media(max-height:700px)]:max-w-[9.5rem] md:max-w-[34rem] mx-auto ${productImage(product) ? "rounded-2xl overflow-hidden" : "serve"}`}>
              <ProductPhoto product={product} sizes="(min-width: 768px) 640px, 85vw" />
            </div>
            <div className="flex flex-col gap-5 md:gap-8">
              <div>
                <h1 className={`text-5xl lg:text-7xl leading-[1.08] text-balance ${serif}`}>{kn ? product.kannadaTitle : product.title}</h1>
                {!kn && <p lang="kn" className="font-kannada text-xl md:text-2xl text-[#FFCF70] mt-2 md:mt-3">{product.kannadaTitle}</p>}
                {!kn && product.tagline && <p className="text-base md:text-xl mt-2 md:mt-4">{product.tagline}</p>}
              </div>
              <div ref={buy} className="contents"><BuyControls product={product} dark /></div>
            </div>
          </div>
        </div>
      </section>

      <section id="details" className="max-md:scroll-mt-16! max-w-7xl mx-auto px-4 md:px-8 py-12 md:py-20 grid md:grid-cols-2 gap-10 md:gap-12 lg:gap-16">
        <figure>
          <figcaption className="text-base font-semibold text-[#5F252D]">{kn ? "ಅಮ್ಮನ ಮಾತು" : "Amma's note"}</figcaption>
          <blockquote className={`mt-2 text-3xl md:text-[2.6rem] leading-snug text-balance ${serif}`}>{kn ? product.ammaNote : product.ammaNoteEn}</blockquote>
        </figure>
        <div className="flex flex-col gap-5">
          {!kn && product.description && <p className="text-base md:text-lg leading-relaxed text-[#3D352E]">{product.description}</p>}
          <dl className="border-t border-[#D9CFBF]">
            {details.map(([name, value]) => (
              <div key={name} className="py-4 border-b border-[#D9CFBF] grid sm:grid-cols-[8.5rem_minmax(0,1fr)] gap-x-6 gap-y-1 text-base">
                <dt className="font-semibold">{name}</dt>
                <dd className="text-[#3D352E] leading-relaxed">{value}</dd>
              </div>
            ))}
          </dl>
          <PictureNote products={[product]} />
        </div>
      </section>

      {meal && <WholeMeal meal={meal} product={product} />}

      <section className="max-w-7xl mx-auto px-4 md:px-8 py-12 md:py-20 flex flex-col gap-6 md:gap-8">
        <h2 className={`text-3xl md:text-5xl ${serif}`}>{kn ? "ಇವನ್ನೂ ನೋಡಿ" : "You may also like"}</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-8 md:gap-x-6">
          {related.map((p) => <ProductCard key={p.id} prod={p} onAdded={showToast} worded />)}
        </div>
      </section>
    </main>
  );
}

/** The meal this product is part of, served on a plate. */
function WholeMeal({ meal, product }: { meal: MealPlate; product: Product }) {
  const { addMealToPlate, isSoldOut, catalog, lang, openProduct } = useKhaadyam();
  const kn = lang === "kn";
  const serif = kn ? "font-kannada" : "font-serif-brand";
  const products = meal.includedProductIds.map((id) => catalog.getProduct(id)!);
  const soldOut = products.some((p) => isSoldOut(p.id));
  return (
    <section className="bg-[#EFE5D6] overflow-x-clip">
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-12 md:py-20 grid md:grid-cols-2 gap-10 max-md:gap-8 md:gap-12 lg:gap-16 items-center">
        <div className="flex flex-col gap-5 md:gap-6">
          <div>
            <h2 className={`text-3xl md:text-5xl leading-tight text-balance ${serif}`}>{kn ? `${meal.kannadaTitle} ತಟ್ಟೆಯಲ್ಲಿದೆ` : `Part of “${meal.title}”`}</h2>
            <p className="mt-2 md:mt-3 text-base md:text-lg text-[#5A5048]">{kn ? meal.kannadaDescription : meal.description}</p>
          </div>
          <ul className="border-t border-[#CFC1AC]">
            {products.map((p) => (
              <li key={p.id} className="border-b border-[#CFC1AC]">
                <Link href={`/product/${p.slug}`} aria-current={p.id === product.id ? "page" : undefined} className={`min-h-12 py-2 flex items-center justify-between gap-3 text-base hover:text-[#5F252D] ${p.id === product.id ? "font-semibold text-[#5F252D]" : ""}`}>
                  <span>{kn ? p.kannadaTitle : p.title}</span>
                  <span className="whitespace-nowrap">{p.variants[0].weight} · ₹{p.variants[0].price}</span>
                </Link>
              </li>
            ))}
          </ul>
          <button type="button" data-meal-buy disabled={soldOut} onClick={() => addMealToPlate(meal)}
            className="self-stretch sm:self-start h-14 px-8 rounded-full bg-[#5F252D] hover:bg-[#461920] disabled:bg-[#D9CFBF] disabled:text-[#5A5048] disabled:cursor-not-allowed text-[#FFF6E4] text-base font-semibold transition-smooth cursor-pointer">
            {soldOut ? (kn ? "ಕೆಲವು ಪದಾರ್ಥ ಖಾಲಿಯಾಗಿದೆ" : "Some items are sold out") : kn ? `ಇಡೀ ತಟ್ಟೆ ಬಡಿಸಿ · ₹${meal.price}` : `Add the whole meal · ₹${meal.price}`}
          </button>
        </div>
        {/* On phones the plate comes first and smaller, so the button ends the section */}
        <ServingPlate products={products} label={(p) => (kn ? p.kannadaTitle : p.title)} onOpen={openProduct} className="w-[88%] max-md:w-[72%] max-md:order-first max-w-[29rem] mx-auto" />
      </div>
    </section>
  );
}

/**
 * Phones only: once the buy buttons have scrolled away, a slim bar above the phone bar keeps "Add to plate" in reach.
 * It steps aside when the buttons are back in view, while the whole-meal button is on screen (it would cover it), and at the foot of the page.
 */
function PhoneBuyBar({ product, watch }: { product: Product; watch: React.RefObject<HTMLDivElement | null> }) {
  const { lang, addToPlate, isSoldOut } = useKhaadyam();
  const kn = lang === "kn";
  const [shown, setShown] = useState(false);
  useEffect(
    () =>
      onScroll(() => {
        const passed = (watch.current?.firstElementChild?.getBoundingClientRect().bottom ?? 1) < 80;
        const footer = document.querySelector("footer");
        const atFoot = footer ? footer.getBoundingClientRect().top < window.innerHeight : false;
        const mealButton = document.querySelector("[data-meal-buy]")?.getBoundingClientRect();
        const atMeal = mealButton ? mealButton.top < window.innerHeight && mealButton.bottom > 0 : false;
        setShown(passed && !atFoot && !atMeal);
      }),
    [watch]
  );
  if (isSoldOut(product.id)) return null;
  const variant = product.variants[0];
  const choose = product.variants.length > 1;
  return (
    <div inert={!shown} className={`md:hidden print:hidden fixed inset-x-3 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-30 rounded-full bg-[#5F252D] text-[#FFF6E4] shadow-[0_8px_24px_rgb(29_26_23/0.25)] pl-5 pr-1.5 py-1.5 flex items-center gap-3 transition-[translate,opacity] duration-300 motion-reduce:transition-none ${shown ? "" : "translate-y-6 opacity-0 pointer-events-none"}`}>
      <p className="flex-1 min-w-0 leading-tight">
        <span className={`block truncate text-base ${kn ? "font-kannada" : "font-serif-brand"}`}>{kn ? product.kannadaTitle : product.title}</span>
        <span className="block text-sm text-[#EAD3C2]">₹{variant.price} · {variant.weight}</span>
      </p>
      <button type="button"
        onClick={() => (choose ? watch.current?.firstElementChild?.scrollIntoView({ behavior: "smooth", block: "center" }) : addToPlate(product, variant, 1))}
        className="h-12 px-5 rounded-full bg-[#FFCF70] hover:bg-[#FFDD95] text-[#4A1820] text-base font-semibold whitespace-nowrap cursor-pointer">
        {choose ? (kn ? "ಪ್ಯಾಕ್ ಆರಿಸಿ" : "Choose a pack") : kn ? "ತಟ್ಟೆಗೆ ಹಾಕಿ" : "Add to plate"}
      </button>
    </div>
  );
}
