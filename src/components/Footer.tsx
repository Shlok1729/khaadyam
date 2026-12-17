"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { useKhaadyam } from "@/context/KhaadyamContext";
import { POLICIES } from "@/data/policies";
import { SITE, whatsappLink } from "@/lib/site";

export function Footer() {
  const { lang } = useKhaadyam();

  return (
    <footer data-tone="dark" className="print:hidden w-full bg-[#5F252D] text-[#F4EFE6] px-6 md:px-12 pt-16 pb-12 border-t border-[#76303B]">
      <div className="max-w-7xl mx-auto flex flex-col justify-between gap-14">
        {/* Main Footer Directory Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-10">
          {/* Brand Column: Enhanced with larger logo and clear divider for 'Did you eat?' */}
          <div className="lg:col-span-2 flex flex-col gap-4">
            <Link href="/" className="flex items-center gap-3 w-fit group">
              <Image
                src="/logo.png"
                alt="Khaadyam Logo"
                width={64}
                height={44}
                className="h-12 w-auto object-contain brightness-0 invert opacity-95 transition-transform group-hover:scale-105"
              />
              <span className="font-serif-brand text-3xl md:text-4xl tracking-tight text-[#F4EFE6]">
                {lang === "kn" ? "ಖಾದ್ಯಂ" : "khaadyam"}<span className="text-[#F4EFE6]">.</span>
              </span>
            </Link>

            <p className="text-sm text-[#D9C3C0] max-w-sm leading-relaxed">
              {lang === "kn"
                ? "ನಿಮ್ಮ ಮನೆಯು ಉಳಿಸಿಕೊಂಡ ಅಸಲಿ ರುಚಿ. ದಾವಣಗೆರೆಯ ಪಾರಂಪರಿಕ ಅಡುಗೆಮನೆಯಿಂದ ತಯಾರಾದ ತಾಜಾ ಪದಾರ್ಥಗಳು."
                : "The taste your home kept. Regional Karnataka food heritage from Davangere home-kitchens, stone-ground with zero industrial shortcuts."}
            </p>

            {/* Deliberate, Heartfelt Brand Sign-off with Horizontal Divider */}
            <div className="pt-5 mt-2 border-t border-[#76303B]/80 flex flex-col gap-1">
              <span className="text-2xl md:text-3xl text-[#F4EFE6] block font-serif-brand tracking-tight">
                {lang === "kn" ? "ಊಟ ಆಯ್ತಾ?" : "Did you eat?"}
              </span>
              <span className="text-xs text-[#D9C3C0] italic leading-relaxed">
                {lang === "kn"
                  ? "(ಪ್ರತಿಯೊಂದು ಭಾರತೀಯ ಮನೆಯನ್ನು ಕಟ್ಟಿದ ಅಕ್ಕರೆಯ ಮಾತು.)"
                  : "(The greeting that built every Indian home.)"}
              </span>
            </div>
          </div>

          {/* Col 1: Shop */}
          <div className="flex flex-col gap-3">
            <span className="text-xs font-bold uppercase tracking-widest text-[#FAF9F5] pb-1">
              {lang === "kn" ? "ಅಂಗಡಿ" : "Shop"}
            </span>
            <ul className="space-y-2.5 text-xs md:text-sm text-[#F4EFE6]/70">
              <li>
                <Link href="/#shop" className="hover:text-white transition-colors duration-150">
                  {lang === "kn" ? "ತಟ್ಟೆಯಂತೆ (ಕ್ಯುರೇಟೆಡ್ ಊಟ)" : "By Meal (Curated moments)"}
                </Link>
              </li>
              <li>
                <Link href="/pantry" className="hover:text-white transition-colors duration-150">
                  {lang === "kn" ? "ವಿಭಾಗದಂತೆ (೮ ವಿಭಾಗಗಳು)" : "By Category (The 8 families)"}
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 2: Subscriptions */}
          <div className="flex flex-col gap-3">
            <span className="text-xs font-bold uppercase tracking-widest text-[#FAF9F5] pb-1">
              {lang === "kn" ? "ಚಂದಾದಾರಿಕೆ" : "Subscribe"}
            </span>
            <ul className="space-y-2.5 text-xs md:text-sm text-[#F4EFE6]/70">
              <li>
                <Link href="/#subscribe" className="hover:text-white transition-colors duration-150">
                  {lang === "kn" ? "ಸಿದ್ಧಪಡಿಸಿದ ತಿಂಗಳ ಪೆಟ್ಟಿಗೆ" : "Ready-made monthly boxes"}
                </Link>
              </li>
              <li>
                <Link href="/#subscribe" className="hover:text-white transition-colors duration-150">
                  {lang === "kn" ? "ನಿಮ್ಮದೇ ಪಟ್ಟಿ ತಯಾರಿಸಿ" : "Build your own custom list"}
                </Link>
              </li>
              <li>
                <Link href="/#subscribe" className="hover:text-white transition-colors duration-150">
                  {lang === "kn" ? "ಜೊತೆಗೆ ಬರುವ ಉಡುಗೊರೆಗಳು" : "Gifts with your monthly box"}
                </Link>
              </li>
              <li>
                <Link href="/#subscribe" className="hover:text-white transition-colors duration-150">
                  {lang === "kn" ? "ಯುಪಿಐ ಆಟೋಪೇ ಮ್ಯಾಂಡೇಟ್" : "UPI AutoPay e-Mandate"}
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Kitchen & Story */}
          <div className="flex flex-col gap-3">
            <span className="text-xs font-bold uppercase tracking-widest text-[#FAF9F5] pb-1">
              {lang === "kn" ? "ದಾವಣಗೆರೆ ಪರಂಪರೆ" : "Heritage"}
            </span>
            <ul className="space-y-2.5 text-xs md:text-sm text-[#F4EFE6]/70">
              <li>
                <Link href="/our-story" className="hover:text-white transition-colors duration-150">
                  {lang === "kn" ? "ನಮ್ಮ ಪರಂಪರೆ ಮತ್ತು ಕಥೆ" : "Our heritage recipes"}
                </Link>
              </li>
              <li>
                <Link href="/our-story" className="hover:text-white transition-colors duration-150">
                  {lang === "kn" ? "ಮಣ್ಣಿನಿಂದ ತಟ್ಟೆಯವರೆಗೆ" : "Soil to plate circle"}
                </Link>
              </li>
              <li>
                <Link href="/memory-wall" className="hover:text-white transition-colors duration-150">
                  {lang === "kn" ? "ನೆನಪಿನ ಗೋಡೆ" : "The Memory Wall"}
                </Link>
              </li>
              <li>
                <Link href="/#gift" className="hover:text-white transition-colors duration-150">
                  {lang === "kn" ? "ಉಡುಗೊರೆ ಬುಟ್ಟಿ ಬಡಿಸಿ" : "Gift a Basket"}
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: Assistance & Legal Policies */}
          <div className="flex flex-col gap-3">
            <span className="text-xs font-bold uppercase tracking-widest text-[#FAF9F5] pb-1">
              {lang === "kn" ? "ಸಹಾಯ ಮತ್ತು ನಿಯಮಗಳು" : "Assistance"}
            </span>
            <ul className="space-y-2.5 text-xs md:text-sm text-[#F4EFE6]/70">
              <li>
                <Link href="/account" className="hover:text-white transition-colors duration-150">
                  {lang === "kn" ? "ನನ್ನ ಖಾತೆ" : "My account"}
                </Link>
              </li>
              <li>
                <Link href="/track" className="hover:text-white transition-colors duration-150">
                  {lang === "kn" ? "ಆರ್ಡರ್ ಎಲ್ಲಿದೆ ನೋಡಿ" : "Track your order"}
                </Link>
              </li>
              {POLICIES.map((policy) => (
                <li key={policy.slug}>
                  <Link href={`/policies/${policy.slug}`} className="hover:text-white transition-colors duration-150">
                    {lang === "kn" ? policy.titleKn : policy.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Sub-Footer Bar with Divider Line */}
        <div className="pt-8 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-5 text-xs text-[#D9C3C0]">
          {/* Copyright & Location */}
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 text-center md:text-left">
            <span>© 2026 Khaadyam Foods Private Limited.</span>
            <span className="opacity-40">·</span>
            <span>Davangere & Bengaluru, Karnataka.</span>
            {SITE.fssai && <span>FSSAI Lic. No. {SITE.fssai}</span>}
          </div>

          {/* WhatsApp Kitchen Door as Distinct High-Value CTA Pill */}
          <div className="flex flex-wrap items-center justify-center gap-4">
            {SITE.whatsapp && <a
              href={whatsappLink("Namaskara! I have a question about Khaadyam.")}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-[#25D366]/15 hover:bg-[#25D366]/25 text-[#FAF9F5] border border-[#25D366]/40 px-4 py-2 rounded-full text-xs font-medium transition-all shadow-xs flex items-center gap-2 group cursor-pointer"
            >
              <MessageCircle className="w-3.5 h-3.5 text-[#25D366] fill-[#25D366]" />
              <span>{lang === "kn" ? "ವಾಟ್ಸಾಪ್ ಅಡುಗೆಮನೆ ಬಾಗಿಲು" : "WhatsApp Kitchen Door"}</span>
              <span className="text-[10px] opacity-75 font-normal">
                {lang === "kn" ? "· ನೇರ ಸಹಾಯ" : "· Direct Amma Support"}
              </span>
            </a>}

            <span className="hidden sm:inline opacity-40">·</span>
            <span className="hidden sm:inline text-[#EADCD8]/70">
              {lang === "kn" ? "ಅಮ್ಮನ ಅಸಲಿ ಪಾಕವಿಧಾನಗಳು." : "All recipes kept by Amma."}
            </span>
          </div>
        </div>
      </div>

    </footer>
  );
}
