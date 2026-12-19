"use client";

import Image from "next/image";
import React, { useRef, useState } from "react";
import { quiet, submit, useWords } from "@/app/account/ui";
import { Sitting } from "@/components/StoryWheel";
import { Border, Carrying, Grinding, House, Jars, line, Palm, Standing } from "@/components/WallArt";
import { useKhaadyam } from "@/context/KhaadyamContext";
import { CustomerMemory } from "@/data/catalog";

/** Framed pictures that ask something. Tapping one puts its question above the writing lines. */
const QUESTIONS: { picture: string; text: [english: string, kannada: string] }[] = [
  { picture: "/thali/snacks.webp", text: ["What did Ajji always save for you?", "ಅಜ್ಜಿ ನಿಮಗಾಗಿ ಯಾವಾಗಲೂ ಏನು ಎತ್ತಿಡುತ್ತಿದ್ದರು?"] },
  { picture: "/story/bharani.webp", text: ["Which jar were you told not to open?", "ಯಾವ ಭರಣಿಯನ್ನು ಮುಟ್ಟಬೇಡ ಎನ್ನುತ್ತಿದ್ದರು?"] },
  { picture: "/story/kadhai.webp", text: ["Which smell told you lunch was ready?", "ಊಟ ರೆಡಿ ಎಂದು ಯಾವ ಪರಿಮಳ ಹೇಳುತ್ತಿತ್ತು?"] },
  { picture: "/story/ural.webp", text: ["Who did the pounding in your home?", "ನಿಮ್ಮ ಮನೆಯಲ್ಲಿ ಯಾರು ಕುಟ್ಟುತ್ತಿದ್ದರು?"] },
  { picture: "/thali/kodbale.webp", text: ["What did your home eat when it rained?", "ಮಳೆ ಬಂದಾಗ ನಿಮ್ಮ ಮನೆಯಲ್ಲಿ ಏನು ತಿನ್ನುತ್ತಿದ್ದರು?"] },
  { picture: "/thali/gift-tin.webp", text: ["Whose recipe do you still cook?", "ಯಾರ ಅಡುಗೆಯನ್ನು ನೀವು ಇಂದಿಗೂ ಮಾಡುತ್ತೀರಿ?"] },
];
const LONGEST = 300;
const AT_ONCE = 6;
// Each tilted frame is its own layer (will-change), or thin lines show where its border pieces meet.
const TILT = ["-rotate-1", "rotate-[0.8deg]", "rotate-[0.5deg]", "-rotate-[0.7deg]", "rotate-1"];

/** People write in either language, whichever one the site is shown in. */
const serifFor = (text: string) => (/[ಀ-೿]/.test(text) ? "font-kannada" : "font-serif-brand");

