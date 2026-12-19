"use client";

import Link from "next/link";
import React from "react";
import { ArrowRight, Mail, MessageCircle } from "lucide-react";
import { useWords } from "@/app/account/ui";
import { Border, Carrying, Grinding, House, Jars, line, Palm, Standing } from "@/components/WallArt";
import { POLICIES, type Policy } from "@/data/policies";
import { SITE, whatsappLink } from "@/lib/site";

const gold = "h-14 px-7 rounded-full bg-[#FFCF70] hover:bg-[#FFDD95] text-[#4A1820] text-base font-semibold transition-smooth inline-flex items-center justify-center gap-2";
const pale = "h-14 px-6 rounded-full border border-[#FFF6E4]/60 hover:bg-[#FFF6E4] hover:text-[#5F252D] text-base font-medium transition-smooth inline-flex items-center justify-center gap-2 min-w-0";
const maroon = "h-14 px-7 rounded-full bg-[#5F252D] hover:bg-[#461920] text-[#FFF6E4] text-base font-semibold transition-smooth inline-flex items-center justify-center gap-2";
const outline = "h-12 px-5 rounded-full border border-[#5F252D] text-[#5F252D] hover:bg-[#5F252D] hover:text-[#FFF6E4] text-base font-semibold transition-smooth inline-flex items-center justify-center gap-2";

/** A painted scene for each page, 300 wide, with the ground at y = 0. */
const SCENES: Record<string, React.ReactNode> = {
  // The parcel carried to the door
  shipping: (
    <>
      <Carrying x={70} />
      <path d="M104-4H170" {...line} stroke="#FFCF70" strokeDasharray="0.1 9" strokeWidth={4} />
      <House x={222} />
    </>
  ),
  // A jar handed back across the counter
  refunds: (
    <>
      <Jars x={56} count={3} />
      <Standing x={176}><path d="M12-75L24-66 30-78M-12-75L-30-62-46-58" {...line} /><path d="M-60-74H-42V-54H-60Z" /></Standing>
      <Palm x={250} height={96} />
    </>
  ),
  // Grinding the masala, with the jars it fills
  terms: (
    <>
      <Grinding x={84} />
      <Jars x={196} count={3} />
    </>
  ),
  // Amma keeps the key to the cupboard
  privacy: (
    <>
      <Standing x={96}><path d="M12-75L28-66 46-70M-12-75L-22-60-12-48" {...line} /></Standing>
      <g transform="translate(158 -72)" stroke="#FFCF70" fill="none" strokeWidth="5" strokeLinecap="round"><circle cx="-6" r="10" /><path d="M4 0H44M34 0V11M43 0V13" /></g>
      <Jars x={236} count={2} />
    </>
  ),
  // Amma at the kitchen door, waving
  contact: (
    <>
      <House x={70} />
      <Standing x={150}><path d="M12-75L24-62 14-70M-12-75L-26-92-22-108" {...line} /></Standing>
      <Palm x={244} height={104} />
    </>
  ),
};

/** The top of the page: a painted wall, kept apart from the footer's. */
function PageWall({ slug, title, text, children }: { slug: string; title: string; text: string; children?: React.ReactNode }) {
  const { kn } = useWords();
  return (
    <div className="wall overflow-clip rounded-3xl text-[#FFF6E4]" style={{ "--wall": "#7C2F37", "--grain": 0.26, "--shade": 0.2 } as React.CSSProperties}>
      {/* On phones only the painted border is kept below the words, so the page itself starts on the first screen */}
      <div className="account-frieze relative z-10 grid md:grid-cols-[minmax(0,1fr)_auto] gap-x-8">
        <div className="px-5 md:px-10 pt-7 md:pt-10 max-sm:pb-10 md:pb-12">
          <h1 className={`text-4xl md:text-5xl leading-tight text-balance ${kn ? "font-kannada" : "font-serif-brand"}`}>{title}</h1>
          <p className="mt-3 max-w-xl text-lg leading-relaxed">{text}</p>
          {children && <div className="mt-6 flex flex-wrap gap-3">{children}</div>}
        </div>
        <svg viewBox="0 -124 300 142" aria-hidden className="self-end md:mr-6 w-full max-w-72 max-sm:hidden max-md:justify-self-end max-md:mt-2 md:w-80 lg:w-96 md:max-w-none overflow-visible">
          {SCENES[slug]}
          <g transform="translate(-1600 0)"><Border y={2} width={3200} /></g>
        </svg>
      </div>
    </div>
  );
}

