"use client";

import React, { useEffect, useRef, useState } from "react";
import { onScroll } from "@/components/ScrollEffects";
import { Bull, Carrying, House, Jars, line, n, Palm, Pounding, Standing } from "@/components/WallArt";
import { useKhaadyam } from "@/context/KhaadyamContext";

const STEPS = [
  {
    name: "Dry", nameKn: "ಒಣಗಿಸು", title: "Dried in the sun", titleKn: "ಬಿಸಿಲಿನ ಸಂಸ್ಕಾರ",
    text: "Byadgi chillies, niger seeds and lentils are laid out on the terrace and left to the morning sun.",
    textKn: "ಬ್ಯಾಡಗಿ ಮೆಣಸು, ಗುರೆಳ್ಳು ಮತ್ತು ಕಾಳುಗಳನ್ನು ತಾರಸಿ ಮೇಲೆ ಬೆಳಗಿನ ಬಿಸಿಲಿನಲ್ಲಿ ಒಣಗಿಸಲಾಗುತ್ತದೆ.",
  },
  {
    name: "Pound", nameKn: "ಕುಟ್ಟು", title: "Roasted, then pounded", titleKn: "ಹುರಿದು, ಕುಟ್ಟಿ",
    text: "Everything is roasted in an iron kadhai over a low flame, then pounded in stone until it is coarse, never dust.",
    textKn: "ಕಬ್ಬಿಣದ ಬಾಣಲೆಯಲ್ಲಿ ಸಣ್ಣ ಉರಿಯಲ್ಲಿ ಹುರಿದು, ಕಲ್ಲಿನ ಒರಳಿನಲ್ಲಿ ತರಿತರಿಯಾಗಿ ಕುಟ್ಟಲಾಗುತ್ತದೆ.",
  },
  {
    name: "Rest", nameKn: "ಮಾಗಿಸು", title: "Rested for ninety days", titleKn: "ತೊಂಬತ್ತು ದಿನ ಮಾಗಿಸಿ",
    text: "Pickles sit in oil and sea salt inside ceramic bharanis. For ninety days, nobody hurries them.",
    textKn: "ಉಪ್ಪಿನಕಾಯಿಗಳು ಎಣ್ಣೆ ಮತ್ತು ಕಲ್ಲುಪ್ಪಿನಲ್ಲಿ, ಪಿಂಗಾಣಿ ಭರಣಿಗಳೊಳಗೆ ತೊಂಬತ್ತು ದಿನ ಮಾಗುತ್ತವೆ.",
  },
  {
    name: "Send", nameKn: "ಕಳಿಸು", title: "Packed fresh, sent home", titleKn: "ತಾಜಾ ಕಟ್ಟಿ, ಮನೆಗೆ",
    text: "Small batches are packed in our Davangere kitchen and leave within 24 to 48 hours of your order.",
    textKn: "ಸಣ್ಣ ಪ್ರಮಾಣದಲ್ಲಿ ದಾವಣಗೆರೆಯಲ್ಲೇ ಕಟ್ಟಿ, ಆರ್ಡರ್ ಆದ 24–48 ಗಂಟೆಗಳಲ್ಲಿ ಕಳಿಸುತ್ತೇವೆ.",
  },
];

const R = 560; // The ground is a circle this big, and people on it are about 100 tall.

/** Stands something on the circle, `at` degrees clockwise from the top. */
const On = ({ at, children }: { at: number; children: React.ReactNode }) => <g transform={`rotate(${at}) translate(0 ${-R})`}>{children}</g>;

/** Someone sitting on the ground, with one arm out to the right. */
const Sitting = ({ reach }: { reach: string }) => (
  <g fill="currentColor">
    <circle cx="-20" cy="-66" r="7" /><circle cx="-29" cy="-69" r="4" />
    <path d="M-19-60L-18-55" {...line} /><path d="M-32-54L-5-52 -24-28Z" /><path d="M-24-30L-40-6H-8Z" />
    <path d="M-34-4H14" {...line} /><path d={reach} {...line} />
  </g>
);

