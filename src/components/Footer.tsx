"use client";

import React from "react";
import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { useKhaadyam } from "@/context/KhaadyamContext";
import { POLICIES } from "@/data/policies";
import { SITE, whatsappLink } from "@/lib/site";

type FooterLink = readonly [href: string, en: string, kn: string];
const policy = (p: (typeof POLICIES)[number]): FooterLink => [`/policies/${p.slug}`, p.title, p.titleKn];

const COLUMNS: { en: string; kn: string; links: FooterLink[] }[] = [
  {
    en: "Shop", kn: "ಅಂಗಡಿ",
    links: [["/#shop", "Whole meals", "ಇಡೀ ತಟ್ಟೆಗಳು"], ["/pantry", "All products", "ಎಲ್ಲಾ ಪದಾರ್ಥಗಳು"], ["/#subscribe", "Monthly box", "ತಿಂಗಳ ಪೆಟ್ಟಿಗೆ"], ["/#gift", "Gift a basket", "ಬಡಿಸಿ ಕಳಿಸಿ"]],
  },
  {
    en: "Your order", kn: "ನಿಮ್ಮ ಆರ್ಡರ್",
    links: [["/account", "My account", "ನನ್ನ ಖಾತೆ"], ["/track", "Track your order", "ಆರ್ಡರ್ ಎಲ್ಲಿದೆ ನೋಡಿ"], ...POLICIES.filter((p) => p.slug === "contact").map(policy)],
  },
  { en: "About us", kn: "ನಮ್ಮ ಬಗ್ಗೆ", links: [["/our-story", "Our story", "ನಮ್ಮ ಕತೆ"], ["/memory-wall", "The memory wall", "ನೆನಪಿನ ಗೋಡೆ"]] },
  { en: "Policies", kn: "ನಿಯಮಗಳು", links: POLICIES.filter((p) => p.slug !== "contact").map(policy) },
];

export function Footer() {
  const { lang } = useKhaadyam();
  const kn = lang === "kn";
  const serif = kn ? "font-kannada" : "font-serif-brand";

  return (
    <footer data-tone="dark" className="wall print:hidden w-full overflow-hidden text-[#FFF6E4]" style={{ "--wall": "#64272F", "--grain": 0.26, "--shade": 0.2 } as React.CSSProperties}>
      <Link href="/" aria-label={kn ? "ಖಾದ್ಯಂ ಮುಖಪುಟ" : "Khaadyam home"} className="relative z-10 block overflow-hidden px-4 md:px-8 pt-8 md:pt-9">
        <BrandName kannada={kn} />
      </Link>

      {/* A painted border of triangles, as on the wall at the top of the page */}
      <svg aria-hidden className="relative z-10 block w-full h-5 mt-6 text-[#FFF6E4]/85">
        <defs>
          <pattern id="footer-border" width="16" height="20" patternUnits="userSpaceOnUse">
            <path d="M0 1.5H16M0 18.5H16" stroke="currentColor" strokeWidth="1.5" />
            <path d="M2 5H14L8 15Z" fill="currentColor" />
          </pattern>
        </defs>
        <rect width="100%" height="20" fill="url(#footer-border)" />
      </svg>

      <div className="relative z-10 max-w-7xl mx-auto px-4 md:px-8 pt-9 pb-6 flex flex-col gap-9">
        <div className="grid lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] gap-10 lg:gap-16">
          <div className="flex flex-col items-start gap-3">
            <p className={`text-4xl md:text-5xl ${serif}`}>{kn ? "ಊಟ ಆಯ್ತಾ?" : "Did you eat?"}</p>
            <p className="text-base leading-relaxed max-w-sm">
              {kn
                ? "ದಾವಣಗೆರೆಯ ಅಡುಗೆಮನೆಯಿಂದ, ಕಲ್ಲಿನಲ್ಲಿ ಅರೆದ ತಾಜಾ ರುಚಿ. ನಿಮ್ಮ ಮನೆ ಉಳಿಸಿಕೊಂಡ ರುಚಿ."
                : "The taste your home kept, stone-ground in Davangere home kitchens."}
            </p>
            {SITE.whatsapp && (
              <a href={whatsappLink("Namaskara! I have a question about Khaadyam.")} target="_blank" rel="noopener noreferrer"
                className="mt-2 h-12 px-6 rounded-full bg-[#FFCF70] hover:bg-[#FFDD95] text-[#4A1820] text-base font-semibold transition-smooth flex items-center gap-2">
                <MessageCircle className="w-4 h-4" />
                {kn ? "ವಾಟ್ಸಾಪ್‌ನಲ್ಲಿ ಕೇಳಿ" : "Ask us on WhatsApp"}
              </a>
            )}
          </div>

          <nav aria-label={kn ? "ಅಡಿಟಿಪ್ಪಣಿ" : "Footer"} className="grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-8">
            {COLUMNS.map((column) => (
              <div key={column.en}>
                <h2 className={`text-xl text-[#FFCF70] mb-2 ${serif}`}>{kn ? column.kn : column.en}</h2>
                <ul>
                  {column.links.map(([href, en, inKannada]) => (
                    <li key={href}>
                      <Link href={href} className="inline-block py-1.5 max-md:py-3 text-base leading-snug underline decoration-transparent hover:decoration-[#FFCF70] underline-offset-4 transition-smooth">
                        {kn ? inKannada : en}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="pt-5 border-t border-[#FFF6E4]/20 flex flex-col md:flex-row justify-between gap-2 text-sm text-[#EAD3C2]">
          <p>© 2026 Khaadyam Foods Private Limited</p>
          {SITE.fssai && <p>FSSAI Lic. No. {SITE.fssai}</p>}
          <p>{kn ? "ದಾವಣಗೆರೆ ಮತ್ತು ಬೆಂಗಳೂರು, ಕರ್ನಾಟಕ" : "Davangere and Bengaluru, Karnataka"}</p>
        </div>
      </div>
    </footer>
  );
}

/** The name from edge to edge. The box is cut to the letters, and textLength keeps the fit if another font loads. */
function BrandName({ kannada }: { kannada: boolean }) {
  const latin = { textLength: 469.2, lengthAdjust: "spacingAndGlyphs", className: "font-serif-brand" } as const;
  return (
    <svg aria-hidden viewBox={kannada ? "2 -80 785 121" : "8 -71 453 97"} className="brand-rise block w-full h-auto" fill="#FFCF70" fontSize="100">
      {kannada && <text textLength={286.3} lengthAdjust="spacingAndGlyphs" className="font-kannada">ಖಾದ್ಯಂ</text>}
      <text x={kannada ? 326 : 0} {...latin}>khaadyam</text>
    </svg>
  );
}