function Tabs({ slug }: { slug: string }) {
  const { t } = useWords();
  const policies = POLICIES.filter((p) => p.slug !== "contact");
  return (
    <nav aria-label={t("Our policies", "ನಮ್ಮ ನಿಯಮಗಳು")} className="mt-5 grid grid-cols-2 sm:flex sm:flex-wrap gap-1 sm:gap-2 p-1 sm:self-start rounded-3xl sm:rounded-full bg-[#EFE5D6]">
      {policies.map((p) => (
        <Link key={p.slug} href={`/policies/${p.slug}`} aria-current={p.slug === slug ? "page" : undefined}
          className="min-h-12 px-3 sm:px-6 py-2 rounded-full text-base font-medium text-center leading-snug flex items-center justify-center transition-smooth hover:text-[#5F252D] aria-[current=page]:bg-[#5F252D] aria-[current=page]:text-[#FFF6E4] aria-[current=page]:hover:text-[#FFF6E4]">
          {t(p.title, p.titleKn)}
        </Link>
      ))}
    </nav>
  );
}

/** +91 98765 43210 */
const phone = (digits: string) => (digits.length === 12 && digits.startsWith("91") ? `+91 ${digits.slice(2, 7)} ${digits.slice(7)}` : `+${digits}`);

const emailLink = (subject: string) => `mailto:${SITE.email}?subject=${encodeURIComponent(subject)}`;

function PolicyPage({ policy }: { policy: Policy }) {
  const { kn, t } = useWords();
  const points = kn ? policy.pointsKn : policy.points;
  const whatsapp = whatsappLink(`Namaskara! I have a question about your ${policy.title.toLowerCase()} policy.`);
  return (
    <main className="w-full max-w-6xl mx-auto px-4 md:px-8 pt-6 md:pt-8 pb-16 md:pb-24 flex flex-col">
      <PageWall slug={policy.slug} title={t(policy.title, policy.titleKn)} text={t(policy.summary, policy.summaryKn)} />
      <Tabs slug={policy.slug} />

      <div className="mt-10 md:mt-14 grid lg:grid-cols-[minmax(0,1fr)_19rem] gap-x-16 gap-y-12 items-start">
        <ol className="border-b border-[#D9CFBF]">
          {points.map((point, i) => (
            <li key={point.heading} className="py-6 md:py-7 border-t border-[#D9CFBF] grid grid-cols-[2.5rem_minmax(0,1fr)] md:grid-cols-[2.5rem_13rem_minmax(0,1fr)] gap-x-4 md:gap-x-6 gap-y-1">
              <span aria-hidden className={`size-10 rounded-full bg-[#EFE5D6] text-[#5F252D] text-lg flex items-center justify-center ${kn ? "font-kannada" : "font-serif-brand"}`}>{i + 1}</span>
              <h2 className={`pt-1.5 text-xl md:text-2xl leading-snug text-[#1D1A17] ${kn ? "font-kannada" : "font-serif-brand"}`}>{point.heading}</h2>
              <p className="col-start-2 md:col-start-3 md:row-start-1 text-base md:text-lg leading-relaxed text-[#3D352E] md:pt-1.5">{point.text}</p>
            </li>
          ))}
        </ol>

        <aside className="lg:sticky lg:top-24 rounded-3xl bg-[#EFE5D6] px-6 py-7 flex flex-col items-start gap-3">
          <h2 className={`text-2xl leading-tight ${kn ? "font-kannada" : "font-serif-brand"}`}>{t("Still not sure?", "ಇನ್ನೂ ಸಂದೇಹವೇ?")}</h2>
          <p className="text-base leading-relaxed text-[#3D352E]">{t("Ask the kitchen and we will explain.", "ಅಡುಗೆಮನೆಗೆ ಕೇಳಿ, ವಿವರಿಸುತ್ತೇವೆ.")}</p>
          {whatsapp
            ? <a href={whatsapp} target="_blank" rel="noopener noreferrer" className={`${maroon} mt-1`}><MessageCircle className="size-5" />{t("Ask on WhatsApp", "ವಾಟ್ಸಾಪ್‌ನಲ್ಲಿ ಕೇಳಿ")}</a>
            : <a href={emailLink(`About your ${policy.title.toLowerCase()} policy`)} className={`${maroon} mt-1`}><Mail className="size-5" />{t("Write to us", "ನಮಗೆ ಬರೆಯಿರಿ")}</a>}
          <Link href="/policies/contact" className="min-h-11 inline-flex items-center gap-1.5 text-[#5F252D] font-medium underline underline-offset-4 decoration-[#5F252D]/35 hover:decoration-[#5F252D]">
            {t("All the ways to reach us", "ನಮ್ಮನ್ನು ತಲುಪುವ ಎಲ್ಲಾ ದಾರಿಗಳು")}
          </Link>
        </aside>
      </div>
    </main>
  );
}

