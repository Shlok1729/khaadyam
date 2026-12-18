"use client";

import React, { useEffect, useRef } from "react";
import { ArrowDown } from "lucide-react";
import { BrokenEdge, Doorway, Frieze, Sun, WallScene } from "@/components/WallArt";
import { useKhaadyam } from "@/context/KhaadyamContext";

const CARDS = [
  {
    scene: "meal",
    title: "Served like home", titleKn: "ಮನೆಯಂತೆಯೇ ಬಡಿಸುವ ರುಚಿ",
    text: "Hot steamed rice, melting ghee, and freshly toasted Niger Seed Chatnipudi served by Amma.",
    textKn: "ಬಿಸಿ ಅನ್ನ, ಕರಗುವ ತುಪ್ಪ ಮತ್ತು ಸುವಾಸನೆಯ ಗುರೆಳ್ಳು ಚಟ್ನಿ ಪುಡಿ.",
  },
  {
    scene: "sun",
    title: "Davangere soil", titleKn: "ದಾವಣಗೆರೆಯ ಮಣ್ಣಿನ ಸುವಾಸನೆ",
    text: "Zero industrial mills. Spices roasted on iron kadhais and ground on stone chakki for aroma.",
    textKn: "ಕಬ್ಬಿಣದ ಬಾಣಲೆಯಲ್ಲಿ ಹದವಾಗಿ ಹುರಿದು, ಬೀಸುವ ಕಲ್ಲಿನಲ್ಲಿ ಅರೆದ ಅಸಲಿ ಪುಡಿಗಳು.",
  },
  {
    scene: "jars",
    title: "Never an empty jar", titleKn: "ಖಾಲಿಯಾಗದ ಭರಣಿ",
    text: "Choose 6, 9 or 12 months. Freshly ground pantry staples delivered straight to your kitchen every month.",
    textKn: "೬, ೯ ಅಥವಾ ೧೨ ತಿಂಗಳು ಆರಿಸಿ. ನಿಮ್ಮ ಅಡುಗೆಮನೆಗೆ ಪ್ರತಿ ತಿಂಗಳು ನೇರವಾಗಿ ತಲುಪುತ್ತದೆ.",
  },
] as const;

