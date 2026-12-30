// Small wrapper round the browser's View Transitions API (Chrome, Edge, Safari 18+, Firefox 144+).
// `kind` is put on <html> while the transition runs, so the view-transition-name rules in
// scss/layout/_course-motion.scss only apply then. Returns false when the browser has no support:
// the caller then just makes the change without a transition.

type ViewTransitionLike = { ready: Promise<void>; finished: Promise<void> };
type DocumentWithVT = Document & {
  startViewTransition?: (update: () => void | Promise<void>) => ViewTransitionLike;
};

let latest = 0;

export const supportsViewTransition = () =>
  typeof document !== "undefined" &&
  typeof (document as DocumentWithVT).startViewTransition === "function" &&
  document.visibilityState === "visible";

export function runViewTransition(
  kind: string,
  update: () => void | Promise<void>,
  onDone?: () => void,
): boolean {
  if (!supportsViewTransition()) return false;
  const id = ++latest;
  const root = document.documentElement;
  root.classList.add(kind);
  const vt = (document as DocumentWithVT).startViewTransition!(update);
  vt.ready.catch(() => {}); // rejected when a newer transition replaces this one
  vt.finished
    .catch(() => {})
    .then(() => {
      if (id !== latest) return; // a newer transition is running and still needs the class
      root.classList.remove(kind);
      onDone?.();
    });
  return true;
}

/** resolves when `ready()` is true, or after `timeout` ms. No requestAnimationFrame here: the browser
 *  pauses it while a view transition waits for its update. */
export function waitForDom(ready: () => boolean, timeout: number): Promise<void> {
  if (ready()) return Promise.resolve();
  return new Promise((resolve) => {
    const done = () => {
      observer.disconnect();
      window.clearTimeout(timer);
      resolve();
    };
    const observer = new MutationObserver(() => ready() && done());
    const timer = window.setTimeout(done, timeout);
    observer.observe(document.body, { childList: true, subtree: true });
  });
}
