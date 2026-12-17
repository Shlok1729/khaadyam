"use client";

import Link from "next/link";
import React, { useState } from "react";
import { ProductCard } from "@/components/ProductCard";
import { PictureNote, ProductPhoto } from "@/components/ProductPhoto";
import { useToast } from "@/components/Toast";
import { useKhaadyam } from "@/context/KhaadyamContext";
import { FOOD_FAMILIES, Product } from "@/data/catalog";

export function ProductDetail({ initial }: { initial: Product }) {
  const { lang, addToPlate, addToCustomList, isSoldOut, catalog } = useKhaadyam();
  const id = initial.id;
  const product = catalog.getProduct(id) ?? initial;
  const family = FOOD_FAMILIES.find((f) => f.id === product.familyId);
  const [variantId, setVariantId] = useState(product.variants[0].id);
  const [toast, showToast] = useToast();
  const variant = product.variants.find((v) => v.id === variantId)!;
  const soldOut = isSoldOut(id);
  const kn = lang === "kn";
  const title = kn ? product.kannadaTitle : product.title;
  const related = catalog.products.filter((p) => p.familyId === product.familyId && p.id !== id).slice(0, 3);

  return (
    <main className="w-full max-w-7xl mx-auto px-4 md:px-8 py-10 md:py-16">
      {toast}
      <nav className="text-xs text-[#6B6157] mb-6 flex gap-2">
        <Link href="/pantry" className="hover:text-[#5F252D] underline underline-offset-4">{kn ? "ಅಡುಗೆಮನೆ" : "Pantry"}</Link>
        {family && <span>/ {kn ? family.kannadaName : family.name}</span>}
      </nav>
      <div className="grid md:grid-cols-2 gap-8 md:gap-14">
        <div className="flex flex-col gap-3">
        <div className="relative aspect-square rounded-3xl overflow-hidden bg-gradient-to-br from-[#F5EDE3] to-[#E5D7C6] border border-[#D9CFBF]">
          <ProductPhoto product={product} sizes="(min-width: 768px) 50vw, 100vw" />
        </div>
        <PictureNote products={[product]} />
        </div>
        <div className="flex flex-col gap-5">
          <h1 className="font-serif-brand text-4xl md:text-5xl text-[#1D1A17]">{title}</h1>
          {!kn && <p className="text-[#5A5048]">{product.tagline}</p>}
          <p className="font-serif-brand text-3xl text-[#5F252D]">
            ₹{variant.price} <span className="text-base text-[#6B6157]">/ {variant.weight}</span>
          </p>
          {product.variants.length > 1 && (
            <div className="flex gap-2">
              {product.variants.map((v) => (
                <button key={v.id} type="button" aria-pressed={v.id === variantId} onClick={() => setVariantId(v.id)}
                  className={`px-4 py-2 rounded-xl text-sm border cursor-pointer ${v.id === variantId ? "bg-[#5F252D] text-white" : "border-[#D9CFBF]"}`}>
                  {v.weight}
                </button>
              ))}
            </div>
          )}
          <blockquote className="bg-[#FBF8F2] border border-[#E2D9CA] rounded-2xl p-5">
            <p className="text-sm font-semibold text-[#5F252D] mb-1">{kn ? "ಅಮ್ಮನ ಮಾತು" : "Amma's note"}</p>
            <p className="leading-relaxed">{kn ? product.ammaNote : product.ammaNoteEn}</p>
          </blockquote>
          {!kn && product.description && <p className="text-sm text-[#5A5048] leading-relaxed">{product.description}</p>}
          {!kn && product.goesWith.length > 0 && <p className="text-sm text-[#5A5048]"><strong>Goes with:</strong> {product.goesWith.join(", ")}</p>}
          <p className="text-sm text-[#5A5048]">
            <strong>{kn ? "ಸಾಮಗ್ರಿಗಳು: " : "Ingredients: "}</strong>
            {product.ingredients ?? (
              <>
                {kn ? "ಪ್ಯಾಕ್ ಮೇಲಿನ ಲೇಬಲ್ ನೋಡಿ. ಅಲರ್ಜಿ ಇದ್ದರೆ " : "Printed on the pack. If you have an allergy, "}
                <Link href="/policies/contact" className="underline">{kn ? "ಮೊದಲು ಕೇಳಿ" : "ask us before ordering"}</Link>.
              </>
            )}
          </p>
          {product.nutrition && <p className="text-sm text-[#5A5048]"><strong>{kn ? "ಪೌಷ್ಟಿಕಾಂಶ: " : "Nutrition: "}</strong>{product.nutrition}</p>}
          {product.shelfLife && <p className="text-sm text-[#5A5048]"><strong>{kn ? "ಬಾಳಿಕೆ: " : "Shelf life: "}</strong>{product.shelfLife}</p>}
          <div className="flex flex-col sm:flex-row gap-3">
            <button type="button" disabled={soldOut} onClick={() => { addToPlate(product, variant); }}
              className="flex-1 bg-[#5F252D] hover:bg-[#461920] disabled:bg-[#A89C8E] text-[#F4EFE6] py-3.5 rounded-full text-sm font-semibold cursor-pointer disabled:cursor-not-allowed">
              {soldOut ? (kn ? "ಖಾಲಿಯಾಗಿದೆ" : "Sold out") : kn ? "ತಟ್ಟೆಗೆ ಹಾಕಿ" : "Add to plate"}
            </button>
            <button type="button" disabled={soldOut}
              onClick={() => { addToCustomList(product, variant); showToast(kn ? "ತಿಂಗಳ ಪಟ್ಟಿಗೆ ಸೇರಿಸಲಾಗಿದೆ!" : `Added ${title} to your monthly list`); }}
              className="flex-1 border border-[#5F252D] text-[#5F252D] hover:bg-[#E9DFCE] disabled:opacity-40 py-3.5 rounded-full text-sm font-semibold cursor-pointer disabled:cursor-not-allowed">
              {kn ? "ತಿಂಗಳ ಪಟ್ಟಿಗೆ ಸೇರಿಸಿ" : "Add to monthly list"}
            </button>
          </div>
        </div>
      </div>
      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="font-serif-brand text-2xl mb-6">{kn ? "ಇದೇ ವಿಭಾಗದಿಂದ" : "You may also like"}</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-x-4 gap-y-9 md:gap-x-6">
            {related.map((p) => <ProductCard key={p.id} prod={p} onAdded={showToast} />)}
          </div>
        </section>
      )}
    </main>
  );
}
