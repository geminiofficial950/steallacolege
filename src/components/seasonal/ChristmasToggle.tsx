"use client";
// Stop / play button for all the Christmas effects: a round floating button stacked just above the
// floating call button (FloatingCall.tsx, bottom left; the offsets below follow .floating-call in
// globals.css at each breakpoint). HeaderOne renders it once, outside the fixed header.
// The label is kept for screen readers and as the hover tooltip.
import { FiPause } from "react-icons/fi";
import { FaRegSnowflake } from "react-icons/fa";
import { setChristmasOff, useChristmasOff } from "./christmasSwitch";

// call button: 52px at bottom 40px (left 44 / 19 / 24px); phones 46px at bottom 20px, left 12px.
// This button is a little smaller and centred on the call button's column, 12px above it.
const CSS = `
  .xmas-toggle-float {
    position: fixed;
    left: 48px;
    bottom: 104px;            /* 40 + 52 + 12 */
    z-index: 98;              /* same layer as the call button */
    width: 44px;
    height: 44px;
    border-radius: 50%;
    border: 1px solid rgba(252, 195, 31, 0.55);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0;
    background: #161439;      /* navbar navy */
    color: #fcc31f;           /* gold, as it was in the navbar */
    box-shadow: 0 8px 22px rgba(22, 20, 57, 0.4);
    cursor: pointer;
    transition: transform 0.25s ease, box-shadow 0.25s ease;
  }
  .xmas-toggle-float:hover { transform: scale(1.08); }
  .xmas-toggle-float:focus-visible { outline: 2px solid #fcc31f; outline-offset: 3px; }
  .xmas-toggle-float svg { width: 20px; height: 20px; }
  @media (max-width: 1199.98px) {
    .xmas-toggle-float { left: 23px; bottom: 96px; }   /* call: left 19, bottom 32 */
  }
  @media (max-width: 991.98px) {
    .xmas-toggle-float { left: 28px; }                  /* call: left 24 */
  }
  @media (max-width: 767.98px) {
    /* call: 46px at left 12, bottom 20 */
    .xmas-toggle-float { left: 15px; bottom: 76px; width: 40px; height: 40px; }
    .xmas-toggle-float svg { width: 18px; height: 18px; }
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
        <span className="xmas-toggle__label">{label}</span>
      </button>
      <style>{CSS}</style>
    </>
  );
};

export default ChristmasToggle;
