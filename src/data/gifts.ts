import type { Tenure } from "@/lib/pricing";

// Shown on the monthly box section, and as packing reminders in /admin.
// A gift comes in the last box of each plan, so longer plans collect the earlier ones too.
export const GIFTS: { month: Tenure; kn: string; picture: string; title: string; titleKn: string }[] = [
  { month: 6, kn: "೬", picture: "spoon", title: "Brass bharani spoon", titleKn: "ಹಿತ್ತಾಳೆಯ ಭರಣಿ ಚಮಚ" },
  { month: 9, kn: "೯", picture: "tokku", title: "Seasonal Malnad tokku", titleKn: "ಮಲೆನಾಡು ಮಾವಿನ ತೊಕ್ಕು" },
  { month: 12, kn: "೧೨", picture: "tin", title: "Recipe diary and spice tin", titleKn: "ಅಡುಗೆ ದಿನಚರಿ ಮತ್ತು ಮಸಾಲೆ ಡಬ್ಬಿ" },
];

export const giftInBox = (box: number) => GIFTS.find((gift) => gift.month === box);
