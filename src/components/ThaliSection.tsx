"use client";

import React, { useEffect, useRef, useState } from "react";
import { ArrowDown } from "lucide-react";
import { FAMILY_BOWLS, FoodBowl, Plate, Rice, seat } from "@/components/FoodBowl";
import { onScroll } from "@/components/ScrollEffects";
import { useKhaadyam } from "@/context/KhaadyamContext";

const COUNT = FAMILY_BOWLS.length;

/** The plate stays in view while scrolling puts the eight families on it, one at a time. */
export function ThaliSection() {
  const { lang, setShopDoor } = useKhaadyam();
  const kn = lang === "kn";
  const section = useRef<HTMLElement>(null);
  const plate = useRef<HTMLDivElement>(null);
  // Bowls on the plate, then one more step for the finished plate. It starts finished,
  // which is also what people who prefer less motion see.
  const [stage, setStage] = useState(COUNT + 1);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    return onScroll(() => {
      const box = section.current!.getBoundingClientRect();
      const progress = Math.min(1, Math.max(0, (80 - box.top) / (box.height - window.innerHeight)));
      setStage(box.top > window.innerHeight * 0.4 ? 0 : Math.min(COUNT + 1, 1 + Math.floor(progress * (COUNT + 1))));
      plate.current!.style.rotate = `${(progress * 45 - 22).toFixed(2)}deg`;
    });
  }, []);

  const done = stage > COUNT;
  const open = (door: "meal" | "category") => {
    setShopDoor(door);
    document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" });
  };
  const words = "[grid-area:1/1] flex flex-col gap-3 md:gap-5 transition-[opacity,translate] duration-500 motion-reduce:transition-none";

  return (
    <section ref={section} className="relative h-[330svh] motion-reduce:h-auto bg-[#4A1A21] text-[#F4EFE6]">
      <div className="sticky top-20 h-[calc(100svh-5rem)] motion-reduce:static motion-reduce:h-auto motion-reduce:py-16 overflow-hidden">
        <div className="max-w-7xl mx-auto h-full px-4 md:px-8 flex flex-col lg:grid lg:grid-cols-2 justify-center items-center gap-8 lg:gap-16">
          <div ref={plate} className="w-[min(82vw,46svh)] lg:w-[min(40vw,72svh)] shrink-0">
            <Plate>
              <Rice className="absolute inset-[32%] drop-shadow-lg" />
              {FAMILY_BOWLS.map(({ family, art }, index) => (
                <div key={family.id} className="absolute w-[24%]" style={{ ...seat(index, COUNT, 33.5), translate: "-50% -50%" }}>
                  <div className={`transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.2,1.3,0.4,1)] motion-reduce:transition-none ${index < stage ? "" : "opacity-0 -translate-y-24 scale-[1.9]"}`}>
                    <FoodBowl art={art} className="w-full drop-shadow-lg" />
                  </div>
                </div>
              ))}
            </Plate>
          </div>

          <div className="grid w-full text-center lg:text-left">
            {FAMILY_BOWLS.map(({ family }, index) => (
              <div key={family.id} aria-hidden={index !== stage - 1} className={`${words} ${index === stage - 1 ? "" : `opacity-0 ${index < stage - 1 ? "-translate-y-8" : "translate-y-8"}`}`}>
                <h2 className={`text-4xl sm:text-5xl lg:text-7xl ${kn ? "font-kannada leading-tight" : "font-serif-brand"}`}>{kn ? family.kannadaName : family.name}</h2>
                <p className={`text-xl lg:text-3xl text-[#E3C588] ${kn ? "font-serif-brand" : "font-kannada"}`}>{kn ? family.name : family.kannadaName}</p>
                <p className="text-base lg:text-lg text-[#F4EFE6]/80 max-w-md mx-auto lg:mx-0">{kn ? family.kannadaDescription : family.description}</p>
              </div>
            ))}
            <div inert={!done} className={`${words} items-center lg:items-start ${done ? "" : "opacity-0 translate-y-8"}`}>
              <h2 className={`text-4xl sm:text-5xl lg:text-7xl ${kn ? "font-kannada leading-tight" : "font-serif-brand"}`}>{kn ? "ಊಟ ರೆಡಿ. ಬನ್ನಿ." : "The plate is ready."}</h2>
              <p className="text-base lg:text-lg text-[#F4EFE6]/80 max-w-md">{kn ? "ಇಡೀ ತಟ್ಟೆ ಆರಿಸಿ, ಅಥವಾ ಒಂದೊಂದಾಗಿ ತುಂಬಿಸಿ." : "Take a whole meal, or fill it one jar at a time."}</p>
              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <button type="button" onClick={() => open("meal")} className="bg-[#E3C588] hover:bg-[#F3DDA4] text-[#3A1217] px-6 py-3 rounded-full text-sm font-semibold transition-smooth cursor-pointer flex items-center gap-2">
                  {kn ? "ಇಡೀ ತಟ್ಟೆ ಬಡಿಸಿ" : "Serve me a whole meal"} <ArrowDown className="w-4 h-4" />
                </button>
                <button type="button" onClick={() => open("category")} className="border border-[#E3C588] text-[#E3C588] hover:bg-[#E3C588]/15 px-6 py-3 rounded-full text-sm font-semibold transition-smooth cursor-pointer">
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
