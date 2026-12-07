"use client";
// Visitor accessibility settings from the navbar's Accessibility panel (AccessibilityPanel.tsx).
// Remembered in localStorage, applied as classes on <html> (styles in globals.css → "Accessibility
// panel settings"), and shared live with every part of the page that cares (the banner and logo
// strip pause when "Stop animations" is on). layout.tsx applies the saved classes before the page
// paints, so there is no flash of the default look.
import { useSyncExternalStore } from "react";
import { A11Y_STORAGE_KEY } from "./a11yBoot";

export { A11Y_STORAGE_KEY };

export type A11yPrefs = {
  textSize: 0 | 1 | 2; // 0 = normal, 1 = larger, 2 = largest
  contrast: boolean;
  underlineLinks: boolean;
  readableFont: boolean;
  spacing: boolean;
  stopMotion: boolean;
};

export const DEFAULT_PREFS: A11yPrefs = {
  textSize: 0,
  contrast: false,
  underlineLinks: false,
  readableFont: false,
  spacing: false,
  stopMotion: false,
};

// class on <html> for each setting (text size uses a11y-text-1 / a11y-text-2)
export const PREF_CLASSES: Record<Exclude<keyof A11yPrefs, "textSize">, string> = {
  contrast: "a11y-contrast",
  underlineLinks: "a11y-links",
  readableFont: "a11y-font",
  spacing: "a11y-spacing",
  stopMotion: "a11y-no-motion",
};

const listeners = new Set<() => void>();
let memory: A11yPrefs | null = null; // fallback when localStorage is blocked
let cache: { raw: string | null; prefs: A11yPrefs } | null = null;

function read(): A11yPrefs {
  if (memory) return memory;
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(A11Y_STORAGE_KEY);
  } catch {
    return DEFAULT_PREFS;
  }
  // same object while the stored value is unchanged (useSyncExternalStore needs a stable snapshot)
  if (cache && cache.raw === raw) return cache.prefs;
  let prefs = DEFAULT_PREFS;
  try {
    if (raw) prefs = { ...DEFAULT_PREFS, ...JSON.parse(raw) };
  } catch {
    prefs = DEFAULT_PREFS;
  }
  cache = { raw, prefs };
  return prefs;
}

/** puts the settings on <html> as classes */
export function applyPrefs(prefs: A11yPrefs) {
  const root = document.documentElement;
  root.classList.toggle("a11y-text-1", prefs.textSize === 1);
  root.classList.toggle("a11y-text-2", prefs.textSize === 2);
  (Object.keys(PREF_CLASSES) as (keyof typeof PREF_CLASSES)[]).forEach((k) =>
    root.classList.toggle(PREF_CLASSES[k], prefs[k])
  );
}

export function setPrefs(next: A11yPrefs) {
  try {
    window.localStorage.setItem(A11Y_STORAGE_KEY, JSON.stringify(next));
    memory = null;
  } catch {
    memory = next; // storage blocked: still apply for this page view
  }
  applyPrefs(next);
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === A11Y_STORAGE_KEY) {
      applyPrefs(read());
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function useA11yPrefs(): A11yPrefs {
  return useSyncExternalStore(subscribe, read, () => DEFAULT_PREFS);
}

/** true when the visitor chose "Stop animations" */
export function useStopMotion(): boolean {
  return useA11yPrefs().stopMotion;
}

/** opens the Accessibility panel from anywhere (e.g. the homepage banner's button) */
export const OPEN_A11Y_PANEL_EVENT = "open-accessibility-panel";
export function openAccessibilityPanel() {
  window.dispatchEvent(new CustomEvent(OPEN_A11Y_PANEL_EVENT));
}