/** Questions people write to us about most, each with where to find the answer. */
const ANSWERS: { q: [string, string]; a: [string, string]; href: string; go: [string, string] }[] = [
  { q: ["Where is my order?", "ನನ್ನ ಆರ್ಡರ್ ಎಲ್ಲಿದೆ?"], a: ["Enter your order number and phone to see where it has reached.", "ಆರ್ಡರ್ ಸಂಖ್ಯೆ ಮತ್ತು ಫೋನ್ ಹಾಕಿ, ಎಲ್ಲಿಗೆ ತಲುಪಿದೆ ನೋಡಿ."], href: "/track", go: ["Track your order", "ಆರ್ಡರ್ ಎಲ್ಲಿದೆ ನೋಡಿ"] },
  { q: ["Something arrived broken", "ಒಡೆದು ಬಂದಿದೆ"], a: ["Send us a photo within 48 hours of delivery and we will send another at no cost.", "ತಲುಪಿದ 48 ಗಂಟೆಗಳಲ್ಲಿ ಫೋಟೋ ಕಳಿಸಿ, ಉಚಿತವಾಗಿ ಇನ್ನೊಂದು ಕಳಿಸುತ್ತೇವೆ."], href: "/policies/refunds", go: ["Returns and refunds", "ಹಿಂತಿರುಗಿಸುವಿಕೆ ಮತ್ತು ಮರುಪಾವತಿ"] },
  { q: ["Cancel an order", "ಆರ್ಡರ್ ರದ್ದು ಮಾಡಬೇಕು"], a: ["Open the order from your account and cancel it before we start packing.", "ನಿಮ್ಮ ಖಾತೆಯಲ್ಲಿ ಆರ್ಡರ್ ತೆರೆದು, ಪ್ಯಾಕ್ ಮಾಡುವ ಮೊದಲು ರದ್ದುಮಾಡಿ."], href: "/account", go: ["Your orders", "ನಿಮ್ಮ ಆರ್ಡರ್‌ಗಳು"] },
  { q: ["Pause my monthly box", "ತಿಂಗಳ ಪೆಟ್ಟಿಗೆ ನಿಲ್ಲಿಸಬೇಕು"], a: ["Pause or cancel it from your account at any time. No more payments are taken.", "ನಿಮ್ಮ ಖಾತೆಯಿಂದ ಯಾವಾಗ ಬೇಕಾದರೂ ವಿರಾಮ ಅಥವಾ ರದ್ದುಮಾಡಿ. ನಂತರ ಹಣ ಕಡಿತವಾಗುವುದಿಲ್ಲ."], href: "/account", go: ["Your account", "ನಿಮ್ಮ ಖಾತೆ"] },
  { q: ["I have an allergy", "ನನಗೆ ಅಲರ್ಜಿ ಇದೆ"], a: ["Our kitchen handles groundnuts and almonds. Ask us before you order.", "ನಮ್ಮ ಅಡುಗೆಮನೆಯಲ್ಲಿ ಶೇಂಗಾ ಮತ್ತು ಬಾದಾಮಿ ಬಳಸುತ್ತೇವೆ. ಆರ್ಡರ್ ಮಾಡುವ ಮೊದಲು ಕೇಳಿ."], href: "/policies/terms", go: ["Terms of sale", "ಮಾರಾಟದ ನಿಯಮಗಳು"] },
  { q: ["What does delivery cost?", "ವಿತರಣೆಗೆ ಎಷ್ಟು?"], a: ["Free on orders of ₹500 or more, ₹49 on smaller orders.", "₹500 ಅಥವಾ ಹೆಚ್ಚಿಗೆ ಉಚಿತ, ಕಡಿಮೆಯ ಆರ್ಡರ್‌ಗಳಿಗೆ ₹49."], href: "/policies/shipping", go: ["Shipping and delivery", "ವಿತರಣಾ ನೀತಿ"] },
];