/** The wall of an old home. Customers write in the large frame, and approved memories hang below. */
export function MemoryWall() {
  const { memories } = useKhaadyam();
  const { kn, t, translate } = useWords();
  const serif = kn ? "font-kannada" : "font-serif-brand";
  const writing = useRef<HTMLTextAreaElement>(null);
  const [question, setQuestion] = useState(0);
  const [state, setState] = useState<"writing" | "sending">("writing");
  const [sent, setSent] = useState<Omit<CustomerMemory, "id"> | null>(null);
  const [letters, setLetters] = useState(0);
  const [error, setError] = useState("");
  const [shown, setShown] = useState(AT_ONCE);

  const send = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const read = (name: string) => String(form.get(name) ?? "").trim();
    const memory = { quote: read("quote"), author: read("author"), city: read("city") };
    setState("sending");
    setError("");
    try {
      const response = await fetch("/api/memories", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(memory) });
      if (!response.ok) throw new Error((await response.json()).error);
      setSent(memory);
      setLetters(0);
    } catch (problem) {
      setError(problem instanceof Error && problem.message ? problem.message : "Something went wrong. Please try again.");
    }
    setState("writing");
  };

  const ask = (index: number) => {
    setQuestion(index);
    setSent(null);
    // After the form is back on the page
    requestAnimationFrame(() => {
      writing.current?.focus({ preventScroll: true });
      writing.current?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center" });
    });
  };

  const field = "w-full h-12 bg-transparent border-b-2 border-[#B9A67F] focus:border-[#5F252D] focus:outline-hidden text-base placeholder:text-[#6F6352]";

  return (
    <main className="wall overflow-clip flex-1 flex flex-col text-[#1D1A17]" style={{ "--wall": "#E6D6BA", "--grain": 0.1, "--shade": 0.1 } as React.CSSProperties}>

      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 md:px-8 pt-10 md:pt-14">
        <div className="grid grid-cols-[minmax(0,1fr)] lg:grid-cols-2 lg:grid-rows-[auto_1fr] gap-x-12 xl:gap-x-16 gap-y-8 lg:gap-y-10">
          <div>
            <h1 className={`text-4xl md:text-6xl leading-tight ${serif}`}>{t("The memory wall", "ನೆನಪಿನ ಗೋಡೆ")}</h1>
            <p className="mt-3 text-lg leading-relaxed max-w-lg">
              {t("What did food taste like at your grandparents' table? Tell us in a line or two, and we will hang it here.", "ನಿಮ್ಮ ಅಜ್ಜ-ಅಜ್ಜಿಯ ಮನೆಯ ಊಟದ ರುಚಿ ಹೇಗಿತ್ತು? ಒಂದೆರಡು ಸಾಲಿನಲ್ಲಿ ಹೇಳಿ, ಇಲ್ಲಿ ತೂಗುಹಾಕುತ್ತೇವೆ.")}
            </p>
          </div>

          <div className="lg:col-start-2 lg:row-start-1 lg:row-span-2 pt-2">
            <Frame large>
              {sent ? (
                <div role="status" className="min-h-96 flex flex-col">
                  <Words {...sent} className="grow" />
                  <p className="mt-6 pt-5 border-t border-[#D9C9A6] text-base md:text-lg leading-relaxed">
                    <strong className={`block text-2xl font-normal text-[#5F252D] ${serif}`}>{t("Thank you", "ಧನ್ಯವಾದ")}</strong>
                    {t("This is how it will look. We read every memory first, then hang it on the wall.", "ಇದು ಹೀಗೆ ಕಾಣುತ್ತದೆ. ಪ್ರತಿ ನೆನಪನ್ನೂ ಓದಿದ ನಂತರ ಗೋಡೆಗೆ ಹಾಕುತ್ತೇವೆ.")}
                  </p>
                  <button type="button" onClick={() => ask((question + 1) % QUESTIONS.length)} className={`${quiet} mt-4 self-start`}>{t("Write another", "ಇನ್ನೊಂದು ಬರೆಯಿರಿ")}</button>
                </div>
              ) : (
                <form onSubmit={send} className="flex flex-col gap-4">
                  <label htmlFor="memory" className={`min-h-[2lh] text-2xl md:text-3xl leading-snug text-balance text-[#5F252D] ${serif}`}>{t(...QUESTIONS[question].text)}</label>
                  <div>
                    <textarea
                      ref={writing} id="memory" name="quote" required minLength={5} maxLength={LONGEST} rows={5} onChange={(event) => setLetters(event.target.value.length)}
                      placeholder={t("Write it here…", "ಇಲ್ಲಿ ಬರೆಯಿರಿ…")}
                      className="block w-full resize-none text-lg md:text-xl leading-[2.4rem] [--rule:#D9C9A6] focus:[--rule:#8F5A4F] bg-[linear-gradient(transparent_calc(2.4rem-2px),var(--rule)_calc(2.4rem-2px))] bg-[length:100%_2.4rem] bg-local focus:outline-hidden placeholder:text-[#6F6352]"
                    />
                    <p aria-live="polite" className="h-6 pt-1 text-right text-sm text-[#5A5048]">{letters > LONGEST - 60 && t(`${LONGEST - letters} letters left`, `ಇನ್ನು ${LONGEST - letters} ಅಕ್ಷರ`)}</p>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-x-5 gap-y-2">
                    <input name="author" required maxLength={60} autoComplete="name" aria-label={t("Your name", "ನಿಮ್ಮ ಹೆಸರು")} placeholder={t("Your name", "ನಿಮ್ಮ ಹೆಸರು")} className={field} />
                    <input name="city" maxLength={60} autoComplete="address-level2" aria-label={t("Your town (optional)", "ನಿಮ್ಮ ಊರು (ಬೇಕಿದ್ದರೆ)")} placeholder={t("Your town (optional)", "ನಿಮ್ಮ ಊರು (ಬೇಕಿದ್ದರೆ)")} className={field} />
                  </div>
                  <p className="text-sm text-[#5A5048]">{t("Your name and town will show beside it.", "ನಿಮ್ಮ ಹೆಸರು ಮತ್ತು ಊರು ಅದರ ಪಕ್ಕದಲ್ಲಿ ಕಾಣುತ್ತದೆ.")}</p>
                  {error && <p role="alert" className="px-4 py-3 rounded-xl bg-[#F6E1DA] text-base text-[#7A1F14]">{translate(error)}</p>}
                  <button type="submit" disabled={state === "sending"} className={`${submit} px-8 self-stretch sm:self-start`}>{state === "sending" ? t("Sending…", "ಕಳುಹಿಸಲಾಗುತ್ತಿದೆ…") : t("Send your memory", "ನೆನಪು ಕಳುಹಿಸಿ")}</button>
                </form>
              )}
            </Frame>
          </div>

          <div>
            {/* On phones these come after the form, so they say what they are for */}
            <h2 className={`sr-only max-md:not-sr-only max-md:block max-md:mb-6 max-md:text-2xl max-md:leading-tight ${serif}`}>{t("Or pick another question", "ಅಥವಾ ಬೇರೆ ಪ್ರಶ್ನೆ ಆರಿಸಿ")}</h2>
            <ul className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 md:gap-x-6 gap-y-7">
              {QUESTIONS.map(({ picture, text }, index) => {
                const on = index === question && !sent;
                return (
                  <li key={picture} className={index > 3 ? "max-sm:hidden" : ""}>
                    <button type="button" aria-pressed={on} onClick={() => ask(index)} className="group block w-full text-center cursor-pointer">
                      <span className={`block will-change-transform origin-[50%_-8px] transition-transform duration-500 ease-out group-hover:rotate-2 motion-reduce:transition-none ${TILT[index % TILT.length]}`}>
                        <Frame small>
                          <span className="relative block aspect-[5/4]"><Image src={picture} alt="" fill sizes="220px" className="object-contain scale-115" /></span>
                        </Frame>
                      </span>
                      <span className={`block mt-1 px-1 text-base leading-snug font-medium text-balance underline-offset-4 group-hover:underline ${on ? "text-[#5F252D] underline decoration-2" : ""}`}>{t(...text)}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        {memories.length > 0 && (
          <section className="mt-14 md:mt-20">
            <h2 className={`text-3xl md:text-4xl leading-tight ${serif}`}>{t("What others remember", "ಬೇರೆಯವರ ನೆನಪುಗಳು")}</h2>
            <ul className="mt-5 columns-1 sm:columns-2 lg:columns-3 gap-5 md:gap-8">
              {memories.slice(0, shown).map((memory, index) => (
                <li key={memory.id} className="break-inside-avoid pt-5 pb-3">
                  <div className={`will-change-transform ${TILT[(index * 2) % TILT.length]}`}>
                    <Frame brass={index % 3 === 1}><Words {...memory} /></Frame>
                  </div>
                </li>
              ))}
            </ul>
            {memories.length > shown && <div className="mt-6 text-center"><button type="button" onClick={() => setShown(shown + AT_ONCE)} className={quiet}>{t("Show more memories", "ಇನ್ನಷ್ಟು ನೆನಪು ತೋರಿಸಿ")}</button></div>}
          </section>
        )}
      </div>

      <Meal />
    </main>
  );
}

/** One memory. A short one is written large, as on a name board; a long one is written small. */
function Words({ quote, author, city, className = "" }: Omit<CustomerMemory, "id"> & { className?: string }) {
  const size = quote.length < 60 ? "text-2xl md:text-3xl" : quote.length < 140 ? "text-xl md:text-2xl" : "text-lg md:text-xl";
  return (
    <figure className={`flex flex-col justify-center gap-3 ${className}`}>
      <blockquote className={`leading-snug wrap-anywhere ${size} ${serifFor(quote)}`}>{quote}</blockquote>
      <figcaption className="text-base leading-snug wrap-anywhere text-[#5A5048]"><strong className="font-semibold text-[#5F252D]">{author}</strong>{city && `, ${city}`}</figcaption>
    </figure>
  );
}

/** A photo frame on a nail, of carved wood or thin brass. The outer half of the wooden border is its shadow on the wall. */
function Frame({ large, small, brass, children }: { large?: boolean; small?: boolean; brass?: boolean; children: React.ReactNode }) {
  return (
    <span className="relative block">
      <svg viewBox="0 0 120 40" aria-hidden className={`absolute left-1/2 -translate-x-1/2 text-[#3B2A1C] ${small ? "w-16 -top-2.5" : brass ? "w-28 -top-8" : "w-28 -top-3"}`}>
        <path d="M60 5L6 38M60 5L114 38" stroke="currentColor" strokeWidth="1.4" fill="none" />
        <circle cx="60" cy="5" r="3.4" fill="currentColor" />
      </svg>
      {brass ? (
        <span className="relative block m-5 p-2.5 bg-[linear-gradient(135deg,#E9BE62,#9C6A1E_30%,#F0CD7C_52%,#8F5E18_78%,#D9A94B)] shadow-[0_0_0_1px_#7A4F14,6px_10px_16px_rgba(60,35,15,0.45)]">
          <span className="block p-5 bg-[#FBF5E6] shadow-[inset_0_0_0_1px_#7A4F14,inset_2px_3px_7px_rgba(60,35,15,0.35)]">{children}</span>
        </span>
      ) : (
        <span
          className={`relative block border-solid border-transparent bg-[#F7EEDB] bg-clip-padding ${large ? "border-[44px] md:border-[64px] -mx-4 md:-mx-6 -mb-6" : small ? "border-[28px] -mx-2" : "border-[44px] max-md:border-[34px]"}`}
          style={{ borderImage: "url(/thali/frame.webp) 13.9% stretch" }}
        >
          <span className={`block ${large ? "p-4 md:p-7" : small ? "overflow-hidden" : "p-4"}`}>{children}</span>
        </span>
      )}
    </span>
  );
}

/** A family meal, painted along the foot of the wall. */
function Meal() {
  return (
    <div aria-hidden className="relative z-10 mt-auto pt-14 md:pt-20 text-[#5F252D]">
      <svg viewBox="0 -130 1200 150" preserveAspectRatio="xMidYMax slice" className="block w-full h-28 md:h-40 overflow-visible">
        <Palm x={60} height={112} /><House x={170} /><Jars x={262} count={3} />
        <Grinding x={420} />
        {[560, 632, 704].map((x) => (
          <g key={x} transform={`translate(${x} 0)`}><Sitting reach="M-7-51L10-34 22-14" /><ellipse cx="30" cy="-3" rx="14" ry="3.6" fill="currentColor" /><path d="M23-7A7 6 0 0 1 37-7Z" fill="currentColor" /></g>
        ))}
        <Standing x={800} flip><path d="M12-75L28-64 40-56M-12-75L4-62 36-52" {...line} /><path d="M32-56A10 9 0 0 0 52-56Z" /></Standing>
        <Carrying x={890} /><Carrying x={946} /><House x={1050} /><Palm x={1150} height={104} />
        <g transform="translate(-1600 0)"><Border y={2} width={4400} /></g>
      </svg>
    </div>
  );
}
