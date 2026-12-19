"use client";

import Image from "next/image";
import Link from "next/link";
import React from "react";
import { ScrollEffects } from "@/components/ScrollEffects";
import { StoryWheel } from "@/components/StoryWheel";
import { useKhaadyam } from "@/context/KhaadyamContext";

const TOOLS = [
  {
    id: "ural", name: "The stone mortar", nameKn: "ಒರಳು ಕಲ್ಲು",
    text: "We call it the oralu. Pounding by hand keeps the crunch of roasted lentils, curry leaves and dry coconut.",
    textKn: "ಕೈಯಿಂದ ಕುಟ್ಟಿದರೆ ಹುರಿದ ಬೇಳೆ, ಕರಿಬೇವು ಮತ್ತು ಕೊಬ್ಬರಿಯ ತರಿ ಉಳಿಯುತ್ತದೆ. ಅಗಿಯುವಾಗ ರುಚಿ ಸಿಗುತ್ತದೆ.",
  },
  {
    id: "kadhai", name: "The iron kadhai", nameKn: "ಕಬ್ಬಿಣದ ಬಾಣಲೆ",
    text: "Decades of use have seasoned it. Heavy iron heats slowly and evenly, so the spices toast right through.",
    textKn: "ದಶಕಗಳಿಂದ ಪಳಗಿದ ಭಾರವಾದ ಬಾಣಲೆ. ಸಣ್ಣ ಉರಿಯಲ್ಲಿ ಮಸಾಲೆಗಳು ಒಳಗಿನವರೆಗೂ ಹದವಾಗಿ ಹುರಿಯುತ್ತವೆ.",
  },
  {
    id: "bharani", name: "The glazed bharani", nameKn: "ಪಿಂಗಾಣಿ ಭರಣಿ",
    text: "Pickles mature in these ceramic jars, in oil and sea salt, with the lid tied down.",
    textKn: "ಉಪ್ಪಿನಕಾಯಿಗಳು ಎಣ್ಣೆ ಮತ್ತು ಕಲ್ಲುಪ್ಪಿನಲ್ಲಿ, ಮುಚ್ಚಳ ಕಟ್ಟಿದ ಈ ಭರಣಿಗಳಲ್ಲಿ ಮಾಗುತ್ತವೆ.",
  },
];

export function OurStory() {
  const { lang } = useKhaadyam();
  const kn = lang === "kn";
  const serif = kn ? "font-kannada" : "font-serif-brand";

  return (
    <main className="bg-[#FAF9F5]">
      <ScrollEffects />

      <section className="max-w-7xl mx-auto px-4 md:px-8 pt-10 md:pt-14 pb-14 md:pb-20 grid md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] gap-10 md:gap-14 items-center">
        <div>
          <h1 className={`text-5xl lg:text-7xl leading-[1.08] text-balance ${serif}`}>
            {kn ? <>ದಾವಣಗೆರೆಯ ಒಂದು ಅಡುಗೆಮನೆ. <span className="text-[#5F252D]">1954 ರಿಂದ.</span></> : <>One kitchen in Davangere. <span className="text-[#5F252D]">Since 1954.</span></>}
          </h1>
          <p className="mt-5 md:mt-7 max-w-xl text-lg md:text-xl leading-relaxed text-[#3D352E]">
            {kn
              ? "ಅಮ್ಮನಿಗೆ ಪರಂಪರೆಯಿಂದ ಬಂದ ಪಾಕವಿಧಾನಗಳು. ಮೂರು ತಲೆಮಾರುಗಳ ನಂತರವೂ ಅದೇ ಹದ, ಅದೇ ಕೈರುಚಿ."
              : "Amma cooks from recipes she inherited. Three generations on, they are still made the way they were made then: by hand, and slowly."}
          </p>
        </div>
        {/* On phones the words alone open the page, and the wheel follows */}
        <div className="relative aspect-[4/5] w-full max-w-[19rem] md:max-w-md mx-auto rounded-t-full overflow-hidden max-md:hidden">
          <Image src="/bharani.jpg" alt={kn ? "ಬಟ್ಟೆ ಕಟ್ಟಿದ ಪಿಂಗಾಣಿ ಭರಣಿ" : "A ceramic bharani with a cloth tied under its lid"} fill priority sizes="(min-width: 768px) 450px, 80vw" className="object-cover" />
        </div>
      </section>

      <StoryWheel />

      <section className="bg-[#EFE5D6] px-4 md:px-8 py-16 md:py-24">
        <div className="max-w-7xl mx-auto">
          <h2 className={`text-4xl md:text-6xl max-w-3xl text-balance max-md:text-center ${serif}`}>{kn ? "ಅಮ್ಮ ಬಿಟ್ಟುಕೊಡದ ಮೂರು ಪರಿಕರಗಳು" : "Three things Amma will not replace"}</h2>
          <ul className="mt-6 md:mt-8 grid md:grid-cols-3 gap-10 max-md:gap-7 md:gap-8">
            {TOOLS.map((tool) => (
              <li key={tool.id} data-reveal className="max-md:text-center">
                <div className="relative aspect-square max-md:max-w-sm max-md:w-[64%] mx-auto -mb-2"><Image src={`/story/${tool.id}.webp`} alt="" fill sizes="(min-width: 768px) 400px, 90vw" /></div>
                <h3 className={`text-2xl md:text-3xl ${serif}`}>{kn ? tool.nameKn : tool.name}</h3>
                <p className="mt-2 text-base md:text-lg leading-relaxed text-[#3D352E]">{kn ? tool.textKn : tool.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-4 md:px-8 py-20 md:py-32 text-center">
        <figure data-reveal>
          <blockquote className={`text-4xl md:text-6xl lg:text-7xl leading-[1.15] text-balance text-[#5F252D] ${serif}`}>
            {kn ? "“ಮನೆಯ ರುಚಿಯಂತೆ ಅನ್ನಿಸದಿದ್ದರೆ, ಆ ಅಡುಗೆ ಅಡುಗೆಮನೆಯಿಂದ ಹೊರಹೋಗಬಾರದು.”" : "“If the food doesn’t taste like home, it shouldn’t leave the kitchen.”"}
          </blockquote>
          <figcaption className="mt-5 md:mt-7 text-lg md:text-xl">{kn ? "ಅಮ್ಮ, ದಾವಣಗೆರೆ" : "Amma, Davangere"}</figcaption>
        </figure>
        <div className="mt-10 md:mt-12 flex flex-col sm:flex-row justify-center gap-3">
          <Link href="/pantry" className="h-14 px-8 rounded-full bg-[#5F252D] hover:bg-[#461920] text-[#FFF6E4] text-base font-semibold transition-smooth flex items-center justify-center">{kn ? "ಅಡುಗೆಮನೆ ನೋಡಿ" : "See what we make"}</Link>
          <Link href="/memory-wall" className="h-14 px-8 rounded-full border border-[#5F252D] hover:bg-[#EFE5D6] text-[#5F252D] text-base font-semibold transition-smooth flex items-center justify-center">{kn ? "ನೆನಪಿನ ಗೋಡೆ ಓದಿ" : "Read the memory wall"}</Link>
        </div>
      </section>
    </main>
  );
}
