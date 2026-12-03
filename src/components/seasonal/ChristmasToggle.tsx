"use client";
// Stop / play button for all the Christmas effects, shown in the navbar as one more round icon
// next to email / call (HeaderOne renders it in the desktop contact group and in the mobile icons).
// The label is kept for screen readers and as the hover tooltip.
import { FiPause } from "react-icons/fi";
import { FaRegSnowflake } from "react-icons/fa";
import { setChristmasOff, useChristmasOff } from "./christmasSwitch";

const CSS = `
  /* looks like the email / call buttons beside it; the icon in gold so it reads as the switch */
  .xmas-toggle-nav svg { color: #fcc31f; }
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
        className="header-one-actions__btn xmas-toggle-nav"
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
