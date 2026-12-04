"use client";
// Stop / play button for all the Christmas effects: a round floating button stacked just above the
// floating call button (FloatingCall.tsx, bottom left; the offsets below follow .floating-call in
// globals.css at each breakpoint). HeaderOne renders it once, outside the fixed header.
// Shows "Stop" (or "Play" once off); the full label is kept for screen readers and as the tooltip.
import { FiPause } from "react-icons/fi";
import { FaRegSnowflake } from "react-icons/fa";
import { setChristmasOff, useChristmasOff } from "./christmasSwitch";

// call button: 52px at bottom 40px (left 44 / 19 / 24px); phones 46px at bottom 20px, left 12px.
// This button is a pill (icon + "Stop" / "Play"), left-aligned with the call button, 12px above it.
const CSS = `
  .xmas-toggle-float {
    position: fixed;
    left: 44px;
    bottom: 104px;            /* 40 + 52 + 12 */
    z-index: 98;              /* same layer as the call button */
    height: 44px;
    border-radius: 22px;
    border: 1px solid rgba(252, 195, 31, 0.55);
    display: inline-flex;
    align-items: center;
    gap: 7px;
    padding: 0 16px 0 13px;
    background: #161439;      /* navbar navy */
    color: #fcc31f;           /* gold, as it was in the navbar */
    font-size: 15px;
    font-weight: 600;
    line-height: 1;
    white-space: nowrap;
    box-shadow: 0 8px 22px rgba(22, 20, 57, 0.4);
    cursor: pointer;
    transition: transform 0.25s ease, box-shadow 0.25s ease;
  }
  .xmas-toggle-float:hover { transform: scale(1.05); }
  .xmas-toggle-float:focus-visible { outline: 2px solid #fcc31f; outline-offset: 3px; }
  .xmas-toggle-float svg { width: 18px; height: 18px; flex: 0 0 auto; }
  @media (max-width: 1199.98px) {
    .xmas-toggle-float { left: 19px; bottom: 96px; }   /* call: left 19, bottom 32 */
  }
  @media (max-width: 991.98px) {
    .xmas-toggle-float { left: 24px; }                  /* call: left 24 */
  }
  @media (max-width: 767.98px) {
    /* call: 46px at left 12, bottom 20 */
    .xmas-toggle-float {
      left: 12px; bottom: 76px; height: 38px; padding: 0 13px 0 11px; gap: 6px; font-size: 14px;
    }
    .xmas-toggle-float svg { width: 16px; height: 16px; }
  }
  .xmas-toggle__label {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
    white-space: nowrap;
  }
`;

const ChristmasToggle = () => {
  const off = useChristmasOff();
  const label = off ? "Play Christmas effects" : "Stop Christmas effects";

  return (
    <>
      <button
        type="button"
        className="xmas-toggle-float"
        aria-pressed={off}
        title={label}
        onClick={() => setChristmasOff(!off)}
      >
        {off ? <FaRegSnowflake aria-hidden="true" /> : <FiPause aria-hidden="true" />}
        {/* short visible text; screen readers get the full label below */}
        <span aria-hidden="true">{off ? "Play" : "Stop"}</span>
        <span className="xmas-toggle__label">{label}</span>
      </button>
      <style>{CSS}</style>
    </>
  );
};

export default ChristmasToggle;
