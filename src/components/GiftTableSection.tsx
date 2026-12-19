"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { bowlPicture, seat } from "@/components/ServingPlate";
import { useKhaadyam } from "@/context/KhaadyamContext";
import { Product } from "@/data/catalog";

const PROMISES = [
  ["Written by hand", "Our kitchen team copies your words onto the card in real ink.", "ಕೈಬರಹದ ಕಾರ್ಡ್", "ನಿಮ್ಮ ಮಾತುಗಳನ್ನು ನಮ್ಮ ಅಡುಗೆಮನೆಯವರೇ ಶಾಯಿಯಲ್ಲಿ ಬರೆಯುತ್ತಾರೆ."],
  ["No price inside", "The bill comes to you, never in the box.", "ಒಳಗೆ ಬೆಲೆ ಇರುವುದಿಲ್ಲ", "ಬಿಲ್ ನಿಮಗೆ ಮಾತ್ರ ಬರುತ್ತದೆ, ಪೆಟ್ಟಿಗೆಯಲ್ಲಿ ಇರುವುದಿಲ್ಲ."],
  ["Sealed for the journey", "Each item is packed airtight in its own pouch.", "ಪ್ರಯಾಣಕ್ಕೆ ಸೀಲ್", "ಪ್ರತಿ ಪದಾರ್ಥವೂ ಗಾಳಿಯಾಡದ ಪ್ಯಾಕ್‌ನಲ್ಲಿ ಇರುತ್ತದೆ."],
];
const NOTE_LIMIT = 200;
const ALSO = " | Also: "; // keeps what the customer had already written for the box

