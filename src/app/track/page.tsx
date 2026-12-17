import type { Metadata } from "next";
import { TrackForm } from "./TrackForm";

export const metadata: Metadata = { title: "Track your order", robots: { index: false } };

export default function TrackPage() {
  return (
    <main className="w-full max-w-md mx-auto px-4 py-16">
      <h1 className="font-serif-brand text-3xl md:text-4xl">Track your order</h1>
      <p className="text-sm text-[#5A5048] mt-2 mb-6">Use your order number (KDY-…) or monthly box number (KDS-…).</p>
      <TrackForm />
    </main>
  );
}
