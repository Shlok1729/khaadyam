"use client";

import React, { useRef, useState } from "react";
import { useKhaadyam } from "@/context/KhaadyamContext";

// Questions for the frames nobody has filled yet.
const PROMPTS = [
  ["What did Ajji always save for you?", "ಅಜ್ಜಿ ನಿಮಗಾಗಿ ಯಾವಾಗಲೂ ಏನು ಎತ್ತಿಡುತ್ತಿದ್ದರು?"],
  ["Which smell told you lunch was ready?", "ಊಟ ರೆಡಿ ಎಂದು ಯಾವ ಪರಿಮಳ ಹೇಳುತ್ತಿತ್ತು?"],
  ["What did your home eat when it rained?", "ಮಳೆ ಬಂದಾಗ ನಿಮ್ಮ ಮನೆಯಲ್ಲಿ ಏನು ತಿನ್ನುತ್ತಿದ್ದರು?"],
  ["Which jar were you told not to open?", "ಯಾವ ಭರಣಿಯನ್ನು ಮುಟ್ಟಬೇಡ ಎನ್ನುತ್ತಿದ್ದರು?"],
  ["What was in your school tiffin?", "ಶಾಲೆಯ ಟಿಫಿನ್ ಡಬ್ಬಿಯಲ್ಲಿ ಏನಿರುತ್ತಿತ್ತು?"],
];
const FRAMES = 4; // questions fill the wall up to this many
// Each tilted frame is its own layer (will-change), or thin lines show where its border pieces meet.
const TILT = ["-rotate-1", "rotate-[0.8deg]", "rotate-[0.6deg]", "-rotate-[0.7deg]"];

