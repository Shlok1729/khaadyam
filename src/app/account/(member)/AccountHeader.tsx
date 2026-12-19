"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import React from "react";
import { logOut } from "@/app/account/actions";
import { useWords } from "@/app/account/ui";
import { Border, House, line, Palm, Standing } from "@/components/WallArt";

const TABS = [
  ["/account", "Orders", "ಆರ್ಡರ್‌ಗಳು"],
  ["/account/addresses", "Addresses", "ವಿಳಾಸಗಳು"],
  ["/account/profile", "Profile", "ಪ್ರೊಫೈಲ್"],
];

/** Amma at her door greets the customer by name. The three pages are tabs below. */
export function AccountHeader({ firstName }: { firstName: string }) {
  const { kn, t } = useWords();
  const pathname = usePathname();
  return (
    <>
      <div className="wall overflow-clip rounded-3xl text-[#FFF6E4]" style={{ "--wall": "#7C2F37", "--grain": 0.26, "--shade": 0.2 } as React.CSSProperties}>
        {/* On phones one short row, name beside Log out, with only the border painted below, so an order fits on the first screen */}
        <div className="account-frieze relative z-10 grid grid-cols-[auto_minmax(0,1fr)] max-sm:grid-cols-[minmax(0,1fr)_auto] max-sm:items-center max-sm:pb-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:grid-rows-[1fr_auto] gap-x-4">
          <h1 className={`max-sm:self-center self-end px-5 md:px-9 pt-5 max-sm:py-3 max-sm:pr-0 md:pt-8 max-sm:text-2xl text-3xl md:text-5xl leading-tight break-words ${kn ? "font-kannada" : "font-serif-brand"}`}>{t(`Namaskara, ${firstName}`, `ನಮಸ್ಕಾರ, ${firstName}`)}</h1>
          <form action={logOut} className="pl-5 md:pl-9 pt-2 pb-9 max-sm:p-3 max-sm:pl-0 sm:pt-3">
            <button className="h-11 px-5 rounded-full border border-[#FFF6E4]/60 hover:bg-[#FFF6E4] hover:text-[#5F252D] text-base font-medium transition-smooth cursor-pointer">{t("Log out", "ಲಾಗ್‌ಔಟ್")}</button>
          </form>
          <svg viewBox="0 -130 350 148" aria-hidden className="overflow-visible self-end max-sm:hidden max-sm:w-full max-sm:max-w-60 max-sm:justify-self-end sm:col-start-2 sm:row-start-1 sm:row-span-2 sm:w-72 md:w-96">
            <House x={72} />
            <Standing x={150}><path d="M12-75L24-62 14-70M-12-75L4-60 15-70" {...line} /></Standing>
            <Standing x={222} flip walking bun={false}><path d="M12-75L24-62 16-70M-12-75L-22-58-20-42" {...line} /><path d="M-30-42H-10V-22H-30Z" /></Standing>
            <Palm x={292} height={92} />
            <g transform="translate(-1600 0)"><Border y={2} width={3200} /></g>
          </svg>
        </div>
      </div>
      <nav aria-label={t("Account", "ಖಾತೆ")} className="mt-5 max-md:mt-3 grid grid-cols-3 sm:flex gap-1 sm:gap-2 p-1 sm:self-start rounded-full bg-[#EFE5D6]">
        {TABS.map(([href, english, kannada]) => (
          <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined}
            className="h-12 max-md:[@media(max-height:760px)]:h-11 sm:px-7 rounded-full text-base font-medium flex items-center justify-center transition-smooth hover:text-[#5F252D] aria-[current=page]:bg-[#5F252D] aria-[current=page]:text-[#FFF6E4]">
            {t(english, kannada)}
          </Link>
        ))}
      </nav>
    </>
  );
}
