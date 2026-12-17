import type { Metadata } from "next";
import { PantryBrowser } from "@/components/PantryBrowser";

export const metadata: Metadata = {
  title: "Full pantry",
  description: "All Khaadyam chutneys, chatnipudi, masala powders, rice mixes, papads, pickles and snacks.",
  alternates: { canonical: "/pantry" },
};

export default function PantryPage() {
  return <PantryBrowser />;
}
