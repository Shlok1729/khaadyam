"use client";

import { useRouter } from "next/navigation";
import React, { useState } from "react";
import { submit, useWords } from "@/app/account/ui";
import { openRazorpay } from "@/lib/openRazorpay";

export function PayButton({ label, className = submit, ...payment }: { label: string; className?: string; mode: "order" | "subscription"; id: string; publicKey: string; razorpayId: string }) {
  const router = useRouter();
  const { translate } = useWords();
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
            setError(problem instanceof Error ? problem.message : "Something went wrong. Please try again.");
          } finally {
            setBusy(false);
          }
        }}
        className={`${className} px-8`}
      >
        {label}
      </button>
      {error && <p role="alert" className="px-4 py-3 rounded-xl bg-[#F6E1DA] text-base text-[#7A1F14]">{translate(error)}</p>}
    </div>
  );
}
