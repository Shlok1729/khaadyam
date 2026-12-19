"use client";

import React, { useState, useTransition } from "react";

/** A form for a server action. It shows the reply and keeps what was typed if there is a problem. */
export function ActionForm({ action, children, translate = (reply) => reply, once, onDone, className = "flex flex-col gap-4" }: {
  action: (form: FormData) => Promise<{ error?: string; ok?: string }>;
  children: React.ReactNode;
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
