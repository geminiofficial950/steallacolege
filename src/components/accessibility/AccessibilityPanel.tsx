"use client";
// Navbar "Accessibility" button + the options panel it opens. Visitors switch on what helps them
// (bigger text, contrast, underlined links, readable font, spacing, no animations); the choice is
// saved (a11yPrefs.ts) and applied site-wide. HeaderOne renders the button in the desktop and the
// mobile icon groups and the panel once; the homepage banner can also open it
// (openAccessibilityPanel). Styles: globals.css → "Accessibility panel".
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Accessibility,
  ALargeSmall,
  Contrast,
  Underline,
  BookOpen,
  Rows3,
  CirclePause,
  RotateCcw,
  Keyboard,
  X,
} from "lucide-react";
import {
  DEFAULT_PREFS,
  OPEN_A11Y_PANEL_EVENT,
  openAccessibilityPanel,
  setPrefs,
  useA11yPrefs,
  type A11yPrefs,
} from "./a11yPrefs";

/** round navbar button that opens the panel */
export const AccessibilityButton = ({ className = "" }: { className?: string }) => (
  <button
    type="button"
    className={`header-one-actions__btn a11y-nav-btn ${className}`}
    aria-label="Accessibility options"
    aria-haspopup="dialog"
    title="Accessibility options"
    onClick={openAccessibilityPanel}
  >
    <Accessibility aria-hidden="true" />
  </button>
);

type ToggleKey = Exclude<keyof A11yPrefs, "textSize">;
const TOGGLES: { key: ToggleKey; label: string; hint: string; Icon: typeof Contrast }[] = [
  { key: "contrast", label: "High contrast", hint: "Stronger colours", Icon: Contrast },
  { key: "underlineLinks", label: "Underline links", hint: "Spot every link", Icon: Underline },
  { key: "readableFont", label: "Readable font", hint: "Plain, clear letters", Icon: BookOpen },
  { key: "spacing", label: "Text spacing", hint: "More space between lines", Icon: Rows3 },
  { key: "stopMotion", label: "Stop animations", hint: "Pause slides and effects", Icon: CirclePause },
];
const KEYBOARD_TIPS: { keys: string[]; text: string }[] = [
  { keys: ["Tab"], text: "Move to the next link or button. Your first Tab shows a “Skip to main content” button." },
  { keys: ["Shift", "Tab"], text: "Go back to the previous link or button." },
  { keys: ["Enter"], text: "Open a link or press a button (Space works on buttons too)." },
  { keys: ["Esc"], text: "Close menus and pop-ups, including this panel." },
  { keys: ["←", "→"], text: "Switch between tabs on course pages." },
];
const TEXT_SIZES: { value: A11yPrefs["textSize"]; label: string; name: string }[] = [
  { value: 0, label: "A", name: "Normal text" },
  { value: 1, label: "A+", name: "Larger text" },
  { value: 2, label: "A++", name: "Largest text" },
];

const AccessibilityPanel = () => {
  const prefs = useA11yPrefs();
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);

  const close = useCallback(() => setOpen(false), []);

  // open from the navbar buttons or the homepage banner
  useEffect(() => {
    const onOpen = () => {
      returnFocusRef.current = document.activeElement as HTMLElement | null;
      setOpen(true);
    };
    window.addEventListener(OPEN_A11Y_PANEL_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_A11Y_PANEL_EVENT, onOpen);
  }, []);

  // while open: focus inside, Escape closes, Tab stays inside the panel; focus goes back on close
  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
        return;
      }
      if (e.key !== "Tab" || !panelRef.current) return;
      const items = panelRef.current.querySelectorAll<HTMLElement>("button:not([disabled]), a[href]");
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      returnFocusRef.current?.focus?.();
    };
  }, [open, close]);

  const changed = JSON.stringify(prefs) !== JSON.stringify(DEFAULT_PREFS);

  return (
    <div className={`a11y-panel-root${open ? " is-open" : ""}`} aria-hidden={!open}>
      <div className="a11y-panel-backdrop" onClick={close} />
      <div
        ref={panelRef}
        className="a11y-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="a11y-panel-title"
        aria-describedby="a11y-panel-desc"
      >
        <div className="a11y-panel__head">
          <span className="a11y-panel__badge" aria-hidden="true">
            <Accessibility />
          </span>
          <div>
            <h2 id="a11y-panel-title" className="a11y-panel__title">
              Accessibility options
            </h2>
            <p id="a11y-panel-desc" className="a11y-panel__desc">
              Make this website easier to see and use. Your choices are saved on this device.
            </p>
          </div>
          <button
            ref={closeRef}
            type="button"
            className="a11y-panel__close"
            aria-label="Close accessibility options"
            onClick={close}
            tabIndex={open ? 0 : -1}
          >
            <X aria-hidden="true" />
          </button>
        </div>

        <div className="a11y-panel__body">
          <div className="a11y-panel__group" role="group" aria-labelledby="a11y-text-size-label">
            <div className="a11y-panel__group-head">
              <ALargeSmall aria-hidden="true" />
              <span id="a11y-text-size-label">Text size</span>
            </div>
            <div className="a11y-panel__sizes">
              {TEXT_SIZES.map((s) => (
                <button
                  key={s.value}
                  type="button"
                  className="a11y-panel__size"
                  aria-pressed={prefs.textSize === s.value}
                  aria-label={s.name}
                  tabIndex={open ? 0 : -1}
                  onClick={() => setPrefs({ ...prefs, textSize: s.value })}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <div className="a11y-panel__grid">
            {TOGGLES.map(({ key, label, hint, Icon }) => (
              <button
                key={key}
                type="button"
                className="a11y-panel__tile"
                aria-pressed={prefs[key]}
                tabIndex={open ? 0 : -1}
                onClick={() => setPrefs({ ...prefs, [key]: !prefs[key] })}
              >
                <Icon aria-hidden="true" />
                <span className="a11y-panel__tile-label">{label}</span>
                <span className="a11y-panel__tile-hint">{hint}</span>
                <span className="a11y-panel__tile-state" aria-hidden="true">
                  {prefs[key] ? "On" : "Off"}
                </span>
              </button>
            ))}
          </div>

          {/* keyboard help: how Tab and the other keys move around the site */}
          <div className="a11y-panel__keys" role="group" aria-labelledby="a11y-keys-label">
            <div className="a11y-panel__group-head">
              <Keyboard aria-hidden="true" />
              <span id="a11y-keys-label">Use the keyboard</span>
            </div>
            <dl className="a11y-panel__keylist">
              {KEYBOARD_TIPS.map(({ keys, text }) => (
                <div key={text} className="a11y-panel__keyrow">
                  <dt>
                    {keys.map((k, i) => (
                      <span key={k}>
                        {i > 0 && <span className="a11y-panel__plus">+</span>}
                        <kbd className="a11y-panel__kbd">{k}</kbd>
                      </span>
                    ))}
                  </dt>
                  <dd>{text}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <div className="a11y-panel__foot">
          <button
            type="button"
            className="a11y-panel__reset"
            onClick={() => setPrefs(DEFAULT_PREFS)}
            disabled={!changed}
            tabIndex={open ? 0 : -1}
          >
            <RotateCcw aria-hidden="true" /> Reset all
          </button>
          <Link href="/accessibility" className="a11y-panel__link" onClick={close} tabIndex={open ? 0 : -1}>
            Our accessibility statement
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AccessibilityPanel;