/** Choose a meal for the basket, then write on the post card that goes with it. */
export function GiftTableSection() {
  const { addMealToPlate, boxNote, setBoxNote, plateItems, isSoldOut, catalog, lang } = useKhaadyam();
  const kn = lang === "kn";
  const serif = kn ? "font-kannada" : "font-serif-brand";
  const card = useRef<HTMLFormElement>(null);
  const [mealId, setMealId] = useState("festival-table");
  const [to, setTo] = useState("");
  const [town, setTown] = useState("");
  const [note, setNote] = useState("");
  const [from, setFrom] = useState("");
  const [addedMeal, setAddedMeal] = useState("");
  const [postmark, setPostmark] = useState(""); // the day it was posted, until the card changes
  const [error, setError] = useState("");

  const meals = catalog.meals.slice(0, 4);
  const meal = meals.find((m) => m.id === mealId) ?? meals[0];
  if (!meal) return null;
  const items = meal.includedProductIds.map(catalog.getProduct).filter((p): p is Product => Boolean(p));
  const soldOut = meal.includedProductIds.some(isSoldOut);
  const inPlate = addedMeal === meal.id && items.every((item) => plateItems.some((line) => line.product.id === item.id));

  const write = (set: (value: string) => void) => (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    set(event.target.value);
    setPostmark("");
    setError("");
  };

  const post = (event: React.FormEvent) => {
    event.preventDefault();
    const empty = [["to", to], ["note", note], ["from", from]].find(([, value]) => !value.trim());
    if (empty) {
      setError(kn ? "ಸಂದೇಶ ಮತ್ತು ಎರಡೂ ಹೆಸರುಗಳನ್ನು ಬರೆಯಿರಿ." : "Please write a message and both names.");
      card.current?.querySelector<HTMLElement>(`[name="${empty[0]}"]`)?.focus();
      return;
    }
    const line = (text: string) => text.trim().replace(/\s+/g, " ");
    const also = boxNote.startsWith("GIFT (") ? boxNote.split(ALSO)[1] : boxNote;
    setBoxNote(`GIFT (${meal.title}) | To: ${line(to)}${town.trim() ? `, ${line(town)}` : ""} | Note: ${line(note)} | From: ${line(from)}${also ? ALSO + also : ""}`.slice(0, 500));
    setPostmark(new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }).toUpperCase());
    if (inPlate) return;
    setAddedMeal(meal.id);
    // Let the postmark land before the plate opens over the card.
    setTimeout(() => addMealToPlate(meal), 1000);
  };

  const ink = "font-handwriting text-[#1E3A8A] bg-transparent focus:outline-hidden placeholder:text-[#1E3A8A]/65";
  const addressLine = `${ink} w-full h-12 text-[1.7rem] border-b border-[#7E2F1D]/45 focus:border-[#1E3A8A]`;
  const left = NOTE_LIMIT - note.length;

  return (
    <section id="gift" className="scroll-mt-20 overflow-clip bg-[#FAF9F5] text-[#1D1A17]">
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-14 md:py-24 flex flex-col gap-8 md:gap-12">
        <div className="max-w-2xl flex flex-col gap-3">
          <h2 className={`text-4xl md:text-6xl ${serif}`}>{kn ? "ಬಡಿಸಿ ಕಳಿಸಿ" : "Gift a basket"}</h2>
          <p className="text-base md:text-lg leading-relaxed">
            {kn
              ? "ದೂರದಲ್ಲಿರುವ ಆಪ್ತರಿಗೆ ಒಂದು ಊಟ ಆರಿಸಿ, ಜೊತೆಗೆ ಅಂಚೆ ಕಾರ್ಡ್ ಬರೆಯಿರಿ."
              : "For someone far from home. Choose a meal, then write the post card that goes with it."}
          </p>
        </div>

        <div role="group" aria-label={kn ? "ಊಟ ಆರಿಸಿ" : "Choose a meal"} className="grid grid-cols-2 lg:grid-cols-4 gap-2 md:gap-3">
          {meals.map((option) => (
            <button
              key={option.id} type="button" aria-pressed={option.id === meal.id}
              onClick={() => { setMealId(option.id); setPostmark(""); setError(""); }}
              className={`min-h-16 px-4 py-2.5 rounded-2xl text-left leading-tight cursor-pointer transition-smooth ${option.id === meal.id ? "bg-[#5F252D] text-[#FFF6E4]" : "bg-[#EFE5D6] hover:bg-[#E5D8C4]"}`}
            >
              <span className="block text-base font-semibold">{kn ? option.kannadaTitle : option.title}</span>
              <span className="block text-sm mt-0.5">₹{option.price}</span>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-[minmax(0,1fr)] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-8 lg:gap-12 items-center">
          <div className="flex flex-col gap-5 max-md:gap-4">
            <div className="relative aspect-square -my-[5%] max-w-xl max-md:max-w-[min(18rem,80%)] w-full mx-auto">
              <Image src="/thali/basket.webp" alt="" fill sizes="(min-width: 1024px) 500px, 100vw" />
              <ul key={meal.id}>
                {items.map((item, i) => {
                  const size = items.length > 3 ? 27 : 30;
                  return (
                    <li key={item.id} className="serve absolute aspect-square" style={{ ...seat(i, items.length, items.length > 3 ? 18.6 : 17), width: `${size}%`, margin: `-${size / 2}% 0 0 -${size / 2}%`, animationDelay: `${i * 90}ms` }}>
                      <span className="absolute -inset-[17%]">
                        <Image src={bowlPicture(item)} alt="" fill sizes="(min-width: 1024px) 200px, 40vw" />
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="flex flex-col gap-2">
              <p className="text-base md:text-lg font-medium leading-relaxed max-md:text-center">
                {items.map((item) => `${kn ? item.kannadaTitle : item.title} ${item.variants[0].weight}`).join(", ")}
              </p>
              <p className="text-sm max-md:text-center max-md:text-[#5A5048]">
                {kn ? "ಇದು ಚಿತ್ರಣ, ಫೋಟೋ ಅಲ್ಲ. ಉಡುಗೊರೆ ಪೆಟ್ಟಿಗೆಯಲ್ಲಿ ಬರುತ್ತದೆ." : "This is an illustration, not a photo. The gift travels in a box."}
              </p>
            </div>
          </div>

          <form ref={card} onSubmit={post} noValidate className="flex flex-col gap-6">
            <div data-reveal="post" className="relative lg:rotate-[0.6deg]">
              <div className="relative bg-[#F8EBCB] bg-[radial-gradient(120%_100%_at_20%_0%,rgba(255,255,255,0.55),transparent_60%)] rounded-[3px] shadow-[0_1px_0_#FFFBEF_inset,0_2px_3px_rgba(60,25,0,0.3),0_22px_40px_-12px_rgba(60,25,0,0.55)] p-5 md:p-7 grid md:grid-cols-2">
                {/* The message */}
                <div className="order-2 md:order-1 flex flex-col pt-5 md:pt-0 md:pr-7 border-t md:border-t-0 md:border-r border-[#7E2F1D]/45">
                  <p className={`${ink} text-[1.7rem] h-10 truncate`}>{kn ? "ಪ್ರೀತಿಯ" : "Dear"} {to.trim() || "…"},</p>
                  <textarea
                    name="note" value={note} onChange={write(setNote)} maxLength={NOTE_LIMIT} rows={7}
                    aria-label={kn ? "ನಿಮ್ಮ ಸಂದೇಶ" : "Your message"}
                    placeholder={kn ? "ನಿಮ್ಮ ಸಂದೇಶ ಇಲ್ಲಿ ಬರೆಯಿರಿ…" : "Write your message here…"}
                    className={`${ink} block w-full resize-none text-[1.55rem] leading-[2.3rem] bg-[linear-gradient(transparent_calc(2.3rem-1px),rgba(126,47,29,0.28)_calc(2.3rem-1px))] bg-[length:100%_2.3rem] bg-local`}
                  />
                  <p className="h-5 text-sm text-right text-[#7E2F1D]" aria-live="polite">
                    {left <= 40 && (kn ? `ಇನ್ನು ${left} ಅಕ್ಷರ` : `${left} left`)}
                  </p>
                  <label className="flex items-baseline gap-2 mt-1">
                    <span className={`${ink} text-[1.55rem] shrink-0`}>{kn ? "ಪ್ರೀತಿಯಿಂದ," : "With love,"}</span>
                    <input name="from" value={from} onChange={write(setFrom)} maxLength={50} autoComplete="name" aria-label={kn ? "ನಿಮ್ಮ ಹೆಸರು" : "Your name"} placeholder={kn ? "ನಿಮ್ಮ ಹೆಸರು" : "your name"} className={addressLine} />
                  </label>
                </div>

                {/* The address */}
                <div className="order-1 md:order-2 flex flex-col justify-between gap-5 max-md:gap-2 pb-6 max-md:pb-5 md:pb-0 md:pl-7">
                  <div className="flex justify-between gap-3">
                    <p className="text-[#7E2F1D] leading-tight">
                      <span className="block font-kannada text-lg font-semibold">ಅಂಚೆ ಕಾರ್ಡ್</span>
                      <span className="block font-serif-brand text-2xl tracking-wide">POST CARD</span>
                    </p>
                    <div className="relative shrink-0">
                      <Stamp product={items[0]} />
                      {postmark && <Postmark date={postmark} />}
                    </div>
                  </div>
                  <div className="flex flex-col gap-2 md:pb-12">
                    <label className="flex items-baseline gap-3">
                      <span className="text-base text-[#7E2F1D] shrink-0">{kn ? "ಗೆ" : "To"}</span>
                      <input name="to" value={to} onChange={write(setTo)} maxLength={50} autoComplete="off" aria-label={kn ? "ಅವರ ಹೆಸರು" : "Their name"} placeholder={kn ? "ಅವರ ಹೆಸರು" : "their name"} className={addressLine} />
                    </label>
                    <input name="town" value={town} onChange={write(setTown)} maxLength={50} autoComplete="off" aria-label={kn ? "ಅವರ ಊರು" : "Their town"} placeholder={kn ? "ಅವರ ಊರು" : "their town"} className={addressLine} />
                    <p className="text-sm text-[#6B3A28] mt-1">{kn ? "ಪೂರ್ತಿ ವಿಳಾಸವನ್ನು ಚೆಕೌಟ್‌ನಲ್ಲಿ ಕೇಳುತ್ತೇವೆ." : "We ask for the full address at checkout."}</p>
                  </div>
                </div>
              </div>
              <Image src="/thali/pen.webp" alt="" width={220} height={770} className="hidden lg:block absolute -right-7 -bottom-24 w-[4.6rem] h-auto rotate-[62deg] pointer-events-none drop-shadow-[0_10px_7px_rgba(60,25,0,0.45)]" />
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-5">
              {postmark ? (
                <p role="status" className="text-base md:text-lg font-semibold leading-relaxed min-h-14 flex flex-wrap items-center gap-x-3">
                  {kn ? "ಉಡುಗೊರೆ ನಿಮ್ಮ ತಟ್ಟೆಯಲ್ಲಿದೆ." : "Your gift is in your plate."}
                  <Link href="/checkout" className="min-h-11 inline-flex items-center text-[#5F252D] underline underline-offset-4">{kn ? "ಅವರ ವಿಳಾಸ ಬರೆಯಿರಿ" : "Add their address"}</Link>
                </p>
              ) : (
                <button type="submit" disabled={soldOut} className="h-14 px-8 rounded-full bg-[#5F252D] hover:bg-[#461920] disabled:opacity-60 text-[#FFF6E4] text-base md:text-lg font-semibold transition-smooth cursor-pointer disabled:cursor-not-allowed">
                  {soldOut ? (kn ? "ಕೆಲವು ಪದಾರ್ಥ ಖಾಲಿಯಾಗಿದೆ" : "Some items are sold out")
                    : inPlate ? (kn ? "ಕಾರ್ಡ್ ಬದಲಿಸಿ" : "Save the new card")
                    : kn ? `ಈ ಉಡುಗೊರೆ ಕಳಿಸಿ · ₹${meal.price}` : `Send this gift · ₹${meal.price}`}
                </button>
              )}
              {error && <p role="alert" className="text-base font-semibold text-[#A23B1C]">{error}</p>}
            </div>
          </form>
        </div>

        <ul className="grid md:grid-cols-3 gap-5 md:gap-8 pt-8 md:pt-10 border-t border-[#5F252D]/20">
          {PROMISES.map(([title, text, titleKn, textKn]) => (
            <li key={title}>
              <h3 className={`text-xl md:text-2xl ${serif}`}>{kn ? titleKn : title}</h3>
              <p className="text-base leading-relaxed mt-1">{kn ? textKn : text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** A postage stamp with the first dish of the meal on it. */
function Stamp({ product }: { product: Product }) {
  return (
    <span aria-hidden className="relative block w-24 h-30">
      <span className="absolute inset-0 drop-shadow-[0_1px_1px_rgba(60,25,0,0.45)]">
        <span className="stamp block h-full bg-[#FFFDF6]" />
      </span>
      <span className="absolute inset-2 overflow-hidden bg-[#1F6A5E] text-[#FFF6E4] text-center">
        <span className="absolute inset-x-0 -top-0.5 aspect-square">
          <Image src={bowlPicture(product)} alt="" fill sizes="96px" />
        </span>
        <span className="absolute inset-x-0 bottom-1.5 font-kannada text-sm font-semibold leading-none">ಖಾದ್ಯಂ</span>
      </span>
    </span>
  );
}

/** Lands on the stamp when the gift is added. */
function Postmark({ date }: { date: string }) {
  return (
    <svg aria-hidden viewBox="0 0 190 100" className="postmark absolute -left-11 top-13 w-36 text-[#2B2A33] pointer-events-none">
      <g fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="50" cy="50" r="46" />
        <circle cx="50" cy="50" r="29" strokeWidth="1.4" />
        {[26, 42, 58, 74].map((y) => <path key={y} d={`M99 ${y}q11 -9 22 0t22 0t22 0t22 0`} />)}
      </g>
      <path id="postmark-ring" d="M50 50m-34 0a34 34 0 1 1 68 0a34 34 0 1 1 -68 0" fill="none" />
      <g fill="currentColor" fontWeight="700" textAnchor="middle">
        <text fontSize="10.5" letterSpacing="1.2"><textPath href="#postmark-ring" startOffset="25%">DAVANGERE</textPath></text>
        <text fontSize="10.5" letterSpacing="1.2"><textPath href="#postmark-ring" startOffset="75%">KHAADYAM</textPath></text>
        <text x="50" y="48" fontSize="12">{date.split(" ").slice(0, 2).join(" ")}</text>
        <text x="50" y="62" fontSize="12">{date.split(" ")[2]}</text>
      </g>
    </svg>
  );
}
