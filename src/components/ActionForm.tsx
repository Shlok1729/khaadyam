"use client";

import React, { useState, useTransition } from "react";

export const input = "w-full p-3 bg-white border border-[#D9CFBF] rounded-xl text-sm font-normal text-[#1D1A17]";
export const primary = "bg-[#5F252D] hover:bg-[#461920] disabled:opacity-60 text-[#F4EFE6] px-6 py-3 rounded-full text-sm font-semibold cursor-pointer";
export const secondary = "border border-[#5F252D] text-[#5F252D] hover:bg-[#E9DFCE] disabled:opacity-60 px-5 py-2.5 rounded-full text-xs font-semibold cursor-pointer";

export function Field({ label, hint, ...props }: { label: string; hint?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="flex flex-col gap-1 text-xs font-semibold">
      {label}
      <input {...props} className={input} />
      {hint && <span className="font-normal text-[#6B6157]">{hint}</span>}
    </label>
  );
}

/** A form for a server action. It shows the reply and keeps what was typed if there is a problem. */
export function ActionForm({ action, children, confirm, translate = (reply) => reply, once, onDone, className = "flex flex-col gap-4" }: {
  action: (form: FormData) => Promise<{ error?: string; ok?: string }>;
  children: React.ReactNode;
  /** Asked before sending. */
  confirm?: string;
  /** Puts the reply in another language. */
  translate?: (reply: string) => string;
  /** Leaves only the reply once it has worked. */
  once?: boolean;
  /** Called once it has worked. */
  onDone?: (form: HTMLFormElement) => void;
  className?: string;
}) {
  const [result, setResult] = useState<{ error?: string; ok?: string }>({});
  const [pending, startTransition] = useTransition();
  return (
    // method="post" keeps passwords out of the address bar if the page is still loading.
    <form
      method="post"
      className={className}
      onSubmit={(event) => {
        event.preventDefault();
        if (confirm && !window.confirm(confirm)) return;
        const element = event.currentTarget;
        const form = new FormData(element, (event.nativeEvent as SubmitEvent).submitter);
        startTransition(async () => {
          setResult({});
          const reply = await action(form);
          startTransition(() => {
            setResult(reply ?? {});
            if (reply?.ok) onDone?.(element);
          });
        });
      }}
    >
      {!(once && result.ok) && <fieldset disabled={pending} className="contents">{children}</fieldset>}
      {result.error && <p role="alert" className="px-4 py-3 rounded-xl bg-[#F6E1DA] text-base text-[#7A1F14]">{translate(result.error)}</p>}
      {result.ok && <p role="status" className="px-4 py-3 rounded-xl bg-[#E6EBDC] text-base text-[#34491F]">{translate(result.ok)}</p>}
    </form>
  );
}
