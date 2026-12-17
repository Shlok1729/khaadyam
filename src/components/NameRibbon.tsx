"use client";

import { useEffect, useRef } from "react";
import { onScroll } from "@/components/ScrollEffects";
import { useKhaadyam } from "@/context/KhaadyamContext";

/** Product names in both scripts, sliding in opposite directions as the page scrolls. */
export function NameRibbon() {
  const { catalog } = useKhaadyam();
  const band = useRef<HTMLDivElement>(null);
  // Every fifth product, so neighbours come from different families and differ in colour.
  const all = catalog.products;
  const products = [0, 1, 2, 3, 4].flatMap((start) => all.filter((_, i) => i % 5 === start)).slice(0, 14);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    return onScroll(() => {
      const box = band.current!.getBoundingClientRect();
      const progress = 1 - (box.bottom / (window.innerHeight + box.height));
      if (progress < -0.2 || progress > 1.2) return;
      const travel = window.innerWidth * 0.55 + 240;
      band.current!.style.setProperty("--slide", `${(progress * travel).toFixed(1)}px`);
      band.current!.style.setProperty("--travel", `${travel.toFixed(1)}px`);
    });
  }, []);

  const row = "flex gap-8 md:gap-14 w-max whitespace-nowrap will-change-transform";
  return (
    <div ref={band} aria-hidden className="overflow-hidden py-10 md:py-16 bg-[#E9DFCE] border-y border-[#D9CFBF] select-none flex flex-col gap-3 md:gap-5">
      <div className={`${row} font-serif-brand text-5xl md:text-8xl leading-tight`} style={{ transform: "translateX(calc(var(--slide, 0px) * -1))" }}>
        {products.map((p) => <span key={p.id} style={{ color: p.accentColor }}>{p.title}</span>)}
      </div>
      <div className={`${row} font-kannada text-3xl md:text-6xl leading-normal`} style={{ transform: "translateX(calc(var(--slide, 0px) - var(--travel, 0px)))" }}>
        {[...products].reverse().map((p) => <span key={p.id} style={{ color: p.accentColor }}>{p.kannadaTitle}</span>)}
      </div>
    </div>
  );
}
