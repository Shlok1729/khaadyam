import { flushSync } from "react-dom";

/**
 * Runs a state update so that a product's picture seems to move from one place to another:
 * `from` is its picture before the update, `to` finds it afterwards. The picture inside the
 * quick view carries the same name in globals.css. Browsers without view transitions just update.
 */
export function flyBowl(update: () => void, { from, to }: { from?: HTMLElement | null; to?: () => HTMLElement | null | undefined }) {
  if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return update();
  const name = (el: HTMLElement | null | undefined, value: string) => el?.style.setProperty("view-transition-name", value);
  let landed: HTMLElement | null | undefined;
  name(from, "bowl");
  const transition = document.startViewTransition(() => {
    flushSync(update);
    name(from, "");
    landed = to?.();
    name(landed, "bowl");
  });
  transition.ready.catch(() => {}); // Skipped, for example because the tab is hidden. The update still ran.
  transition.finished.finally(() => name(landed, ""));
}
