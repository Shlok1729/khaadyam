// Buttons and fields shared by the shop's pages. A plain module, so server and client parts can both use the strings.

export const box = "w-full h-14 px-4 rounded-xl bg-white border border-[#B9AB97] text-base focus:outline-2 outline-[#5F252D]";
export const submit = "mt-1 h-14 rounded-full bg-[#5F252D] hover:bg-[#461920] disabled:opacity-60 disabled:cursor-wait text-[#FFF6E4] text-base font-semibold transition-smooth cursor-pointer";
/** A second choice beside a main button. */
export const quiet = "h-12 px-5 rounded-full border border-[#5F252D] text-[#5F252D] hover:bg-[#5F252D] hover:text-[#FFF6E4] disabled:opacity-60 text-base font-semibold transition-smooth inline-flex items-center justify-center cursor-pointer";
export const link = "text-[#5F252D] font-medium underline underline-offset-4 decoration-[#5F252D]/35 hover:decoration-[#5F252D]";
/** The main button on a light page. */
export const main = "h-12 px-6 rounded-full bg-[#5F252D] hover:bg-[#461920] disabled:opacity-60 disabled:cursor-wait text-[#FFF6E4] text-base font-semibold transition-smooth inline-flex items-center justify-center gap-2 cursor-pointer";
