"use client";

import Image from "next/image";
import { Fragment, useEffect, useRef } from "react";
import { onScroll } from "@/components/ScrollEffects";
import { bowlPicture } from "@/components/ServingPlate";
import { useKhaadyam } from "@/context/KhaadyamContext";
import { Product } from "@/data/catalog";

/** A long banana leaf. Product names and bowls slide along it, in opposite directions, as the page scrolls. */
export function NameRibbon() {
  const { catalog } = useKhaadyam();
  const band = useRef<HTMLDivElement>(null);
  // Every fifth product, so neighbours come from different families and look different.
  const all = catalog.products;
  const products = [0, 1, 2, 3, 4].flatMap((start) => all.filter((_, i) => i % 5 === start));

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    return onScroll(() => {
      if (!band.current) return; // leaving the page
      const box = band.current.getBoundingClientRect();
      const progress = 1 - box.bottom / (window.innerHeight + box.height);
      if (progress < -0.2 || progress > 1.2) return;
      const travel = window.innerWidth * 0.55 + 240;
      band.current.style.setProperty("--slide", `${(progress * travel).toFixed(1)}px`);
      band.current.style.setProperty("--travel", `${travel.toFixed(1)}px`);
    });
  }, []);

  const row = "absolute left-0 flex items-center gap-5 md:gap-10 w-max whitespace-nowrap will-change-transform -translate-y-1/2 [text-shadow:0_2px_10px_rgb(8_24_4/0.75)]";
  return (
    <div ref={band} aria-hidden className="relative overflow-hidden bg-[linear-gradient(#FAF9F5_50%,#EFE5D6_50%)] h-[17rem] md:h-[29rem] select-none">
      <div className="absolute inset-x-0 top-2 bottom-6 md:top-3 md:bottom-9 bg-[url(/thali/leaf.webp)] bg-repeat-x bg-[length:auto_100%] drop-shadow-[0_8px_9px_rgba(30,40,10,0.35)]" />
      <div className={`${row} top-[26.5%] font-serif-brand text-[2.6rem] md:text-7xl text-[#FFF6E4]`} style={{ transform: "translateX(calc(var(--slide, 0px) * -1))" }}>
        {products.slice(0, 11).map((p) => (
          <Fragment key={p.id}>
            <Bowl product={p} />
            <span>{p.title}</span>
          </Fragment>
        ))}
      </div>
      <div className={`${row} top-[69%] font-kannada text-3xl md:text-[3.4rem] text-[#FFCF70]`} style={{ transform: "translateX(calc(var(--slide, 0px) - var(--travel, 0px)))" }}>
        {products.slice(11, 24).map((p) => (
          <Fragment key={p.id}>
            <span>{p.kannadaTitle}</span>
            <Bowl product={p} />
          </Fragment>
        ))}
      </div>
    </div>
  );
}

/** The negative margin hides the empty space around the bowl, so it sits close to the words. */
const Bowl = ({ product }: { product: Product }) => (
  <Image src={bowlPicture(product)} alt="" width={600} height={600} sizes="(min-width: 768px) 220px, 130px" className="w-32 h-32 -m-4 md:w-56 md:h-56 md:-m-7 max-w-none" />
);
