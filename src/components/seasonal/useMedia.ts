"use client";
import { useSyncExternalStore } from "react";

// Whether a media query matches, kept up to date. Lets a piece that is only shown on some screen
// sizes not load or run at all on the others (CSS alone would hide it but keep it running).
export function useMedia(query: string): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const media = window.matchMedia(query);
      media.addEventListener("change", onChange);
      return () => media.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}
