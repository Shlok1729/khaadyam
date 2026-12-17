"use client";

import { useRouter } from "next/navigation";
import React, { useState } from "react";
import { openRazorpay } from "@/lib/openRazorpay";

export function PayButton({ label, ...payment }: { label: string; mode: "order" | "subscription"; id: string; publicKey: string; razorpayId: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          setError("");
          try {
            if (await openRazorpay({ mode: payment.mode, id: payment.id, key: payment.publicKey, razorpayId: payment.razorpayId })) router.refresh();
          } catch (problem) {
            setError(problem instanceof Error ? problem.message : "Please try again.");
          } finally {
            setBusy(false);
          }
        }}
        className="bg-[#5F252D] hover:bg-[#461920] disabled:opacity-60 text-[#F4EFE6] px-8 py-3.5 rounded-full text-sm font-semibold cursor-pointer"
      >
        {label}
      </button>
      {error && <p role="alert" className="text-sm text-[#B45431]">{error}</p>}
    </div>
  );
}
