"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { House, LayoutGrid, ShoppingBag, User } from "lucide-react";
import React, { useEffect, useRef, useState } from "react";
import { useKhaadyam } from "@/context/KhaadyamContext";

const tab = "flex-1 min-w-0 h-16 flex flex-col items-center justify-center gap-0.5 text-[13px] font-medium leading-none cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#5F252D] rounded-xl";
const icon = "w-14 h-8 rounded-full flex items-center justify-center transition-smooth";

/**
 * Phones only: the four things people reach for, at the bottom where the thumb is.
 * On wider screens the header holds them, and this is not shown at all.
 */
export function PhoneBar() {
  const pathname = usePathname();
  const { plateItemCount, isPlateOpen, setIsPlateOpen, lang } = useKhaadyam();
  const kn = lang === "kn";

  // The Plate gives a little hop when something is added to it.
  const [hop, setHop] = useState(false);
  const last = useRef(plateItemCount);
  useEffect(() => {
    const grew = plateItemCount > last.current;
    last.current = plateItemCount;
    if (!grew) return;
    setHop(true);
    const timer = setTimeout(() => setHop(false), 450);
    return () => clearTimeout(timer);
  }, [plateItemCount]);

  // Checkout keeps the customer on the task: its own pay bar takes this place.
  if (pathname.startsWith("/admin") || pathname === "/checkout") return null;

  const LINKS: [href: string, en: string, kannada: string, Icon: typeof House, current: boolean][] = [
    ["/", "Home", "ಮುಖಪುಟ", House, pathname === "/"],
    ["/pantry", "Pantry", "ಅಡುಗೆಮನೆ", LayoutGrid, pathname === "/pantry" || pathname.startsWith("/product/")],
  ];
  const me: typeof LINKS[number] = ["/account", "Account", "ಖಾತೆ", User, pathname.startsWith("/account")];
  const words = kn ? "font-kannada" : "";

  const Item = ([href, en, kannada, Icon, current]: typeof LINKS[number]) => (
    <Link key={href} href={href} aria-current={current && !isPlateOpen ? "page" : undefined} className={`${tab} ${words} ${current && !isPlateOpen ? "text-[#5F252D]" : "text-[#5A5048]"}`}>
      <span className={`${icon} ${current && !isPlateOpen ? "bg-[#EFE5D6]" : ""}`}><Icon className="size-5" strokeWidth={current && !isPlateOpen ? 2.2 : 1.8} /></span>
      {kn ? kannada : en}
    </Link>
  );

  return (
    <>
      {/* Keeps the end of the page clear of the bar */}
      <div aria-hidden className="md:hidden print:hidden h-[calc(4rem+env(safe-area-inset-bottom))] bg-[#64272F]" />
      <nav aria-label={kn ? "ಮುಖ್ಯ" : "Main"} className="md:hidden print:hidden fixed inset-x-0 bottom-0 z-40 bg-[#FAF9F5]/95 backdrop-blur-md border-t border-[#E2D9CA] pb-[env(safe-area-inset-bottom)]">
        <div className="flex">
          {LINKS.map(Item)}
          <button type="button" onClick={() => setIsPlateOpen(true)} aria-label={`${kn ? "ನಿಮ್ಮ ತಟ್ಟೆ" : "Your plate"}${plateItemCount ? ` (${plateItemCount})` : ""}`}
            className={`${tab} ${words} ${isPlateOpen ? "text-[#5F252D]" : "text-[#5A5048]"}`}>
            <span className={`${icon} relative ${isPlateOpen ? "bg-[#EFE5D6]" : ""} ${hop ? "plate-hop" : ""}`}>
              <ShoppingBag className="size-5" strokeWidth={isPlateOpen ? 2.2 : 1.8} />
              {plateItemCount > 0 && (
                <span className="absolute top-0 right-2.5 min-w-5 h-5 px-1 rounded-full bg-[#5F252D] text-[#FFF6E4] text-xs font-bold flex items-center justify-center ring-2 ring-[#FAF9F5]">{plateItemCount}</span>
              )}
            </span>
            {kn ? "ತಟ್ಟೆ" : "Plate"}
          </button>
          {Item(me)}
        </div>
      </nav>
    </>
  );
}
