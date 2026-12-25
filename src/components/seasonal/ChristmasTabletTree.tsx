"use client";
// The desktop navbar trees, sized for tablets / the iPhone Duo's inner display (768–991px;
// CHRISTMAS=true, see src/config/seasonal.ts). HeaderOne puts side="left" (the Lottie tree from the
// newsletter band) after the email / call icons and side="right" (the SVG tree with the peeking
// snowman) before the menu button; both sit in the flex row, so they never cover the logo or icons.
// Hidden on phones, where the bar has no room for them.
import { useEffect, useState } from "react";
import { TreePlayer } from "./ChristmasTree";
import ChristmasSnowmanTree from "./ChristmasSnowmanTree";
import { useMedia } from "./useMedia";

const CSS = `
  .xmas-tablet-tree { display: none; }
  @media (min-width: 768px) and (max-width: 991.98px) {
    .xmas-tablet-tree {
      display: block;
      flex: 0 0 auto;
      pointer-events: none;
    }
    /* nudged a little in from the icons / menu button, toward the logo */
    .xmas-tablet-tree--left { width: 46px; height: 46px; margin-left: 40px; }
    .xmas-tablet-tree--right { width: 62px; height: 48px; margin-right: 40px; } /* viewBox 96x74; slimmer tablet bar */
  }
`;

const ChristmasTabletTree = ({ side }: { side: "left" | "right" }) => {
  const [still, setStill] = useState<boolean | null>(null);
  const tablet = useMedia("(min-width: 768px) and (max-width: 991.98px)");

  useEffect(() => {
    setStill(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  if (still === null || !tablet) return null;
  return (
    <>
      {side === "left" ? (
        <div className="xmas-tablet-tree xmas-tablet-tree--left" aria-hidden="true">
          <TreePlayer still={still} />
        </div>
      ) : (
        <ChristmasSnowmanTree className="xmas-tablet-tree xmas-tablet-tree--right" />
      )}
      <style>{CSS}</style>
    </>
  );
};

export default ChristmasTabletTree;
