import type { Metadata } from "next";
import { OurStory } from "@/components/OurStory";

export const metadata: Metadata = {
  title: "Our story",
  description: "One kitchen in Davangere since 1954. How our chutney powders and pickles are dried, roasted, pounded, rested and sent.",
  alternates: { canonical: "/our-story" },
};

export default function OurStoryPage() {
  return <OurStory />;
}