/** The wall of an old home. Customers write in the large frame, and approved memories hang beside it. */
export function MemoryWall() {
  const { memories, lang } = useKhaadyam();
  const kn = lang === "kn";
  const serif = kn ? "font-kannada" : "font-serif-brand";
  const writing = useRef<HTMLTextAreaElement>(null);
  const [question, setQuestion] = useState(0);
  const [state, setState] = useState<"writing" | "sending" | "sent">("writing");
  const [error, setError] = useState("");

  const send = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setState("sending");
    setError("");
    try {
      const response = await fetch("/api/memories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quote: form.get("quote"), author: form.get("author"), city: form.get("city") }),
      });
      if (!response.ok) throw new Error((await response.json()).error);
      setState("sent");
    } catch (problem) {
      setError(problem instanceof Error && problem.message ? problem.message : "Could not send. Please try again.");
      setState("writing");
    }
  };

  const ask = (index: number) => {
    setQuestion(index);
    setState("writing");
    // After the form is back on the page
    requestAnimationFrame(() => {
      writing.current?.focus({ preventScroll: true });
      writing.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  };

  const prompts = PROMPTS.map((text, index) => ({ text, index })).filter((p) => p.index !== question).slice(0, Math.max(0, FRAMES - memories.length));
  const field = "w-full h-12 bg-transparent border-b-2 border-[#B9A67F] focus:border-[#5F252D] focus:outline-hidden text-base placeholder:text-[#6F6352]";

  return (
    <section className="wall overflow-clip flex-1 text-[#1D1A17]" style={{ "--wall": "#E6D6BA", "--grain": 0.1, "--shade": 0.1 } as React.CSSProperties}>
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-28 md:h-40 bg-[linear-gradient(#5F252D_6px,#F3E6CB_6px,#F3E6CB_12px,#5F252D_12px)]" />
      <div aria-hidden className="relative z-10 h-24 md:h-40 bg-[url(/thali/garland.webp)] bg-repeat-x bg-top bg-[length:auto_100%] drop-shadow-[0_10px_8px_rgba(30,40,30,0.35)]" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 md:px-8 pt-8 md:pt-8 pb-16 md:pb-24 flex flex-col gap-8 md:gap-10">
        <div className="max-w-2xl flex flex-col gap-3">
          <h1 className={`text-4xl md:text-6xl ${serif}`}>{kn ? "ನೆನಪಿನ ಗೋಡೆ" : "The memory wall"}</h1>
          <p className="text-base md:text-lg leading-relaxed">
            {kn
              ? "ನಿಮ್ಮ ಅಜ್ಜ-ಅಜ್ಜಿಯ ಮನೆಯ ಊಟದ ರುಚಿ ಹೇಗಿತ್ತು? ನಿಮ್ಮ ಬಾಲ್ಯದ ಒಂದು ಸಾಲಿನ ನೆನಪನ್ನು ಹಂಚಿಕೊಳ್ಳಿ."
              : "What did food taste like at your grandparents' table? Write one line, and we will hang it here."}
          </p>
        </div>

        <div className="grid grid-cols-[minmax(0,1fr)] lg:grid-cols-[minmax(0,6fr)_minmax(0,7fr)] gap-6 lg:gap-10 items-start">
          <div className="lg:sticky lg:top-28">
            <Frame large>
              {state === "sent" ? (
                <div role="status" className="min-h-80 flex flex-col items-center justify-center text-center gap-4">
                  <p className={`text-3xl md:text-4xl ${serif}`}>{kn ? "ಧನ್ಯವಾದ!" : "Thank you."}</p>
                  <p className="text-base md:text-lg max-w-xs">{kn ? "ಓದಿದ ನಂತರ ಗೋಡೆಯ ಮೇಲೆ ಹಾಕುತ್ತೇವೆ." : "We will read it, then hang it on the wall."}</p>
                  <button type="button" onClick={() => ask((question + 1) % PROMPTS.length)} className="min-h-11 text-[#5F252D] font-semibold underline underline-offset-4 cursor-pointer">
                    {kn ? "ಇನ್ನೊಂದು ಬರೆಯಿರಿ" : "Write another"}
                  </button>
                </div>
              ) : (
                <form onSubmit={send} className="flex flex-col gap-4">
                  <label htmlFor="memory" className={`text-2xl md:text-3xl leading-snug text-[#5F252D] ${serif}`}>{PROMPTS[question][kn ? 1 : 0]}</label>
                  <textarea
                    ref={writing} id="memory" name="quote" required minLength={5} maxLength={300} rows={4}
                    placeholder={kn ? "ಇಲ್ಲಿ ಬರೆಯಿರಿ…" : "Write it here…"}
                    className="w-full resize-none text-lg md:text-xl leading-[2.4rem] bg-[linear-gradient(transparent_calc(2.4rem-2px),#D9C9A6_calc(2.4rem-2px))] bg-[length:100%_2.4rem] bg-local focus:outline-hidden placeholder:text-[#6F6352]"
                  />
                  <div className="grid sm:grid-cols-2 gap-x-5 gap-y-2">
                    <input name="author" required maxLength={60} autoComplete="name" aria-label={kn ? "ನಿಮ್ಮ ಹೆಸರು" : "Your name"} placeholder={kn ? "ನಿಮ್ಮ ಹೆಸರು" : "Your name"} className={field} />
                    <input name="city" maxLength={60} autoComplete="address-level2" aria-label={kn ? "ನಿಮ್ಮ ಊರು" : "Your town"} placeholder={kn ? "ನಿಮ್ಮ ಊರು" : "Your town"} className={field} />
                  </div>
                  {error && <p role="alert" className="text-sm font-semibold text-[#A23B1C]">{error}</p>}
                  <button type="submit" disabled={state === "sending"} className="mt-2 h-13 px-8 self-stretch sm:self-start rounded-full bg-[#5F252D] hover:bg-[#461920] disabled:opacity-60 text-[#FFF6E4] text-base font-semibold transition-smooth cursor-pointer">
                    {state === "sending" ? (kn ? "ಕಳುಹಿಸಲಾಗುತ್ತಿದೆ…" : "Sending…") : kn ? "ನೆನಪು ಕಳುಹಿಸಿ" : "Send your memory"}
                  </button>
                </form>
              )}
            </Frame>
          </div>

          <ul className="grid grid-cols-[minmax(0,1fr)] sm:grid-cols-2 gap-x-4 gap-y-6">
            {memories.map((memory, i) => (
              <li key={memory.id} className={`will-change-transform ${TILT[i % 4]} ${i % 2 ? "sm:mt-10" : ""}`}>
                <Frame>
                  <figure className="min-h-36 flex flex-col justify-between gap-4">
                    <blockquote className={`text-lg md:text-xl leading-snug wrap-anywhere ${serif}`}>{memory.quote}</blockquote>
                    <figcaption className="text-sm"><strong>{memory.author}</strong>, {memory.city}</figcaption>
                  </figure>
                </Frame>
              </li>
            ))}
            {prompts.map(({ text: [en, inKannada], index }, i) => (
              <li key={en} className={`will-change-transform ${TILT[(i + memories.length) % 4]} ${(i + memories.length) % 2 ? "sm:mt-10" : ""}`}>
                <button type="button" onClick={() => ask(index)} className="block w-full h-full text-left cursor-pointer group">
                  <Frame>
                    <span className="min-h-36 flex flex-col justify-between gap-4">
                      <span className={`text-xl md:text-2xl leading-snug ${serif}`}>{kn ? inKannada : en}</span>
                      <span className="text-base font-semibold text-[#5F252D] underline underline-offset-4 decoration-[#5F252D]/30 group-hover:decoration-[#5F252D]">{kn ? "ಉತ್ತರ ಬರೆಯಿರಿ" : "Tell us"}</span>
                    </span>
                  </Frame>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/** A wooden photo frame on a nail. The outer half of its border is the shadow on the wall. */
function Frame({ large, children }: { large?: boolean; children: React.ReactNode }) {
  return (
    <span className="relative block">
      <svg viewBox="0 0 120 40" aria-hidden className="absolute left-1/2 -translate-x-1/2 -top-3 w-28 text-[#3B2A1C]">
        <path d="M60 5L6 38M60 5L114 38" stroke="currentColor" strokeWidth="1.4" fill="none" />
        <circle cx="60" cy="5" r="3.4" fill="currentColor" />
      </svg>
      <span
        className={`relative block border-solid border-transparent bg-[#F7EEDB] bg-clip-padding ${large ? "border-[44px] md:border-[64px] -mx-4 md:-mx-6" : "border-[44px]"}`}
        style={{ borderImage: "url(/thali/frame.webp) 13.9% stretch" }}
      >
        <span className={`block ${large ? "p-4 md:p-7" : "p-4"}`}>{children}</span>
      </span>
    </span>
  );
}
