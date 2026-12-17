"use client";

import { useActionState } from "react";
import { findOrder } from "./actions";

const input = "w-full p-3 bg-white border border-[#D9CFBF] rounded-xl text-sm font-normal";

export function TrackForm() {
  const [error, action, pending] = useActionState(findOrder, "");
  return (
    <form action={action} className="flex flex-col gap-4 text-xs font-semibold">
      <label className="flex flex-col gap-1">Order number<input name="number" required maxLength={20} placeholder="KDY-1A2B3C4D" className={input} /></label>
      <label className="flex flex-col gap-1">Mobile number<input name="phone" type="tel" required maxLength={20} className={input} /></label>
      {error && <p role="alert" className="text-sm text-[#B45431]">{error}</p>}
      <button disabled={pending} className="bg-[#5F252D] disabled:opacity-60 text-[#F4EFE6] py-3.5 rounded-full text-sm cursor-pointer">{pending ? "Looking…" : "Find my order"}</button>
    </form>
  );
}
