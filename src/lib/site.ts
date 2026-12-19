// Public business details. Set these in the environment; see .env.example.
export const SITE = {
  url: (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, ""),
  whatsapp: (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "").replace(/\D/g, ""),
  email: process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "kitchen@khaadyam.com",
  fssai: process.env.NEXT_PUBLIC_FSSAI_LICENSE || "",
  instamartUrl: process.env.NEXT_PUBLIC_INSTAMART_URL || "",
  blinkitUrl: process.env.NEXT_PUBLIC_BLINKIT_URL || "",
};

export const whatsappLink = (text: string) =>
  SITE.whatsapp ? `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}` : "";
