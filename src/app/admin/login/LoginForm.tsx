"use client";

import { useActionState } from "react";
import { box, main } from "@/lib/styles";
import { login } from "../actions";

export function LoginForm() {
  const [error, action, pending] = useActionState(login, "");
  return (
    <form action={action} className="flex flex-col gap-5">
      <label className="flex flex-col gap-1.5 text-base font-medium">
        Kitchen password
        <input name="password" type="password" required autoComplete="current-password" className={box} />
      </label>
      {error && <p role="alert" className="px-4 py-3 rounded-xl bg-[#F6E1DA] text-base text-[#7A1F14]">{error}</p>}
      <button disabled={pending} className={`${main} h-14`}>{pending ? "Opening…" : "Open the kitchen"}</button>
    </form>
  );
}
