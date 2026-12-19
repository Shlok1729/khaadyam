import type { Metadata } from "next";
import { MemoryWall } from "@/components/MemoryWall";

export const metadata: Metadata = {
  title: "The memory wall",
  description: "Food memories from our customers' grandparents' kitchens. Write yours, and we will hang it on the wall.",
  alternates: { canonical: "/memory-wall" },
};

export default function MemoryWallPage() {
  return <MemoryWall />;
}