export function HeroSection() {
  const { lang, setShopDoor } = useKhaadyam();
  const kn = lang === "kn";
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const film = video.current;
    if (!film) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Phones hide the film, so they skip its download too; it comes back if the window grows
    const phone = window.matchMedia("(max-width: 767.98px)");
    const fit = () => {
      if (phone.matches) {
        film.pause();
        film.removeAttribute("src");
        film.load();
      } else if (!film.getAttribute("src")) {
        film.src = "/hero.mp4";
        if (!still) film.play().catch(() => {});
      }
    };
    if (phone.matches) fit();
    else if (still) film.pause();
    phone.addEventListener("change", fit);
    return () => phone.removeEventListener("change", fit);
  }, []);

  const open = (door: "meal" | "category") => {
    setShopDoor(door);
    document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <>
      <section className="wall wall-night relative overflow-hidden text-[#FFF6E4] lg:min-h-[calc(100svh-7.25rem)] flex flex-col" style={{ "--wall": "#7C2F37", "--grain": 0.26, "--shade": 0.15 } as React.CSSProperties}>
        <Sun className="wall-turn absolute w-[34rem] lg:w-[46rem] -left-56 -top-64 lg:-left-72 lg:-top-80 opacity-[0.06]" />

        <div className="relative flex-1 w-full max-w-7xl mx-auto px-4 md:px-8 pt-10 lg:pt-6 grid lg:grid-cols-[1.05fr_1fr] gap-10 max-md:gap-4 lg:gap-12 items-center">
          <div className="relative z-10 flex flex-col gap-5 max-md:gap-4">
            <p className={`text-lg md:text-xl font-medium text-[#FFCF70] ${kn ? "font-serif-brand" : "font-kannada"}`}>
              {kn ? "Come in. Sit down. Eat." : "ಬನ್ನಿ. ಕೂತ್ಕೊಳ್ಳಿ. ಊಟ ಮಾಡಿ."}
            </p>
            <h1 className={`text-balance [-webkit-text-stroke:0.018em_currentColor] [text-shadow:0_2px_18px_rgb(30_6_0/0.55)] ${kn ? "font-kannada leading-[1.25] text-[clamp(2.1rem,min(4.4vw,6.2svh),4.2rem)] max-md:text-[1.8rem]" : "font-serif-brand leading-[1.04] tracking-tight text-[clamp(2.7rem,min(5.6vw,8.2svh),5.6rem)] max-md:text-[2.4rem]"}`}>
              <span className="block hero-line">{kn ? "ಪ್ರತಿಯೊಂದು ಮನೆಯಲ್ಲೂ ಒಬ್ಬ ಅಮ್ಮ ಇರುತ್ತಾಳೆ." : "Every home has an Amma."}</span>
              <span className="block hero-line [animation-delay:150ms] text-[#FFCF70] mt-2">{kn ? "ಖಾದ್ಯಂ ಆಕೆಯು ಉಳಿಸಿಕೊಂಡ ರುಚಿ." : "Khaadyam is the taste she kept."}</span>
            </h1>
            <p className={`text-base md:text-lg leading-relaxed max-w-xl font-medium text-[#FFF6E4] ${kn ? "font-kannada" : ""}`}>
              {kn
                ? "ದಾವಣಗೆರೆಯ ಅಡುಗೆಮನೆಯಲ್ಲಿ ತಲೆಮಾರುಗಳಿಂದ ಉಳಿದುಬಂದ ಅಸಲಿ ರುಚಿ. ಕೈಯಲ್ಲೇ ಕುಟ್ಟಿದ ಚಟ್ನಿ ಪುಡಿಗಳು, ಮಣ್ಣಿನ ಭರಣಿಯಲ್ಲಿ ಮಾಗಿಸಿದ ಉಪ್ಪಿನಕಾಯಿ ಮತ್ತು ಹಬ್ಬದ ಊಟದ ಸವಿ ನಿಮ್ಮ ಮನೆಗೆ."
                : "Recipes passed from hand to hand in Davangere. Freshly ground powders, bharani-matured pickles, and whole curated plates sent fresh to your doorstep every month."}
            </p>
            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              <button type="button" onClick={() => open("meal")} className="group bg-[#FFCF70] hover:bg-[#FFDD95] text-[#4A1820] px-7 py-4 rounded-full text-base font-semibold transition-smooth cursor-pointer flex items-center justify-center gap-2">
                {kn ? "ಇಡೀ ತಟ್ಟೆ ಬಡಿಸಿ" : "Serve me a whole meal"}
                <ArrowDown className="w-4 h-4 transition-transform group-hover:translate-y-1" />
              </button>
              <button type="button" onClick={() => open("category")} className="border-2 border-[#FFF6E4] hover:bg-[#F8EBD2]/15 px-7 py-4 rounded-full text-base font-semibold transition-smooth cursor-pointer">
                {kn ? "೮ ಆಹಾರ ವಿಭಾಗಗಳನ್ನು ನೋಡಿ" : "See the 8 food families"}
              </button>
            </div>
          </div>

          {/* Do not move or fade this wrapper: that would cut the film off from the wall it blends into. Phones leave the film out. */}
          <div className="max-md:hidden w-full max-w-[22rem] sm:max-w-md lg:max-w-[min(38rem,61svh)] mx-auto">
            <Doorway className="w-full">
              {/* The film is dark ink on white. Inverted and screened, it becomes white paint on the wall. */}
              <video
                ref={video}
                src="/hero.mp4"
                poster="/hero-poster.jpg"
                autoPlay
                loop
                muted
                playsInline
                aria-label={kn ? "ಮಗುವಿಗೆ ಊಟ ಮಾಡಿಸುತ್ತಿರುವ ಅಮ್ಮ" : "Amma feeding her child, in the style of a village wall painting"}
                className="absolute left-[8.5%] w-[83%] bottom-[4%] mix-blend-screen pointer-events-none select-none [filter:grayscale(1)_invert(1)_brightness(1.25)_contrast(1.9)_sepia(.35)]"
              />
            </Doorway>
          </div>
        </div>

        <Frieze className="relative mt-8 lg:mt-3 pb-7" />
        <BrokenEdge />
      </section>

      <section className="w-full px-4 md:px-8 py-16 max-md:py-12 md:py-24">
        {/* On phones each card is a row: the painting beside its words */}
        <div className="max-w-7xl mx-auto grid md:grid-cols-3 gap-10 max-md:gap-5 md:gap-8">
          {CARDS.map((card) => (
            <article key={card.scene} data-reveal className="flex flex-col gap-4 max-md:flex-row max-md:items-center" style={{ "--grain": 0.26, "--shade": 0.15 } as React.CSSProperties}>
              <WallScene scene={card.scene} wall="#7C2F37" className="max-md:h-28 max-md:w-[36%] max-md:shrink-0" />
              <div className="max-md:flex-1 max-md:min-w-0">
                <h3 className={`text-2xl max-md:text-xl max-md:leading-snug text-[#1D1A17] ${kn ? "font-kannada" : "font-serif-brand"}`}>{kn ? card.titleKn : card.title}</h3>
                <p className="text-sm max-md:text-base md:text-base text-[#5A5048] mt-1.5 max-md:mt-1 leading-relaxed max-md:leading-normal">{kn ? card.textKn : card.text}</p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