const Chillies = () => (
  <>
    <path d="M-62-3H62L46-32H-46Z" {...line} strokeWidth={2} />
    {Array.from({ length: 24 }, (_, i) => (
      <path key={i} d="M-6 0Q0-6 7 1Q0 1-6 0Z" fill="#F2A07C" transform={`translate(${n(-42 + (i % 8) * 12)} ${n(-26 + Math.floor(i / 8) * 8.5)}) rotate(${(i * 47) % 180})`} />
    ))}
  </>
);

const Fire = () => (
  <g fill="currentColor">
    <path d="M-30-36H30Q26-14 0-13Q-26-14-30-36ZM-34-39H34V-35H-34Z" />
    <path d="M-24-12L-28 0H-16ZM24-12L28 0H16Z" />
    {[-9, 0, 9].map((x) => <g key={x} transform={`translate(${x} 0)`}><path className="wall-flame" d="M0 0Q-6-6 0-14Q6-6 0 0Z" fill="#FFCF70" /></g>)}
  </g>
);

const Cart = () => (
  <g fill="currentColor">
    <path d="M-62-40H42L96-50" {...line} strokeWidth={4} />
    {[[-44, -42], [-16, -42], [12, -42], [-30, -64], [-2, -64]].map(([x, y]) => (
      <g key={`${x}${y}`} transform={`translate(${x} ${y})`}><path d="M-12 0H12V-20H-12Z" /><path d="M-12-10H12M0 0V-20" stroke="var(--wall)" strokeWidth="1.6" /></g>
    ))}
    <g transform="translate(-10 -21)">
      <circle r="20" {...line} /><circle r="4" />
      {[0, 45, 90, 135].map((a) => <path key={a} d="M0-19V19" {...line} strokeWidth={2} transform={`rotate(${a})`} />)}
    </g>
  </g>
);

const SunDisc = () => (
  <g transform="translate(0 -112)">
    <circle r="11" fill="#FFCF70" /><circle r="18" {...line} stroke="#FFCF70" strokeWidth={2} />
    {Array.from({ length: 18 }, (_, i) => <path key={i} d="M-4-24H4L0-36Z" fill="#FFCF70" transform={`rotate(${i * 20})`} />)}
  </g>
);

const TEETH = 220;
const Wheel = React.memo(function Wheel() {
  return (
    <>
      <circle r={R} fill="#4F1D25" />
      {/* Triangles and dots along the edge, then furrows */}
      <circle r={R} {...line} /><circle r={R - 24} {...line} strokeWidth={2} />
      {Array.from({ length: TEETH }, (_, i) => (
        <g key={i} transform={`rotate(${n((i * 360) / TEETH)}) translate(0 ${-R})`} fill="currentColor"><path d="M-7 5H7L0 18Z" /></g>
      ))}
      {[40, 54, 68, 82].map((d, i) => <circle key={d} r={R - d} {...line} strokeWidth={2.4} strokeDasharray={i % 2 ? "0.1 11" : "16 10"} opacity={0.55 - i * 0.1} />)}

      {/* 0: drying */}
      <On at={-13}><Sitting reach="M-7-51L10-40 30-30" /></On>
      <On at={-5}><Chillies /></On>
      <On at={9}><Chillies /></On>
      <On at={17.5}><Standing x={0} flip><path d="M12-75L26-58 38-46M-12-75L-24-60 -14-48" {...line} /></Standing></On>
      <On at={2}><SunDisc /></On>
      <On at={34}><Palm x={0} height={112} /></On>
      <On at={45}><House x={0} /></On>
      <On at={56}><Palm x={0} height={96} /></On>

      {/* 90: roasting and pounding */}
      <On at={76}><Sitting reach="M-7-51L14-58 28-40" /></On>
      <On at={80.5}><Fire /></On>
      <On at={98}><Pounding x={0} /></On>
      <On at={118}><Palm x={0} height={104} /></On>
      <On at={130}><Carrying x={0} /></On>
      <On at={136}><Carrying x={0} /></On>
      <On at={142}><Carrying x={0} /></On>

      {/* 180: resting */}
      <On at={163}><Standing x={0}><path d="M12-75L26-70 38-62M-12-75L-20-58 -8-46" {...line} /></Standing></On>
      <On at={180}>
        <path d="M-92-56H92M-84-56V0M84-56V0" {...line} />
        <g transform="translate(0 -58)"><Jars x={-68} count={5} /></g><Jars x={-51} count={4} />
      </On>
      <On at={198}><Standing x={0} flip bun={false}><path d="M12-75L24-64 12-50M-12-75L-22-60 -10-50" {...line} /></Standing></On>
      <On at={215}><Palm x={0} height={110} /></On>
      <On at={226}><House x={0} /></On>
      <On at={238}><Palm x={0} height={92} /></On>

      {/* 270: sending */}
      <On at={262}><Cart /></On>
      <On at={277}><Bull x={0} /></On>
      <On at={287}><Standing x={0} walking bun={false}><path d="M12-75L24-64 34-70M-12-75L-22-60M34-104V-30" {...line} /></Standing></On>
      <On at={306}><Palm x={0} height={106} /></On>
      <On at={318}><House x={0} /></On>
      <On at={330}><Palm x={0} height={96} /></On>
    </>
  );
});

