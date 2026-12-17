"use client";

import { useKhaadyam } from "@/context/KhaadyamContext";
import { POLICIES } from "@/data/policies";

export function PolicyView({ slug }: { slug: string }) {
  const { lang } = useKhaadyam();
  const policy = POLICIES.find((p) => p.slug === slug)!;
  return (
    <main className="w-full max-w-2xl mx-auto px-4 py-14 md:py-20">
      <h1 className="font-serif-brand text-3xl md:text-5xl text-[#1D1A17]">{lang === "kn" ? policy.titleKn : policy.title}</h1>
      <dl className="mt-8 flex flex-col gap-6">
        {(lang === "kn" ? policy.pointsKn : policy.points).map((point) => (
          <div key={point.heading}>
            <dt className="font-semibold text-[#5F252D]">{point.heading}</dt>
            <dd className="mt-1 text-[#5A5048] leading-relaxed">{point.text}</dd>
          </div>
        ))}
      </dl>
    </main>
  );
}
