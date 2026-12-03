"use client";
// Visitor's own on/off switch for the Christmas effects (the stop button, ChristmasToggle.tsx).
// CHRISTMAS=true in .env turns the season on for the site; this lets each visitor stop it for
// themselves. Remembered in localStorage and shared live by every Christmas piece on the page
// (navbar sleigh + trees, snow, mist, newsletter tree), and across open tabs.
import { useSyncExternalStore } from "react";

const KEY = "stella-xmas-effects-off";
const listeners = new Set<() => void>();
// fallback when localStorage is blocked: the choice lasts for this page view only
let memoryOff: boolean | null = null;

function readOff(): boolean {
  try {
    return window.localStorage.getItem(KEY) === "1";
  } catch {
    return false; // storage blocked (private mode etc.): effects stay on
  }
}

export function setChristmasOff(off: boolean) {
  try {
    if (off) window.localStorage.setItem(KEY, "1");
    else window.localStorage.removeItem(KEY);
  } catch {
    // storage blocked: still switch for this page view
    memoryOff = off;
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

/** true when the visitor has stopped the Christmas effects */
export function useChristmasOff(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => memoryOff ?? readOff(),
    () => false
  );
}
