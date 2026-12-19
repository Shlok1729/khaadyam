"use client";

import { ArrowRight, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import React, { useEffect, useLayoutEffect, useRef } from "react";
import { BuyControls } from "@/components/BuyControls";
import { PictureNote, ProductPhoto } from "@/components/ProductPhoto";
import { useKhaadyam } from "@/context/KhaadyamContext";
import { Product } from "@/data/catalog";
import { productImage } from "@/lib/product-image";

/** The quick view. The bowl that was tapped flies into it; see flyBowl. */
export function ProductModal() {
  const { activeProductModal: product, closeProduct } = useKhaadyam();
  const pathname = usePathname();
  const latest = useRef(closeProduct);
  useEffect(() => {
    latest.current = closeProduct;
  });
  // Stays open until the full page has arrived, so the old page does not flash in between.
  useEffect(() => latest.current({ still: true }), [pathname]);
  return product && <QuickView key={product.id} product={product} />;
}

function QuickView({ product }: { product: Product }) {
  const { closeProduct, lang } = useKhaadyam();
  const dialog = useRef<HTMLDialogElement>(null);
  const kn = lang === "kn";
  const serif = kn ? "font-kannada" : "font-serif-brand";

  // Before the browser paints, so the flight can see where the bowl lands
  useLayoutEffect(() => {
    const element = dialog.current!;
    element.showModal();
    return () => element.close();
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-labelledby="quick-view-title"
      onCancel={(event) => {
        event.preventDefault();
        closeProduct();
      }}
      onClose={(event) => {
        if (!event.currentTarget.open) closeProduct({ still: true });
      }}
      onClick={(event) => event.target === event.currentTarget && closeProduct()}
      className="quick-view m-auto max-md:mb-0 w-full max-w-5xl max-md:max-w-none md:w-[calc(100%-3rem)] max-h-[94dvh] md:max-h-[88dvh] rounded-3xl max-md:rounded-b-none overflow-hidden bg-[#FAF9F5] text-[#1D1A17]"
    >
      <div className="grid md:grid-cols-[minmax(0,10fr)_minmax(0,11fr)] max-md:grid-rows-[auto_minmax(0,1fr)] max-h-[94dvh] md:max-h-[88dvh]">
        <div className="wall overflow-hidden h-[min(17rem,28dvh)] md:h-auto md:min-h-[34rem]" style={{ "--wall": "#7C2F37", "--grain": 0.26, "--shade": 0.2 } as React.CSSProperties}>
          {/* Square like the card it flies from, unless it is a photo that fills the wall */}
          <div className={`quick-view-bowl absolute z-10 ${productImage(product) ? "inset-0" : "top-1/2 left-1/2 -translate-1/2 aspect-square h-full md:h-auto md:w-full"}`}><ProductPhoto product={product} sizes="(min-width: 768px) 560px, 80vw" /></div>
        </div>

        <div className="flex flex-col min-h-0">
          <div className="flex-1 min-h-0 overflow-y-auto px-5 md:px-10 pt-5 md:pt-16 flex flex-col gap-4 md:gap-5">
            <div>
              <h2 id="quick-view-title" className={`text-4xl md:text-5xl leading-tight ${serif}`}>{kn ? product.kannadaTitle : product.title}</h2>
              {!kn && product.tagline && <p className="mt-1 md:mt-2 text-base md:text-lg text-[#5A5048]">{product.tagline}</p>}
            </div>
            <p className="border-l-3 border-[#5F252D] pl-4 text-base md:text-lg leading-relaxed">
              <span className="block text-sm font-semibold text-[#5F252D]">{kn ? "ಅಮ್ಮನ ಮಾತು" : "Amma's note"}</span>
              {kn ? product.ammaNote : product.ammaNoteEn}
            </p>
            {!kn && product.goesWith.length > 0 && <p className="text-base text-[#5A5048]">Goes with {product.goesWith.join(", ").toLowerCase()}</p>}
            <Link href={`/product/${product.slug}`} className="group self-start min-h-11 inline-flex items-center gap-2 text-base font-medium text-[#5F252D] underline underline-offset-4 decoration-[#5F252D]/35 hover:decoration-[#5F252D]">
              {kn ? "ಪೂರ್ಣ ವಿವರ ನೋಡಿ" : "See full details"}
              <ArrowRight aria-hidden className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <PictureNote products={[product]} className="pb-4" />
          </div>
          <div className="shrink-0 px-5 md:px-10 pt-4 pb-3 md:pb-6 border-t border-[#E2D9CA]">
            <BuyControls product={product} onAdded={() => closeProduct({ still: true })} />
          </div>
        </div>
      </div>
      <button type="button" onClick={() => closeProduct()} aria-label={kn ? "ಮುಚ್ಚಿ" : "Close"}
        className="absolute z-20 top-3 right-3 md:top-4 md:right-4 w-11 h-11 rounded-full bg-[#EFE5D6] text-[#5F252D] hover:bg-[#5F252D] hover:text-[#FFF6E4] transition-smooth flex items-center justify-center cursor-pointer">
        <X className="w-5 h-5" />
      </button>
    </dialog>
  );
}
