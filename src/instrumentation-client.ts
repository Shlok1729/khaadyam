// Tells the gold loading line (src/components/NavProgress.tsx) that a move to another page has started.
export function onRouterTransitionStart(url: string) {
  window.dispatchEvent(new CustomEvent("khaadyam:navigate", { detail: url }));
}