const KITCHEN = ["Khaadyam Foods", "Hadadi Road, Davangere", "Karnataka 577002"];
const KITCHEN_KN = ["ಖಾದ್ಯಂ ಫುಡ್ಸ್", "ಹದಡಿ ರಸ್ತೆ, ದಾವಣಗೆರೆ", "ಕರ್ನಾಟಕ 577002"];

function ContactPage({ policy }: { policy: Policy }) {
  const { kn, t } = useWords();
  const serif = kn ? "font-kannada" : "font-serif-brand";
  const whatsapp = whatsappLink("Namaskara! I have a question about Khaadyam.");
  const bulk = whatsappLink("Namaskara! We would like Khaadyam for an occasion. Date: , How much we need: ");
  return (
    <main className="w-full max-w-6xl mx-auto px-4 md:px-8 pt-6 md:pt-8 pb-16 md:pb-24 flex flex-col">
      <PageWall slug="contact" title={t("Namaskara. How can we help?", "ನಮಸ್ಕಾರ. ಏನು ಸಹಾಯ ಬೇಕು?")} text={t(policy.summary, policy.summaryKn)}>
        {whatsapp && <a href={whatsapp} target="_blank" rel="noopener noreferrer" className={gold}><MessageCircle className="size-5" />{t("Chat on WhatsApp", "ವಾಟ್ಸಾಪ್‌ನಲ್ಲಿ ಮಾತನಾಡಿ")}</a>}
        <a href={`mailto:${SITE.email}`} className={`${whatsapp ? pale : gold} max-w-full`}><Mail className="size-5 shrink-0" /><span className="truncate">{SITE.email}</span></a>
      </PageWall>
      {whatsapp && <p className="mt-4 px-1 text-base text-[#5A5048]">{t(`WhatsApp ${phone(SITE.whatsapp)}, every day from 8 AM to 8 PM.`, `ವಾಟ್ಸಾಪ್ ${phone(SITE.whatsapp)}, ಪ್ರತಿದಿನ ಬೆಳಗ್ಗೆ 8 ರಿಂದ ರಾತ್ರಿ 8.`)}</p>}

      <section aria-labelledby="answers" className="mt-12 md:mt-16">
        <h2 id="answers" className={`text-3xl md:text-4xl leading-tight ${serif}`}>{t("You may find the answer here", "ಉತ್ತರ ಇಲ್ಲೇ ಇರಬಹುದು")}</h2>
        <ul className="mt-6 grid md:grid-cols-2 gap-x-12 border-b border-[#D9CFBF]">
          {ANSWERS.map(({ q, a, href, go }) => (
            <li key={q[0]} className="py-5 md:py-6 border-t border-[#D9CFBF] flex flex-col items-start gap-1">
              <h3 className={`text-xl md:text-2xl leading-snug ${serif}`}>{t(...q)}</h3>
              <p className="text-base leading-relaxed text-[#3D352E]">{t(...a)}</p>
              <Link href={href} className="min-h-11 inline-flex items-center gap-1.5 text-[#5F252D] font-semibold hover:gap-2.5 transition-all">
                {t(...go)}<ArrowRight className="size-4" />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <div className="mt-12 md:mt-16 grid md:grid-cols-2 gap-5">
        <section className="rounded-3xl bg-[#EFE5D6] px-6 md:px-8 py-7 md:py-9 flex flex-col items-start gap-3">
          <h2 className={`text-2xl md:text-3xl leading-tight ${serif}`}>{t("Weddings and big occasions", "ಮದುವೆ ಮತ್ತು ದೊಡ್ಡ ಸಮಾರಂಭ")}</h2>
          <p className="text-base leading-relaxed text-[#3D352E]">{t("Bulk orders for weddings, festivals and family functions. Tell us the date and how much you need, and we will plan it with you.", "ಮದುವೆ, ಹಬ್ಬ ಮತ್ತು ಮನೆಯ ಸಮಾರಂಭಗಳಿಗೆ ಬಲ್ಕ್ ಆರ್ಡರ್. ದಿನಾಂಕ ಮತ್ತು ಎಷ್ಟು ಬೇಕು ಎಂದು ತಿಳಿಸಿ, ಜೊತೆಗೆ ಯೋಜಿಸೋಣ.")}</p>
          <a href={bulk || emailLink("An order for an occasion")} target={bulk ? "_blank" : undefined} rel={bulk ? "noopener noreferrer" : undefined} className={`${maroon} mt-2`}>
            {t("Plan an occasion", "ಸಮಾರಂಭ ಯೋಜಿಸಿ")}
          </a>
        </section>
        <section className="rounded-3xl border border-[#D9CFBF] px-6 md:px-8 py-7 md:py-9 flex flex-col items-start gap-3">
          <h2 className={`text-2xl md:text-3xl leading-tight ${serif}`}>{t("Our kitchen", "ನಮ್ಮ ಅಡುಗೆಮನೆ")}</h2>
          <address className="not-italic text-lg leading-relaxed">
            {(kn ? KITCHEN_KN : KITCHEN).map((text) => <span key={text} className="block">{text}</span>)}
          </address>
          <p className="text-base leading-relaxed text-[#3D352E]">{t("Every jar is cooked and packed here, in small batches.", "ಪ್ರತಿ ಡಬ್ಬಿಯನ್ನೂ ಇಲ್ಲೇ ಸಣ್ಣ ಪ್ರಮಾಣದಲ್ಲಿ ತಯಾರಿಸಿ ಪ್ಯಾಕ್ ಮಾಡುತ್ತೇವೆ.")}</p>
          <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(KITCHEN.join(", "))}`} target="_blank" rel="noopener noreferrer" className={`${outline} mt-2`}>
            {t("Open in Maps", "ನಕ್ಷೆಯಲ್ಲಿ ನೋಡಿ")}
          </a>
        </section>
      </div>
    </main>
  );
}

export function PolicyView({ slug }: { slug: string }) {
  const policy = POLICIES.find((p) => p.slug === slug)!;
  return slug === "contact" ? <ContactPage policy={policy} /> : <PolicyPage policy={policy} />;
}
