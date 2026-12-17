"use client";

import { useEffect } from "react";

const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const ease = "cubic-bezier(0.16, 1, 0.3, 1)";

/** Calls `update` at most once per frame while the page scrolls. Returns a stop function. */
export function onScroll(update: () => void) {
  let frame = 0;
  const request = () => {
    frame ||= requestAnimationFrame(() => {
      frame = 0;
      update();
    });
  };
  update();
  window.addEventListener("scroll", request, { passive: true });
  window.addEventListener("resize", request);
  return () => {
    cancelAnimationFrame(frame);
    window.removeEventListener("scroll", request);
    window.removeEventListener("resize", request);
  };
}

/**
 * Scroll effects for elements marked in the page:
 *   data-reveal         rises into place the first time it is seen
 *   data-reveal="post"  swings in like a card being put down
 *   data-pop            inside a revealed element, pops in after it
 *   data-drift="40"     moves this many pixels slower than the page
 * Nothing is hidden unless this script is running, so the page still works without it.
 */
export function ScrollEffects() {
  useEffect(() => {
    if (calm()) return;

    const waiting = [...document.querySelectorAll<HTMLElement>("[data-reveal]")].filter((el) => el.getBoundingClientRect().top > window.innerHeight);
    waiting.forEach((el) => el.setAttribute("data-waiting", ""));
    const observer = new IntersectionObserver(
      (entries) =>
        entries.filter((entry) => entry.isIntersecting).forEach(({ target }, index) => {
          observer.unobserve(target);
          target.removeAttribute("data-waiting");
          const delay = index * 90;
          const post = target.getAttribute("data-reveal") === "post";
          target.animate(
            [{ opacity: 0, transform: post ? "translate(60px, 80px) rotate(9deg)" : "translateY(48px)" }, { opacity: 1, transform: "none" }],
            { duration: post ? 1100 : 800, delay, easing: ease, fill: "backwards" }
          );
          target.querySelectorAll("[data-pop]").forEach((el, i) =>
            el.animate([{ opacity: 0, transform: "translateY(-40px) scale(1.5)" }, { opacity: 1, transform: "none" }], {
              duration: 550, delay: delay + 250 + i * 130, easing: ease, fill: "backwards",
            })
          );
        }),
      { rootMargin: "0px 0px -8% 0px" }
    );
    waiting.forEach((el) => observer.observe(el));

    const drifting = [...document.querySelectorAll<HTMLElement>("[data-drift]")];
    const stop = onScroll(() => {
      const progress = Math.min(1, window.scrollY / window.innerHeight);
      drifting.forEach((el) => (el.style.translate = `0 ${(Number(el.dataset.drift) * progress).toFixed(1)}px`));
    });

    return () => {
      stop();
      observer.disconnect();
      waiting.forEach((el) => el.removeAttribute("data-waiting"));
    };
  }, []);
  return null;
}
