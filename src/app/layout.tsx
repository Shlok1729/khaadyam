import type { Metadata, Viewport } from "next";
import { Tenor_Sans, Noto_Sans_Kannada, Plus_Jakarta_Sans, Caveat } from "next/font/google";
import "./globals.css";
import { NavProgress } from "@/components/NavProgress";
import { Providers } from "@/components/Providers";
import { loadProducts } from "@/lib/products";
import { SITE } from "@/lib/site";

const tenorSans = Tenor_Sans({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-serif",
  display: "swap",
});

const notoKannada = Noto_Sans_Kannada({
  weight: ["400", "500", "600"],
  subsets: ["kannada"],
  variable: "--font-kannada",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const caveat = Caveat({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-handwriting",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: "Khaadyam (ಖಾದ್ಯಂ) · The Taste Your Home Kept", template: "%s · Khaadyam" },
  description:
    "Karnataka chutneys, chatnipudi, masala powders, rice mixes, papads, pickles and snacks from a Davangere kitchen. Order once or every month.",
  openGraph: { siteName: "Khaadyam", type: "website", locale: "en_IN", images: ["/logo.png"] },
};

// Lets the phone bar sit clear of the home indicator on phones with no button.
export const viewport: Viewport = { viewportFit: "cover" };

// Pages are rebuilt in the background at most once a minute.
export const revalidate = 60;

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${tenorSans.variable} ${notoKannada.variable} ${jakarta.variable} ${caveat.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#FAF9F5] text-[#1D1A17]">
        <Providers products={await loadProducts()}>{children}</Providers>
        <NavProgress />
      </body>
    </html>
  );
}
