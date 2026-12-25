"use client";
import { useEffect } from "react";

// begins once the page has started up: React must first find the HTML as the server sent it
const START_AFTER_MS = 2500;
// The parts of a page that scroll. Fixed pieces (header, call button, Christmas decorations) are left alone.
const AREAS = 'main section, main [class*="-area"], main [class*="__area"], footer';

/**
 * Endless CSS animations keep costing time on every frame, even far below the screen, and that is what
 * made scrolling heavy. This pauses them in every section that is out of view and lets them carry on
 * just before the section comes back (styles: [data-offscreen] in globals.css).
 */
const PauseOffscreenAnimations = () => {
  useEffect(() => {
    const watched = new WeakSet<Element>();
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => entry.target.toggleAttribute("data-offscreen", !entry.isIntersecting)),
      { rootMargin: "200px 0px" }
    );

    const watch = (target: EventTarget | null) => {
      if (!(target instanceof Element)) return;
      // the outermost section, so one switch covers everything inside it
      let area = target.closest(AREAS);
      for (let outer = area; outer; outer = outer.parentElement?.closest(AREAS) ?? null) area = outer;
      if (!area || watched.has(area)) return;
      watched.add(area);
      observer.observe(area);
    };

    // animations that are already running, then every one that starts later (other pages included)
    const onStart = (event: AnimationEvent) => watch(event.target);
    const timer = window.setTimeout(() => {
      document.getAnimations().forEach((animation) => {
        if (animation.effect instanceof KeyframeEffect) watch(animation.effect.target);
      });
      document.addEventListener("animationstart", onStart);
    }, START_AFTER_MS);

    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("animationstart", onStart);
      observer.disconnect();
      document.querySelectorAll("[data-offscreen]").forEach((el) => el.removeAttribute("data-offscreen"));
    };
  }, []);

  return null;
};

export default PauseOffscreenAnimations;
