"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { onScroll } from "@/components/ScrollEffects";
import { useKhaadyam } from "@/context/KhaadyamContext";
import { ShoppingBag, Menu, User, X, ArrowRight } from "lucide-react";

const LINKS = [
  ["/pantry", "Shop", "ಅಂಗಡಿ"],
  ["/our-story", "Our Story", "ನಮ್ಮ ಕತೆ"],
  ["/memory-wall", "Memory Wall", "ನೆನಪಿನ ಗೋಡೆ"],
] as const;
const MENU_ONLY = [
  ["/account", "My account", "ನನ್ನ ಖಾತೆ"],
  ["/track", "Track your order", "ಆರ್ಡರ್ ಎಲ್ಲಿದೆ"],
] as const;
// On phones the menu also holds what the footer would, so it is one tap away.
const PHONE_ONLY = [
  ["/#subscribe", "Monthly box", "ತಿಂಗಳ ಪೆಟ್ಟಿಗೆ"],
  ["/#gift", "Gift a basket", "ಬಡಿಸಿ ಕಳಿಸಿ"],
  ["/policies/contact", "Contact us", "ಸಂಪರ್ಕ"],
] as const;

export function Header() {
  const pathname = usePathname();
  const { plateItemCount, setIsPlateOpen, lang, setLang } = useKhaadyam();
  const kn = lang === "kn";
  const [menuOpen, setMenuOpen] = useState(false);
  // The bar is maroon while a section marked data-tone="dark" is behind it. The hero is not marked, so the first screen stays light at the top.
  const [dark, setDark] = useState(false);

  useEffect(
    () =>
      onScroll(() => {
        setDark([...document.querySelectorAll('[data-tone="dark"]')].some((el) => {
          const box = el.getBoundingClientRect();
          return box.top <= 60 && box.bottom > 60;
        }));
      }),
    [pathname]
  );

  return (
    <>
      {/* Announcement Bar */}
      <div className="print:hidden bg-[#E9DFCE] text-[#5F252D] px-4 py-2 text-xs md:text-sm font-medium tracking-wide flex items-center justify-between">
        <div className="max-w-7xl mx-auto w-full flex items-center justify-between">
          <div className="hidden sm:flex items-center gap-2">
            <span className="font-semibold">{kn ? "ದಾವಣಗೆರೆ ಕೈರುಚಿ" : "Freshly Ground in Davangere"}</span>
            <span className="text-[#5F252D]/40">·</span>
            <span className="text-[#5A5048]">
              {kn ? "ಕಲ್ಲಿನಲ್ಲಿ ಅರೆದ ಸಾಂಪ್ರದಾಯಿಕ ಆಹಾರ ಮತ್ತು ಮಸಾಲೆಗಳು" : "Stone-ground powders & wood-pressed flavours"}
            </span>
          </div>
          <div className="flex items-center gap-4 text-xs mx-auto sm:mx-0">
            <span className="hidden sm:inline text-[#5F252D]/40">|</span>
            <span className="font-medium">{kn ? "₹499 ಮೇಲ್ಪಟ್ಟ ಆರ್ಡರ್‌ಗಳಿಗೆ ಉಚಿತ ವಿತರಣೆ" : "Free shipping on orders over ₹499"}</span>
          </div>
        </div>
      </div>

      {/* On phones the page behind the open menu is dimmed, and a tap there closes it. Outside the header, whose blur would trap it. */}
      {menuOpen && <button type="button" tabIndex={-1} aria-hidden onClick={() => setMenuOpen(false)} className="md:hidden fixed inset-0 z-30 bg-[#1D1A17]/40 cursor-default" />}

      {/* Main Header. Its colours come from .nav in globals.css, so parts of it must not have colour transitions of their own. */}
      <header className={`nav ${dark ? "nav-dark" : ""} print:hidden sticky top-0 z-40 w-full backdrop-blur-md border-b`}>
        <div className="max-w-7xl mx-auto h-20 px-4 md:px-8 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 sm:gap-3 group">
            <Image src="/logo.png" alt="Khaadyam Logo" width={48} height={33} className="nav-logo h-7 sm:h-9 md:h-10 w-auto object-contain group-hover:scale-105" priority />
            <div className="flex flex-col">
              <span className="font-serif-brand text-xl sm:text-2xl md:text-3xl font-normal tracking-tight group-hover:text-(--nav-accent)">
                {kn ? "ಖಾದ್ಯಂ" : "khaadyam"}<span className="text-(--nav-accent) font-bold">.</span>
              </span>
              <span className={`hidden sm:block text-[11px] text-(--nav-soft) -mt-0.5 tracking-wider ${kn ? "font-kannada" : ""}`}>
                {kn ? "ಅಮ್ಮನ ಕೈರುಚಿ" : "The taste your home kept"}
              </span>
            </div>
          </Link>

          <nav className={`hidden lg:flex items-center gap-8 font-medium ${kn ? "font-kannada text-base" : "text-[15px]"}`}>
            {LINKS.map(([href, en, inKannada]) => (
              <Link key={href} href={href} className={`py-1 border-b-2 hover:text-(--nav-accent) hover:border-(--nav-accent) ${pathname === href ? "text-(--nav-accent) border-(--nav-accent) font-bold" : "border-transparent"}`}>
                {kn ? inKannada : en}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-4">
            <div className="inline-flex items-center p-1 bg-(--nav-line) rounded-full text-xs font-semibold">
              {([["en", "English"], ["kn", "ಕನ್ನಡ"]] as const).map(([code, label]) => (
                <button key={code} type="button" aria-pressed={lang === code} onClick={() => setLang(code)}
                  className={`px-2 sm:px-3 py-1 max-md:px-3 max-md:min-w-11 rounded-full cursor-pointer max-md:relative max-md:after:absolute max-md:after:inset-x-0 max-md:after:-inset-y-3 ${code === "kn" ? "font-kannada" : ""} ${lang === code ? "bg-(--nav-accent) text-(--nav-on)" : "text-(--nav-soft) hover:text-(--nav-ink)"}`}>
                  {code === "en" ? <><span className="sm:hidden">EN</span><span className="hidden sm:inline">{label}</span></> : label}
                </button>
              ))}
            </div>

            <Link href="/account" aria-label={kn ? "ನನ್ನ ಖಾತೆ" : "My account"} className="hidden sm:flex p-2 hover:text-(--nav-accent)">
              <User className="w-5 h-5" />
            </Link>

            {/* The Plate (Cart) Button */}
            <button type="button" onClick={() => setIsPlateOpen(true)} aria-label={`${kn ? "ನಿಮ್ಮ ತಟ್ಟೆ ತೆರೆಯಿರಿ" : "Open your plate"}${plateItemCount ? ` (${plateItemCount})` : ""}`}
              className="max-md:hidden relative flex items-center gap-2 bg-(--nav-accent) text-(--nav-on) hover:brightness-90 px-3 sm:px-4 py-2.5 rounded-full text-sm font-medium cursor-pointer">
              <ShoppingBag className="w-4 h-4" />
              <span className="hidden sm:inline">{kn ? "ತಟ್ಟೆ" : "Plate"}</span>
              {plateItemCount > 0 && (
                <span className="ml-0.5 bg-(--nav-on) text-(--nav-accent) font-bold text-xs w-5 h-5 rounded-full flex items-center justify-center">{plateItemCount}</span>
              )}
            </button>

            <button type="button" onClick={() => setMenuOpen(!menuOpen)} aria-expanded={menuOpen} aria-label={kn ? "ಮೆನು" : "Menu"} className="lg:hidden p-2 max-md:size-12 max-md:-mr-2 max-md:flex max-md:items-center max-md:justify-center hover:text-(--nav-accent) cursor-pointer">
              {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="lg:hidden max-md:bg-[#F4EFE6] max-md:[.nav-dark_&]:bg-[#5F252D] px-6 py-6 max-md:px-4 max-md:py-2 max-md:max-h-[calc(100svh-5rem-4rem)] max-md:overflow-y-auto flex flex-col gap-4 max-md:gap-0 border-t border-(--nav-line) animate-in slide-in-from-top duration-200">
            {[...LINKS, ...MENU_ONLY, ...PHONE_ONLY].map(([href, en, inKannada]) => (
              <Link key={href} href={href} onClick={() => setMenuOpen(false)} className={`flex items-center justify-between text-base font-medium py-2 max-md:min-h-14 max-md:text-lg border-b border-(--nav-line) last:border-0 ${kn ? "font-kannada" : ""} ${PHONE_ONLY.some(([h]) => h === href) ? "md:hidden" : ""}`}>
                <span className={pathname === href ? "font-bold text-(--nav-accent)" : ""}>{kn ? inKannada : en}</span>
                <ArrowRight className="w-4 h-4 text-(--nav-soft)" />
              </Link>
            ))}
          </div>
        )}
      </header>
    </>
  );
}
