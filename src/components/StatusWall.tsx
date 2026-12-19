"use client";

import { useRouter } from "next/navigation";
import React, { useTransition } from "react";
import { useWords } from "@/app/account/ui";
import { Border } from "@/components/WallArt";

// The top of the order and monthly box pages, and the parts below it that both have.

/** The main button on a maroon wall. */
export const gold = "h-14 px-8 rounded-full bg-[#FFCF70] hover:bg-[#FFDD95] disabled:opacity-60 text-[#4A1820] text-base font-semibold transition-smooth inline-flex items-center justify-center cursor-pointer";
const pale = "h-14 px-6 rounded-full border border-[#FFF6E4]/60 hover:bg-[#FFF6E4] hover:text-[#5F252D] disabled:opacity-60 text-base font-medium transition-smooth inline-flex items-center justify-center cursor-pointer";

/** How things stand, on a painted wall. The children are the buttons for what to do next. With stepsFirst the art is where the order has got to, and on phones it comes straight after the words, before the buttons. */
export function StatusWall({ title, message, detail, art, stepsFirst, children }: { title: string; message: string; detail: string; art: React.ReactNode; stepsFirst?: boolean; children?: React.ReactNode }) {
  const { kn } = useWords();
  return (
    <div className="wall print:hidden overflow-clip rounded-3xl text-[#FFF6E4]" style={{ "--wall": "#7C2F37", "--grain": 0.26, "--shade": 0.2 } as React.CSSProperties}>
      <div className={`relative z-10 px-5 md:px-10 pt-7 md:pt-10 pb-12 md:pb-14 grid lg:grid-cols-2 gap-x-12 gap-y-8 items-center ${stepsFirst ? "max-md:gap-y-0 max-md:[&>:last-child]:mt-7" : ""}`}>
        <div className={stepsFirst ? "max-md:contents" : undefined}>
          <h1 className={`text-4xl md:text-5xl leading-tight text-balance ${kn ? "font-kannada" : "font-serif-brand"}`}>{title}</h1>
          <p className="mt-3 text-lg leading-relaxed">{message}</p>
          <p className="mt-3 text-base opacity-85">{detail}</p>
          <div className={`mt-6 ${stepsFirst ? "max-md:mt-7 max-md:order-last" : ""} flex flex-wrap items-start gap-3 empty:hidden`}>{children}</div>
        </div>
        {art}
      </div>
      <svg viewBox="0 0 1 20" aria-hidden className="absolute z-10 bottom-0 left-0 h-5 overflow-visible"><Border y={2} width={1600} /></svg>
    </div>
  );
}

/** Asks the server again, for a payment that was made a moment ago. */
export function CheckAgain() {
  const { t } = useWords();
  const router = useRouter();
  const [checking, startChecking] = useTransition();
  return <button type="button" disabled={checking} onClick={() => startChecking(() => router.refresh())} className={pale}>{checking ? t("Checking…", "ನೋಡುತ್ತಿದ್ದೇವೆ…") : t("Check again", "ಮತ್ತೆ ನೋಡಿ")}</button>;
}

export function Part({ title, children }: { title: string; children: React.ReactNode }) {
  const { kn } = useWords();
  return (
    <section className="text-base leading-relaxed">
      <h2 className={`mb-1.5 text-2xl leading-tight ${kn ? "font-kannada" : "font-serif-brand"}`}>{title}</h2>
      {children}
    </section>
  );
}

export function DeliveringTo({ name, phone, lines, whole }: { name: string; phone: string; lines: string[]; whole: boolean }) {
  const { t } = useWords();
  return (
    <Part title={t("Delivering to", "ತಲುಪಿಸುವ ವಿಳಾಸ")}>
      <address className="not-italic break-words">
        {name}
        {lines.map((text) => <span key={text} className="block">{text}</span>)}
        <span className="block text-[#5A5048]">{whole ? phone : t(`Phone ending ${phone}`, `ಫೋನ್ ಕೊನೆಯ ಅಂಕಿಗಳು ${phone}`)}</span>
      </address>
    </Part>
  );
}