/** The four steps on one painted circle. Scrolling turns it, and it rests a little at each step. */
export function StoryWheel() {
  const { lang } = useKhaadyam();
  const kn = lang === "kn";
  const serif = kn ? "font-kannada" : "font-serif-brand";
  const section = useRef<HTMLElement>(null);
  const wheel = useRef<SVGGElement>(null);
  const [step, setStep] = useState(0);

  useEffect(() => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    return onScroll(() => {
      const box = section.current?.getBoundingClientRect();
      if (!box || box.bottom < 0 || box.top > window.innerHeight) return;
      const progress = Math.min(1, Math.max(0, -box.top / (box.height - window.innerHeight))) * (STEPS.length - 1);
      const nearest = Math.round(progress);
      const between = Math.min(1, Math.max(0, (progress - Math.floor(progress) - 0.2) / 0.6));
      const turn = calm ? nearest : Math.floor(progress) + between * between * (3 - 2 * between);
      wheel.current?.setAttribute("transform", `rotate(${(-90 * turn).toFixed(2)})`);
      setStep(nearest);
    });
  }, []);

  const goTo = (index: number) => {
    const el = section.current!;
    const top = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + (index / (STEPS.length - 1)) * (el.offsetHeight - window.innerHeight), behavior: "smooth" });
  };

  return (
    <section ref={section} data-tone="dark" aria-label={kn ? "ಮಣ್ಣಿನಿಂದ ತಟ್ಟೆಯವರೆಗೆ" : "From soil to plate"} className="relative h-[340svh]">
      {/* .wall sets its own position, so the part that sticks is around it */}
      <div className="sticky top-0">
        <div className="wall h-svh min-h-[34rem] overflow-hidden text-[#FFF6E4]" style={{ "--wall": "#7C2F37", "--grain": 0.26, "--shade": 0.15 } as React.CSSProperties}>
          <div className="relative z-10 h-full flex flex-col">
            <div className="pt-24 md:pt-28 px-4 flex justify-center">
              <div className="flex">
                {STEPS.map((s, i) => (
                  <button key={s.name} type="button" aria-current={i === step ? "step" : undefined} onClick={() => goTo(i)}
                    className={`h-11 px-3.5 md:px-6 text-base md:text-lg cursor-pointer border-b-2 transition-colors ${i === step ? "border-[#FFCF70] text-[#FFCF70] font-semibold" : "border-[#FFF6E4]/30 hover:border-[#FFF6E4]"}`}>
                    {kn ? s.nameKn : s.name}
                  </button>
                ))}
              </div>
            </div>

            <ol className="relative flex-1 grid place-items-center px-5">
              {STEPS.map((s, i) => (
                <li key={s.name} className={`[grid-area:1/1] max-w-2xl text-center transition duration-500 motion-reduce:transition-none ${i === step ? "" : `opacity-0 pointer-events-none ${i < step ? "-translate-y-6" : "translate-y-6"}`}`}>
                  <h2 className={`text-4xl md:text-6xl text-balance ${serif}`}>{kn ? s.titleKn : s.title}</h2>
                  <p className="mt-3 md:mt-4 text-base md:text-xl leading-relaxed text-pretty">{kn ? s.textKn : s.text}</p>
                </li>
              ))}
            </ol>

            <svg viewBox={`-320 ${-R - 152} 640 236`} aria-hidden className="shrink-0 self-center h-[clamp(12rem,min(44svh,57vw),30rem)] overflow-visible">
              <g ref={wheel}><Wheel /></g>
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
}
