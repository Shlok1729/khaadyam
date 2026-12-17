"use client";

import { useActionState } from "react";
import { login } from "../actions";

export function LoginForm() {
  const [error, action, pending] = useActionState(login, "");
  return (
    <form action={action} className="flex flex-col gap-4">
      <label className="flex flex-col gap-1 text-xs font-semibold">
        Password
        <input name="password" type="password" required autoComplete="current-password" className="p-3 bg-white border border-[#D9CFBF] rounded-xl text-sm" />
      </label>
      {error && <p role="alert" className="text-sm text-[#B45431]">{error}</p>}
      <button disabled={pending} className="bg-[#5F252D] disabled:opacity-60 text-[#F4EFE6] py-3 rounded-full text-sm font-semibold cursor-pointer">Log in</button>
    </form>
  );
}
