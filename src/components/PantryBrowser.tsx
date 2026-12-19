"use client";

import Image from "next/image";
import Link from "next/link";
import { CalendarDays, ChevronDown, Search, X } from "lucide-react";
import React, { useEffect, useRef, useState } from "react";
import { ProductCard } from "@/components/ProductCard";
import { PictureNote } from "@/components/ProductPhoto";
import { onScroll } from "@/components/ScrollEffects";
import { useToast } from "@/components/Toast";
import { useKhaadyam } from "@/context/KhaadyamContext";
import { FOOD_FAMILIES, FoodFamily, Product } from "@/data/catalog";

const matches = (product: Product, query: string) =>
  [product.title, product.kannadaTitle, product.tagline, product.ingredients, ...FOOD_FAMILIES.filter((f) => f.id === product.familyId).flatMap((f) => [f.name, f.kannadaName])]
    .some((text) => text?.toLowerCase().includes(query));

/** Every product in one grid. A maroon tile starts each family, so families run on without empty places between them. */
export function PantryBrowser() {
  const { customList, monthlyAmount, catalog, lang } = useKhaadyam();
  const kn = lang === "kn";
  const serif = kn ? "font-kannada" : "font-serif-brand";
  const [search, setSearch] = useState("");
  const [current, setCurrent] = useState(""); // the family now being read, or "" at the top of the page
  const [picking, setPicking] = useState(false); // phones: the bowls of every family, opened from the bar
  const [toast, showToast] = useToast();
  const input = useRef<HTMLInputElement>(null);
  const chips = useRef<HTMLDivElement>(null);

  const query = search.trim().toLowerCase();
  const found = query ? catalog.products.filter((product) => matches(product, query)) : catalog.products;
  const monthlyItems = customList.reduce((sum, item) => sum + item.quantity, 0);

  useEffect(
    () =>
      onScroll(() => {
        const passed = FOOD_FAMILIES.filter((family) => (document.getElementById(family.id)?.getBoundingClientRect().top ?? Infinity) < 260);
        setCurrent(passed.at(-1)?.id ?? "");
        if (!passed.length) setPicking(false); // back at the top the bar goes away, and the bowls with it
      }),
    []
  );

  // Keep the current family's name in view on narrow screens.
  useEffect(() => {
    const row = chips.current;
    const chip = row?.querySelector<HTMLElement>('[aria-current="true"]');
    if (row && chip) row.scrollTo({ left: chip.offsetLeft - row.clientWidth / 2 + chip.clientWidth / 2, behavior: "smooth" });
  }, [current]);

  const goTo = (familyId: string) => {
    setPicking(false);
    setSearch("");
    // After a cleared search has put the families back
    requestAnimationFrame(() => document.getElementById(familyId)?.scrollIntoView({ behavior: "smooth" }));
  };

  // Escape closes the bowls.
  useEffect(() => {
    if (!picking) return;
    const close = (event: KeyboardEvent) => event.key === "Escape" && setPicking(false);
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [picking]);

  const currentFamily = FOOD_FAMILIES.find((family) => family.id === current);

  const searchAgain = () => {
    setPicking(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
    input.current?.focus({ preventScroll: true });
  };

  return (
    <div className="flex-1 flex flex-col bg-[#FAF9F5]">
      {toast}

      <section className="wall overflow-x-clip text-[#FFF6E4]" style={{ "--wall": "#7C2F37", "--grain": 0.26, "--shade": 0.15 } as React.CSSProperties}>
        <div className="relative z-10 max-w-7xl mx-auto px-4 md:px-8 pt-8 md:pt-12 pb-7 md:pb-9 flex flex-col gap-7 md:gap-9">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="flex flex-col gap-2 md:gap-3">
              <h1 className={`text-5xl md:text-7xl ${serif}`}>{kn ? "ಪೂರ್ಣ ಅಡುಗೆಮನೆ" : "The full pantry"}</h1>
              <p className="text-base md:text-lg max-w-xl leading-relaxed">
                {kn
                  ? `ನಾವು ಮಾಡುವ ಎಲ್ಲಾ ${catalog.products.length} ಪದಾರ್ಥಗಳು. ಒಮ್ಮೆ ತರಿಸಿ, ಅಥವಾ ತಿಂಗಳ ಪೆಟ್ಟಿಗೆಗೆ ಸೇರಿಸಿ.`
                  : `All ${catalog.products.length} things we make. Order once, or add them to your monthly box.`}
              </p>
            </div>
            <div className="flex flex-col gap-2 w-full lg:w-96">
              <div role="search" className="relative">
                <Search aria-hidden className="w-5 h-5 text-[#5F252D] absolute left-5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  ref={input} type="text" inputMode="search" enterKeyHint="search" value={search} onChange={(event) => setSearch(event.target.value)}
                  aria-label={kn ? "ಪದಾರ್ಥ ಹುಡುಕಿ" : "Search the pantry"}
                  placeholder={kn ? "ಪದಾರ್ಥ ಹುಡುಕಿ" : "Search, for example garlic"}
                  className="w-full h-14 pl-13 pr-13 rounded-full bg-[#FBF8F2] text-base text-[#1D1A17] placeholder:text-[#6B6157] focus:outline-3 outline-[#FFCF70]"
                />
                {search && (
                  <button type="button" onClick={() => { setSearch(""); input.current?.focus(); }} aria-label={kn ? "ಅಳಿಸಿ" : "Clear search"} className="absolute right-1.5 top-1.5 w-11 h-11 flex items-center justify-center text-[#5F252D] cursor-pointer">
                    <X className="w-5 h-5" />
                  </button>
                )}
              </div>
              <Link href="/#subscribe" className="self-start min-h-11 px-2 inline-flex items-center gap-2 text-base font-medium text-[#FFCF70] underline underline-offset-4 decoration-[#FFCF70]/40 hover:decoration-[#FFCF70]">
                <CalendarDays aria-hidden className="w-4.5 h-4.5" />
                {kn ? `ತಿಂಗಳ ಪೆಟ್ಟಿಗೆ: ${monthlyItems} ಪದಾರ್ಥ, ₹${monthlyAmount}` : `Monthly box: ${monthlyItems} ${monthlyItems === 1 ? "item" : "items"}, ₹${monthlyAmount}`}
              </Link>
            </div>
          </div>

          <ul className="grid grid-cols-4 md:grid-cols-8 gap-x-2 gap-y-4 md:gap-x-4">
            {FOOD_FAMILIES.map((family, i) => (
              <li key={family.id}>
                <button type="button" onClick={() => goTo(family.id)} className="group w-full flex flex-col items-center gap-1.5 md:gap-3 cursor-pointer">
                  <span className="serve relative w-full max-w-32 aspect-square" style={{ animationDelay: `${i * 60}ms` }}>
                    <span className="absolute -inset-[19%]">
                      <Image src={`/thali/${family.id}.webp`} alt="" fill priority sizes="(min-width: 768px) 180px, 30vw" className="transition-transform duration-500 group-hover:scale-108" />
                    </span>
                  </span>
                  <span className="text-sm md:text-base font-medium leading-tight text-center group-hover:text-[#FFCF70]">{kn ? family.kannadaName : family.name}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Comes down from the menu once the bowls are out of sight */}
      <div inert={!current} className={`fixed top-20 inset-x-0 z-30 bg-[#EFE5D6] border-b border-[#D9CFBF] transition-transform duration-300 motion-reduce:transition-none ${current ? "" : "-translate-y-full"}`}>
        <div className="max-w-7xl mx-auto md:px-8 flex items-center">
          <button type="button" onClick={searchAgain} aria-label={kn ? "ಹುಡುಕಿ" : "Search"} className="w-13 h-13 shrink-0 flex items-center justify-center text-[#5F252D] cursor-pointer">
            <Search className="w-5 h-5" />
          </button>
          {/* Phones: one button naming the family, opening all their bowls at once, so nothing scrolls sideways */}
          <button
            type="button" onClick={() => setPicking(!picking)} aria-expanded={picking} aria-controls="family-bowls"
            className="md:hidden flex-1 min-w-0 h-13 pl-1 pr-4 flex items-center justify-between gap-3 text-base cursor-pointer"
          >
            <span className="truncate font-semibold text-[#5F252D]">{currentFamily ? (kn ? currentFamily.kannadaName : currentFamily.name) : ""}</span>
            <span className="shrink-0 flex items-center gap-1 text-[#3D352E]">
              {kn ? "ಎಲ್ಲಾ ವಿಭಾಗಗಳು" : "All families"}
              <ChevronDown aria-hidden className={`w-5 h-5 transition-transform duration-200 ${picking ? "rotate-180" : ""}`} />
            </span>
          </button>
          <div ref={chips} className="relative flex-1 flex lg:justify-between overflow-x-auto scrollbar-none max-md:hidden">
            {FOOD_FAMILIES.map((family) => (
              <button
                key={family.id} type="button" aria-current={current === family.id} onClick={() => goTo(family.id)}
                className={`shrink-0 h-13 px-3.5 text-base whitespace-nowrap cursor-pointer border-b-3 ${current === family.id ? "border-[#5F252D] text-[#5F252D] font-semibold" : "border-transparent text-[#3D352E] hover:text-[#5F252D]"}`}
              >
                {kn ? family.kannadaName : family.name}
              </button>
            ))}
          </div>
        </div>
        {picking && (
          <ul id="family-bowls" className="md:hidden px-4 pt-2 pb-4 grid grid-cols-4 gap-x-2 gap-y-3 border-t border-[#D9CFBF]">
            {FOOD_FAMILIES.map((family) => (
              <li key={family.id}>
                <button type="button" onClick={() => goTo(family.id)} aria-current={current === family.id} className="w-full min-h-11 pt-1 flex flex-col items-center gap-1 cursor-pointer">
                  <span className="relative w-full max-w-16 aspect-square">
                    <span className="absolute -inset-[19%]">
                      <Image src={`/thali/${family.id}.webp`} alt="" fill sizes="100px" />
                    </span>
                  </span>
                  <span className={`text-sm leading-tight text-center ${current === family.id ? "font-semibold text-[#5F252D] underline underline-offset-4 decoration-2" : "text-[#3D352E]"}`}>{kn ? family.kannadaName : family.name}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      {/* Phones: a tap beside the open bowls closes them */}
      {picking && <div aria-hidden onClick={() => setPicking(false)} className="md:hidden fixed inset-0 z-20 bg-[#1D1A17]/30" />}

      <section className="w-full max-w-7xl mx-auto px-4 md:px-8 py-8 md:py-12 flex flex-col gap-8">
        {query && (
          <p role="status" className={`text-2xl md:text-3xl ${serif}`}>
            {found.length
              ? kn ? `“${search.trim()}”: ${found.length} ಪದಾರ್ಥ` : `${found.length} found for “${search.trim()}”`
              : kn ? `“${search.trim()}” ಸಿಗಲಿಲ್ಲ` : `Nothing found for “${search.trim()}”`}
          </p>
        )}
        {!found.length && (
          <button type="button" onClick={() => setSearch("")} className="self-start h-13 px-7 rounded-full bg-[#5F252D] hover:bg-[#461920] text-[#FFF6E4] text-base font-semibold transition-smooth cursor-pointer">
            {kn ? "ಎಲ್ಲಾ ಪದಾರ್ಥಗಳನ್ನು ತೋರಿಸಿ" : "Show the whole pantry"}
          </button>
        )}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-x-4 gap-y-8 md:gap-x-5 md:gap-y-10">
          {query
            ? found.map((product) => <ProductCard key={product.id} prod={product} onAdded={showToast} worded />)
            : FOOD_FAMILIES.map((family) => {
                const products = found.filter((product) => product.familyId === family.id);
                return products.length > 0 && (
                  <React.Fragment key={family.id}>
                    <FamilyTile family={family} />
                    {products.map((product) => <ProductCard key={product.id} prod={product} onAdded={showToast} worded />)}
                  </React.Fragment>
                );
              })}
        </div>
        <PictureNote products={found} />
      </section>
    </div>
  );
}

/** Starts a family in the grid, with its bowl running off the lower edge. */
function FamilyTile({ family }: { family: FoodFamily }) {
  const kn = useKhaadyam().lang === "kn";
  return (
    <div id={family.id} className="wall scroll-mt-40 rounded-2xl overflow-hidden text-[#FFF6E4] min-h-72" style={{ "--wall": "#742C35", "--grain": 0.26, "--shade": 0.18 } as React.CSSProperties}>
      <div className="relative z-10 p-4 md:p-5 flex flex-col gap-1.5 md:gap-2">
        <h2 className={`text-[1.65rem] md:text-3xl leading-tight ${kn ? "font-kannada" : "font-serif-brand"}`}>{kn ? family.kannadaName : family.name}</h2>
        <p className="text-sm md:text-base leading-snug">{kn ? family.kannadaDescription : family.description}</p>
      </div>
      <div className="absolute z-10 w-[135%] aspect-square left-[-2%] top-[58%]">
        <Image src={`/thali/${family.id}.webp`} alt="" fill sizes="(min-width: 1024px) 340px, 70vw" />
      </div>
    </div>
  );
}
