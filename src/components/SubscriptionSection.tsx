"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Minus, Plus, Trash2 } from "lucide-react";
import React, { useState } from "react";
import { PictureNote } from "@/components/ProductPhoto";
import { bowlPicture } from "@/components/ServingPlate";
import { useToast } from "@/components/Toast";
import { useKhaadyam } from "@/context/KhaadyamContext";
import { linesForProducts, Product } from "@/data/catalog";
import { GIFTS } from "@/data/gifts";
import { quoteSubscription, ResolvedLine, Tenure, TENURE_DISCOUNT } from "@/lib/pricing";

const QUICK_ADD = ["bengal-gram-chatnipudi", "sambar-powder", "puliogare-mixture", "mango-pickle", "rice-papad", "chakkuli", "badam-powder"];

const WAYS = [
  ["custom", "Pick your own", "ನಿಮ್ಮದೇ ಪಟ್ಟಿ"],
  ["box", "Amma's boxes", "ಅಮ್ಮನ ಪೆಟ್ಟಿಗೆ"],
  ["family", "One family", "ಒಂದು ವಿಭಾಗ"],
] as const;

const TENURES: [Tenure, string][] = [[6, "೬"], [9, "೯"], [12, "೧೨"]];

/** The box as it will be packed: choose what goes in, for how long, and see one monthly price. */
export function SubscriptionSection() {
  const { customList, updateCustomListQuantity, addToCustomList, subscriptionTenure: tenure, setSubscriptionTenure, isSoldOut, catalog, lang } = useKhaadyam();
  const [way, setWay] = useState<(typeof WAYS)[number][0]>("custom");
  const [boxId, setBoxId] = useState(catalog.boxes[0]?.id);
  const [familyId, setFamilyId] = useState(catalog.families[0]?.family.id);
  const [toast, showToast] = useToast();
  const kn = lang === "kn";
  const serif = kn ? "font-kannada" : "font-serif-brand";
  const name = (p: Product) => (kn ? p.kannadaTitle : p.title);

  const packed = (productIds: string[]) => catalog.resolve(linesForProducts(productIds));
  const ready =
    way === "box"
      ? catalog.boxes.map((b) => ({ id: b.id, title: kn ? b.kannadaTitle : b.title, text: kn ? b.kannadaDescription : b.description, lines: packed(b.includedProductIds) }))
      : catalog.families.map(({ family: f, productIds }) => ({ id: f.id, title: kn ? f.kannadaName : f.name, text: "", lines: packed(productIds) }));
  const chosenId = way === "box" ? boxId : familyId;
  const lines: ResolvedLine[] = way === "custom" ? customList : (ready.find((r) => r.id === chosenId)?.lines ?? []);
  const quote = quoteSubscription(lines, tenure);
  const soldOut = lines.some((l) => isSoldOut(l.product.id));
  const extras = QUICK_ADD.map((id) => catalog.getProduct(id)).filter((p): p is Product => !!p && !p.soldOut && !customList.some((l) => l.product.id === p.id));

  return (
    <section id="subscribe" className="w-full py-16 md:py-24 px-4 md:px-8 bg-[#EFE5D6] text-[#1D1A17]">
      {toast}
      <div className="max-w-7xl mx-auto flex flex-col gap-10 md:gap-14">
        <div className="flex flex-col gap-3 max-w-4xl">
          <h2 className={`text-4xl md:text-6xl ${serif} ${kn ? "leading-tight" : ""}`}>{kn ? "ಪ್ರತಿ ತಿಂಗಳೂ ಬಡಿಸ್ತೀನಿ" : "Every month, we serve you."}</h2>
          <p className="text-base md:text-lg leading-relaxed max-w-2xl">
            {kn
              ? "ಏನು ಬರಬೇಕು ಮತ್ತು ಎಷ್ಟು ಕಾಲ ಎಂದು ಆರಿಸಿ. ಮರುಆರ್ಡರ್ ಮಾಡುವ ಚಿಂತೆಯೇ ಇಲ್ಲದೆ ತಾಜಾ ಪೆಟ್ಟಿಗೆ ನಿಮ್ಮ ಮನೆಗೆ ತಲುಪುತ್ತದೆ."
              : "Choose what comes and for how long. A freshly packed box arrives each month, and you never have to re-order."}
          </p>
        </div>

        <div className="grid grid-cols-[minmax(0,1fr)] lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] gap-6 lg:gap-12 items-start">
          <div data-reveal className="-mx-3 md:mx-0 flex flex-col gap-2 lg:sticky lg:top-28">
            <Crate lines={lines} empty={kn ? "ಪೆಟ್ಟಿಗೆ ಖಾಲಿಯಿದೆ. ಏನು ಹಾಕಲಿ?" : "The box is empty. What shall we pack?"} />
            <PictureNote products={lines.map((l) => l.product)} className="text-center" />
          </div>

          <div className="rounded-3xl bg-[#FBF8F2] p-5 md:p-7 flex flex-col gap-6">
            <div className="grid grid-cols-3 p-1 rounded-full bg-[#EBE0CC]">
              {WAYS.map(([id, label, labelKn]) => (
                <button key={id} type="button" aria-pressed={way === id} onClick={() => setWay(id)}
                  className={`h-11 rounded-full text-[13px] max-md:text-sm max-md:leading-tight max-md:px-1 sm:text-sm font-semibold transition-smooth cursor-pointer ${way === id ? "bg-[#5F252D] text-[#FFF6E4]" : "text-[#4A4038] hover:text-[#1D1A17]"}`}>
                  {kn ? labelKn : label}
                </button>
              ))}
            </div>

            {way === "custom" ? (
              <div className="flex flex-col gap-4">
                {customList.length > 0 && (
                  <ul className="divide-y divide-[#E2D6C0]">
                    {customList.map(({ product, variant, quantity }) => (
                      <li key={variant.id} className="py-2.5 first:pt-0 flex items-center gap-3">
                        <div className="flex-1 min-w-0">
                          <p className={`text-base md:text-lg leading-snug ${serif}`}>{name(product)}</p>
                          <p className="text-sm text-[#5A5048]">
                            {variant.weight} · ₹{variant.price}
                            {isSoldOut(product.id) && <strong className="text-[#A23B1C]"> · {kn ? "ಖಾಲಿಯಾಗಿದೆ" : "Sold out"}</strong>}
                          </p>
                        </div>
                        <div className="flex items-center rounded-full bg-[#EBE0CC]">
                          <button type="button" aria-label={quantity === 1 ? `Remove ${product.title}` : `One less ${product.title}`} onClick={() => updateCustomListQuantity(variant.id, quantity - 1)} className="w-11 h-11 flex items-center justify-center cursor-pointer hover:text-[#8E2A1C]">
                            {quantity === 1 ? <Trash2 className="w-4 h-4" /> : <Minus className="w-4 h-4" />}
                          </button>
                          <span className="w-5 text-center font-semibold">{quantity}</span>
                          <button type="button" aria-label={`One more ${product.title}`} onClick={() => updateCustomListQuantity(variant.id, quantity + 1)} className="w-11 h-11 flex items-center justify-center cursor-pointer hover:text-[#8E2A1C]">
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
                <div className="flex flex-col gap-2">
                  <div className="flex items-baseline justify-between gap-3 text-sm">
                    <span className="font-semibold max-md:text-base">{kn ? "ಇನ್ನಷ್ಟು ಸೇರಿಸಿ" : "Add more"}</span>
                    <Link href="/pantry" className="max-md:min-h-11 max-md:flex max-md:items-center max-md:text-base text-[#5F252D] font-medium underline underline-offset-4">{kn ? "ಎಲ್ಲಾ ಪದಾರ್ಥಗಳು" : "See everything"}</Link>
                  </div>
                  {/* A sideways row on wide screens; on phones the first four in two columns */}
                  <div className="flex gap-2 overflow-x-auto scrollbar-none -mx-5 px-5 md:-mx-7 md:px-7 max-md:grid max-md:grid-cols-2 max-md:overflow-visible max-md:mx-0 max-md:px-0">
                    {extras.map((p, i) => (
                      <button key={p.id} type="button"
                        onClick={() => {
                          addToCustomList(p, p.variants[0]);
                          showToast(kn ? `${p.kannadaTitle} ಪಟ್ಟಿಗೆ ಸೇರಿಸಲಾಗಿದೆ!` : `Added ${p.title} to your monthly list`);
                        }}
                        className={`shrink-0 h-12 pl-1.5 pr-4 rounded-full border border-[#D5C6A8] hover:bg-[#EBE0CC] text-sm font-medium whitespace-nowrap flex items-center gap-2 cursor-pointer transition-smooth max-md:relative max-md:min-w-0 max-md:h-auto max-md:min-h-14 max-md:py-1.5 max-md:pr-3 max-md:gap-1.5 max-md:rounded-2xl max-md:whitespace-normal max-md:text-left max-md:leading-tight ${i >= 4 ? "max-md:hidden" : ""}`}>
                        <span className="relative w-9 h-9 max-md:w-8 max-md:h-8 shrink-0 rounded-full overflow-hidden"><Image src={bowlPicture(p)} alt="" fill sizes="54px" className="scale-[1.45]" /></span>
                        {name(p)} <Plus className="w-3.5 h-3.5 shrink-0 max-md:absolute max-md:left-5 max-md:bottom-1.5 max-md:size-4.5 max-md:p-0.5 max-md:rounded-full max-md:bg-[#5F252D] max-md:text-[#FFF6E4]" />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className={`grid gap-2 ${way === "family" ? "grid-cols-2" : ""}`}>
                {ready.map((r) => {
                  const on = r.id === chosenId;
                  return (
                    <button key={r.id} type="button" aria-pressed={on} onClick={() => (way === "box" ? setBoxId(r.id) : setFamilyId(r.id))}
                      className={`text-left rounded-2xl border-2 px-4 py-3 cursor-pointer transition-smooth ${on ? "border-[#5F252D] bg-white" : "border-[#E2D6C0] hover:border-[#B9A67F]"}`}>
                      <span className={`flex justify-between gap-x-3 ${way === "family" ? "flex-col" : "items-baseline"}`}>
                        <span className={`leading-snug ${way === "family" ? "text-base md:text-lg" : "text-xl"} ${serif}`}>{r.title}</span>
                        <span className="text-sm whitespace-nowrap"><strong>₹{quoteSubscription(r.lines, tenure).total}</strong> {kn ? "/ ತಿಂಗಳು" : "a month"}</span>
                      </span>
                      {r.text && <span className="block mt-1 text-sm text-[#5A5048]">{r.text}</span>}
                      {on && way === "box" && <span className="block mt-2 text-sm">{r.lines.map((l) => `${name(l.product)} ${l.variant.weight}`).join(", ")}</span>}
                    </button>
                  );
                })}
              </div>
            )}

            <div className="flex flex-col gap-2 pt-5 border-t border-[#E2D6C0]">
              <p className="text-sm font-semibold">{kn ? "ಎಷ್ಟು ಕಾಲ?" : "For how long?"}</p>
              <div className="grid grid-cols-3 gap-2">
                {TENURES.map(([months, monthsKn]) => {
                  const on = months === tenure;
                  const saving = TENURE_DISCOUNT[months] * 100;
                  return (
                    <button key={months} type="button" aria-pressed={on} onClick={() => setSubscriptionTenure(months)}
                      className={`rounded-2xl border-2 py-2.5 max-md:px-1 max-md:leading-tight cursor-pointer transition-smooth ${on ? "border-[#5F252D] bg-white" : "border-[#E2D6C0] hover:border-[#B9A67F]"}`}>
                      <span className="block text-base font-semibold">{kn ? `${monthsKn} ತಿಂಗಳು` : `${months} months`}</span>
                      <span className="block text-sm text-[#4B5E2E] max-md:mt-0.5">{saving ? (kn ? `${saving}% ಉಳಿತಾಯ` : `Save ${saving}%`) : <span className="text-[#5A5048]">{kn ? "ಪೂರ್ಣ ಬೆಲೆ" : "Full price"}</span>}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col gap-3" aria-live="polite">
              <p className={`text-5xl text-[#5F252D] ${serif}`}>
                ₹{quote.total} <span className="font-sans text-base text-[#5A5048]">{kn ? "/ ತಿಂಗಳು" : "a month"}</span>
              </p>
              {lines.length > 0 && (
                <p className="text-sm text-[#5A5048]">
                  {kn ? "ಪ್ಯಾಕ್‌ಗಳು" : "Packs"} ₹{quote.subtotal}
                  {quote.discount > 0 && <> · {kn ? "ಉಳಿತಾಯ" : "you save"} ₹{quote.discount}</>}
                  {" · "}{quote.delivery ? `${kn ? "ವಿತರಣೆ" : "delivery"} ₹${quote.delivery} (${kn ? "₹500 ರಿಂದ ಉಚಿತ" : "free from ₹500"})` : kn ? "ಉಚಿತ ವಿತರಣೆ" : "free delivery"}
                </p>
              )}
              {lines.length > 0 && !soldOut ? (
                <Link href={`/checkout?plan=${way === "custom" ? "custom" : `${way}:${chosenId}`}`} className="group h-14 rounded-full bg-[#5F252D] hover:bg-[#461920] text-[#FFF6E4] text-base font-semibold transition-smooth flex items-center justify-center gap-2">
                  {kn ? "ತಿಂಗಳ ಪೆಟ್ಟಿಗೆ ಪ್ರಾರಂಭಿಸಿ" : "Start my monthly box"}
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </Link>
              ) : (
                <p className="h-14 rounded-full bg-[#EBE0CC] text-sm font-medium flex items-center justify-center text-center px-4">
                  {!lines.length
                    ? kn ? "ಮೊದಲು ಪದಾರ್ಥ ಸೇರಿಸಿ." : "Add something to begin."
                    : way === "custom"
                    ? kn ? "ಖಾಲಿಯಾದ ಪದಾರ್ಥಗಳನ್ನು ತೆಗೆಯಿರಿ." : "Remove the sold-out items to continue."
                    : kn ? "ಕೆಲವು ಪದಾರ್ಥ ಖಾಲಿಯಾಗಿದೆ" : "Some items are sold out"}
                </p>
              )}
              <p className="text-sm text-center text-[#5A5048]">
                {kn ? "ಯಾವಾಗ ಬೇಕಾದರೂ ವಿರಾಮಗೊಳಿಸಿ ಅಥವಾ ರದ್ದುಮಾಡಿ. ನಮಗೆ ಸಂದೇಶ ಕಳಿಸಿದರೆ ಸಾಕು." : "Pause or cancel any time. Just message us."}
              </p>
            </div>
          </div>
        </div>

        <Gifts />
      </div>
    </section>
  );
}

/** The gifts that come with the boxes, each in an arched niche like those in the walls of old homes. */
function Gifts() {
  const { subscriptionTenure: tenure, setSubscriptionTenure, lang } = useKhaadyam();
  const kn = lang === "kn";
  const serif = kn ? "font-kannada" : "font-serif-brand";
  const count = GIFTS.filter((gift) => tenure >= gift.month).length;
  return (
    <div data-reveal className="wall rounded-3xl overflow-hidden text-[#FFF6E4]" style={{ "--wall": "#742C35", "--grain": 0.26, "--shade": 0.18 } as React.CSSProperties}>
      <div aria-hidden className="relative z-10 h-14 lg:h-16 bg-[url(/thali/garland.webp)] bg-repeat-x bg-top bg-[length:auto_100%] drop-shadow-[0_8px_7px_rgba(30,5,8,0.45)]" />
      <div className="relative z-10 px-4 md:px-8 pt-3 lg:pt-2 pb-5 lg:pb-7 grid xl:grid-cols-[minmax(0,3fr)_minmax(0,10fr)] gap-5 xl:gap-10 items-center">
        <div className="flex flex-col gap-1">
          <h3 className={`text-2xl md:text-3xl leading-tight ${serif}`}>{kn ? "ಜೊತೆಗೆ ಉಡುಗೊರೆಗಳು" : "And a gift along the way"}</h3>
          <p className="text-base" aria-live="polite">
            {kn ? `${TENURES.find(([months]) => months === tenure)?.[1]} ತಿಂಗಳ ಪೆಟ್ಟಿಗೆಯ ಜೊತೆ ${["", "೧ ಉಡುಗೊರೆ", "೨ ಉಡುಗೊರೆಗಳು", "೩ ಉಡುಗೊರೆಗಳು"][count]}.` : `Your ${tenure}-month box comes with ${count === 1 ? "a gift" : `${count} gifts`}.`}
          </p>
        </div>
        <ul className="grid grid-cols-3 gap-4 lg:gap-6">
          {GIFTS.map((gift) => {
            const included = tenure >= gift.month;
            return (
              <li key={gift.month} className="flex flex-col lg:flex-row items-center gap-3 lg:gap-4">
                <div className="relative shrink-0 w-full max-w-32 lg:w-30 aspect-[5/6] rounded-t-full rounded-b-lg overflow-hidden border-2 border-[#FFF6E4]/85 outline-2 outline-dotted outline-offset-3 outline-[#FFF6E4]/60 bg-[radial-gradient(90%_70%_at_50%_75%,#FBF1DC,#E3CFA8)] shadow-[inset_0_16px_26px_-6px_rgba(70,25,10,0.6)]">
                  <Image src={`/thali/gift-${gift.picture}.webp`} alt="" width={640} height={640} sizes="150px" className={`absolute inset-x-0 bottom-[2%] w-full h-auto scale-110 transition-[opacity,filter] duration-500 ${included ? "" : "opacity-50 grayscale"}`} />
                </div>
                <div className="text-center lg:text-left">
                  <p className="text-sm md:text-base text-[#FFCF70] font-semibold">{kn ? `${gift.kn}ನೇ ಪೆಟ್ಟಿಗೆ` : `Box ${gift.month}`}</p>
                  <p className={`text-base md:text-xl leading-tight ${serif}`}>{kn ? gift.titleKn : gift.title}</p>
                  {!included && (
                    <button type="button" onClick={() => setSubscriptionTenure(gift.month)} className="min-h-11 lg:min-h-8 lg:text-left text-sm md:text-base leading-tight font-medium text-[#FFCF70] underline underline-offset-4 cursor-pointer">
                      {kn ? `${gift.kn} ತಿಂಗಳು ಆರಿಸಿ` : `Choose ${gift.month} months`}
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

/** An open wooden box, seen from above, with a bowl for each item. */
export function Crate({ lines, empty }: { lines: ResolvedLine[]; empty: string }) {
  // As many columns as make the bowls largest in a box about 4 wide by 3 tall.
  const count = Math.max(lines.length, 1);
  const fit = (cols: number) => Math.min(4 / cols, 3 / Math.ceil(count / cols));
  const columns = Array.from({ length: count }, (_, i) => i + 1).reduce((best, cols) => (fit(cols) > fit(best) ? cols : best), 1);
  const size = Math.min(fit(columns), 1.75); // in quarters of the box width
  return (
    <div className="relative aspect-[89/69]">
      <Image src="/thali/crate.webp" alt="" fill sizes="(min-width: 1024px) 720px, 100vw" />
      <ul className="absolute inset-x-[9%] inset-y-[11.5%] flex flex-wrap justify-center content-center">
        {lines.map(({ product, variant, quantity }) => (
          <li key={variant.id} className="serve relative aspect-square" style={{ width: `${(size * 25).toFixed(2)}%` }}>
            <span className="absolute -inset-[17%]">
              <Image src={bowlPicture(product)} alt={product.title} fill sizes="(min-width: 1024px) 300px, 50vw" />
            </span>
            {quantity > 1 && (
              <span className="absolute right-[4%] top-[4%] min-w-8 h-8 px-2 rounded-full bg-[#5F252D] text-[#FFF6E4] text-sm font-semibold flex items-center justify-center">×{quantity}</span>
            )}
          </li>
        ))}
      </ul>
      {!lines.length && <p className="absolute inset-0 flex items-center justify-center text-[#4A3A24] text-lg md:text-2xl font-medium text-center px-16">{empty}</p>}
    </div>
  );
}
