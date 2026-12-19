"use client";

import { useCallback, useSyncExternalStore } from "react";

// State kept in localStorage, shared by every component and browser tab.
const memory = new Map<string, string>();
const cache = new Map<string, { raw: string | null; value: unknown }>();
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function readRaw(key: string) {
  try {
    return localStorage.getItem(key) ?? memory.get(key) ?? null;
  } catch {
    return memory.get(key) ?? null; // Storage is blocked; keep it for this visit only.
  }
}

/** `parse` and `fallback` must be defined outside the component so they stay the same. */
export function usePersisted<T>(key: string, fallback: T, parse: (value: unknown) => T) {
  const read = useCallback((): T => {
    const raw = readRaw(key);
    const cached = cache.get(key);
    if (cached && cached.raw === raw) return cached.value as T;
    let value = fallback;
    if (raw !== null) {
      try {
        value = parse(JSON.parse(raw));
      } catch {
        value = fallback;
      }
    }
    cache.set(key, { raw, value });
    return value;
  }, [key, fallback, parse]);

  const value = useSyncExternalStore(subscribe, read, () => fallback);

  const update = useCallback(
    (next: T | ((previous: T) => T)) => {
      const raw = JSON.stringify(next instanceof Function ? next(read()) : next);
      try {
        localStorage.setItem(key, raw);
        memory.delete(key);
      } catch {
        memory.set(key, raw);
      }
      listeners.forEach((listener) => listener());
    },
    [key, read]
  );

  return [value, update] as const;
}
