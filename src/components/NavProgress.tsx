"use client";

import { useEffect, useRef } from "react";

/** The event src/instrumentation-client.ts sends when a move to another page starts. */
export const NAVIGATE_EVENT = "khaadyam:navigate";

/**
 * A thin gold line along the top while the next page loads. It only appears when the move takes longer than a
 * moment, and it finishes as soon as the address changes, which is when the new page is shown.
 */
export function NavProgress() {
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let show = 0, poll = 0, cap = 0, hide = 0;
    const set = (state: string) => bar.current && (bar.current.dataset.state = state);
    const end = () => {
      window.clearTimeout(show);
      window.clearInterval(poll);
      window.clearTimeout(cap);
      if (bar.current?.dataset.state === "running") {
        set("done");
        hide = window.setTimeout(() => set("idle"), 450);
      } else set("idle");
    };
    const start = (event: Event) => {
      const to = new URL((event as CustomEvent<string>).detail, window.location.href);
      // A jump within the same page has nothing to load
      if (to.pathname === window.location.pathname && to.search === window.location.search) return;
      end();
      window.clearTimeout(hide);
      const from = window.location.href;
      show = window.setTimeout(() => set("running"), 120);
      poll = window.setInterval(() => window.location.href !== from && end(), 50);
      cap = window.setTimeout(end, 15000);
    };
    window.addEventListener(NAVIGATE_EVENT, start);
    return () => {
      window.removeEventListener(NAVIGATE_EVENT, start);
      window.clearTimeout(show);
      window.clearInterval(poll);
      window.clearTimeout(cap);
      window.clearTimeout(hide);
    };
  }, []);

  return <div ref={bar} id="nav-progress" data-state="idle" aria-hidden className="print:hidden" />;
}
