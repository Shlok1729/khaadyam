"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowDown } from "lucide-react";
import { seat } from "@/components/ServingPlate";
import { onScroll } from "@/components/ScrollEffects";
import { useKhaadyam } from "@/context/KhaadyamContext";
import { FOOD_FAMILIES } from "@/data/catalog";

const COUNT = FOOD_FAMILIES.length;
const glide = "transition-[rotate] duration-[900ms] ease-[cubic-bezier(0.6,0,0.2,1)] motion-reduce:transition-none";

/** The plate stays in view while scrolling puts the eight families on it, one at a time. */
export function ThaliSection() {
  const { lang, setShopDoor } = useKhaadyam();
  const kn = lang === "kn";
  const section = useRef<HTMLElement>(null);
  // Bowls on the plate, then one more step for the finished plate. It starts finished,
  // which is also what people who prefer less motion see.
  const [stage, setStage] = useState(COUNT + 1);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    return onScroll(() => {
      if (!section.current) return; // leaving the page
      const box = section.current.getBoundingClientRect();
      const progress = Math.min(1, Math.max(0, (80 - box.top) / (box.height - window.innerHeight)));
      setStage(box.top > window.innerHeight * 0.4 ? 0 : Math.min(COUNT + 1, 1 + Math.floor(progress * (COUNT + 1))));
    });
  }, []);

  const done = stage > COUNT;
  const open = (door: "meal" | "category") => {
    setShopDoor(door);
    document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" });
  };
  const words = "[grid-area:1/1] flex flex-col gap-3 md:gap-5 transition-[opacity,translate] duration-500 motion-reduce:transition-none";

  return (
    <section ref={section} data-tone="dark" className="relative h-[330svh] motion-reduce:h-auto bg-[#5F252D] text-[#F4EFE6]">
      <div className="sticky top-20 h-[calc(100svh-5rem)] motion-reduce:static motion-reduce:h-auto motion-reduce:py-16 overflow-hidden bg-[radial-gradient(75%_75%_at_50%_30%,#8A3A42,transparent)] lg:bg-[radial-gradient(60%_85%_at_27%_45%,#8A3A42,transparent)]">
        <div className="max-w-7xl mx-auto h-full px-4 md:px-8 flex flex-col lg:grid lg:grid-cols-2 justify-center items-center gap-8 lg:gap-16">
          {/* The bowls travel around the plate but each stays upright, so light and shadow always fall the same way.
              --face is the side the newest bowl stops at: beside the words, or above them on a phone. */}
          <div
            className="relative aspect-square w-[min(84vw,46svh)] lg:w-[min(42vw,74svh)] shrink-0 [--face:90deg] lg:[--face:0deg]"
            style={{ "--turn": `calc(var(--face) + ${90 - (360 / COUNT) * (Math.max(1, stage) - 1)}deg)` } as React.CSSProperties}
          >
            <Image src="/thali/plate.webp" alt="" width={1500} height={1500} sizes="(min-width: 1024px) 48vw, 95vw" className="absolute -inset-[6.35%] w-[112.7%] h-[112.7%] max-w-none" />
            <div className={`absolute inset-0 ${glide}`} style={{ rotate: "var(--turn)" }}>
              {FOOD_FAMILIES.map((family, index) => (
                <div key={family.id} className="absolute w-[34.8%]" style={{ ...seat(index, COUNT, 32.6), translate: "-50% -50%" }}>
                  <div className={glide} style={{ rotate: "calc(-1 * var(--turn))" }}>
                    <div className={`transition-[opacity,scale] duration-[900ms] ease-[cubic-bezier(0.2,0.7,0.2,1)] motion-reduce:transition-none ${index >= stage ? "opacity-0 scale-125" : index === stage - 1 ? "scale-[1.12]" : ""}`}>
                      <Image src={`/thali/${family.id}.webp`} alt="" width={600} height={600} sizes="(min-width: 1024px) 17vw, 30vw" className="w-full h-auto" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid w-full text-center lg:text-left">
            {FOOD_FAMILIES.map((family, index) => (
              <div key={family.id} aria-hidden={index !== stage - 1} className={`${words} ${index === stage - 1 ? "" : `opacity-0 ${index < stage - 1 ? "-translate-y-8" : "translate-y-8"}`}`}>
                <h2 className={`text-4xl sm:text-5xl lg:text-7xl ${kn ? "font-kannada leading-tight" : "font-serif-brand"}`}>{kn ? family.kannadaName : family.name}</h2>
                <p className={`text-xl lg:text-3xl text-[#FFCF70] ${kn ? "font-serif-brand" : "font-kannada"}`}>{kn ? family.name : family.kannadaName}</p>
                <p className="text-base lg:text-lg text-[#F4EFE6]/90 max-w-md mx-auto lg:mx-0">{kn ? family.kannadaDescription : family.description}</p>
              </div>
            ))}
            <div inert={!done} className={`${words} items-center lg:items-start ${done ? "" : "opacity-0 translate-y-8"}`}>
              <h2 className={`text-4xl sm:text-5xl lg:text-7xl ${kn ? "font-kannada leading-tight" : "font-serif-brand"}`}>{kn ? "ಊಟ ರೆಡಿ. ಬನ್ನಿ." : "The plate is ready."}</h2>
              <p className="text-base lg:text-lg text-[#F4EFE6]/90 max-w-md">{kn ? "ಇಡೀ ತಟ್ಟೆ ಆರಿಸಿ, ಅಥವಾ ಒಂದೊಂದಾಗಿ ತುಂಬಿಸಿ." : "Take a whole meal, or fill it one jar at a time."}</p>
              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <button type="button" onClick={() => open("meal")} className="bg-[#FFCF70] hover:bg-[#FFDD95] text-[#4A1820] px-6 py-3 rounded-full text-sm font-semibold transition-smooth cursor-pointer flex items-center gap-2">
                  {kn ? "ಇಡೀ ತಟ್ಟೆ ಬಡಿಸಿ" : "Serve me a whole meal"} <ArrowDown className="w-4 h-4" />
                </button>
                <button type="button" onClick={() => open("category")} className="border border-[#FFCF70] text-[#FFCF70] hover:bg-[#FFCF70]/15 px-6 py-3 rounded-full text-sm font-semibold transition-smooth cursor-pointer">
                  {kn ? "೮ ವಿಭಾಗಗಳನ್ನು ನೋಡಿ" : "See the 8 families"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
