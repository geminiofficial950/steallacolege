"use client";
// Navbar Christmas decorations (CHRISTMAS=true, see src/config/seasonal.ts), one per menu half:
// side="left" — the same Lottie tree as in the newsletter band (ChristmasTree.tsx), just before
// "Home"; side="right" — an SVG tree with a snowman that peeks out from behind it
// (ChristmasSnowmanTree.tsx), just after "About Us".
// HeaderOne renders each one inside its menu half (.header-one-nav-left / -right, flex rows), as a
// zero-width anchor at the start / end of the row: the tree hangs outside the menu into the empty
// part of the bar, so it follows the menu wherever the layout puts it and never covers a link.
// Wide screens only (≥1400px, the centred-logo layout).
// Decorative: ignores the pointer, hidden from screen readers; still for reduced-motion visitors.
import { useEffect, useState } from "react";
import { TreePlayer } from "./ChristmasTree";
import ChristmasSnowmanTree from "./ChristmasSnowmanTree";
import { useMedia } from "./useMedia";

// px between the tree and the nearest menu link's box; the links' own 16px side padding
// (.header-one-nav in _header.scss) makes it ~44px to the text
const GAP = 28;
const GAP_WIDE = 70; // ≥1800px (big monitors): ~86px to the text

const CSS = `
  .xmas-nav-anchor { display: none; }
  @media (min-width: 1400px) {
    .xmas-nav-anchor {
      display: block;
      position: relative;
      flex: 0 0 0;
      width: 0;
      align-self: stretch;
      pointer-events: none;
    }
    .xmas-nav-tree {
      position: absolute;
      top: 50%;
      z-index: 2;
      pointer-events: none;
    }
    .xmas-nav-tree--left {
      right: ${GAP}px;
      width: 68px;
      height: 68px;
      margin-top: -34px;
    }
    /* tree + room on its left for the snowman to peek out (viewBox 96x74) */
    .xmas-nav-tree--right {
      left: ${GAP}px;
      width: 92px;
      height: 70px;
      margin-top: -35px;
    }
  }
  /* big desktop monitors: plenty of empty bar, so the trees stand further out from the menu */
  @media (min-width: 1800px) {
    .xmas-nav-tree--left { right: ${GAP_WIDE}px; }
    .xmas-nav-tree--right { left: ${GAP_WIDE}px; }
  }
  /* small laptops: the email / call / search icons share the left half, so a smaller left tree */
  @media (min-width: 1400px) and (max-width: 1599.98px) {
    .xmas-nav-tree--left { width: 56px; height: 56px; margin-top: -28px; }
  }
`;

const ChristmasNavTrees = ({ side }: { side: "left" | "right" }) => {
  const [still, setStill] = useState<boolean | null>(null);
  const wide = useMedia("(min-width: 1400px)");

  useEffect(() => {
    setStill(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  if (still === null || !wide) return null;
  return (
    <div className="xmas-nav-anchor" aria-hidden="true">
      {side === "left" ? (
        <div className="xmas-nav-tree xmas-nav-tree--left">
          <TreePlayer still={still} />
        </div>
      ) : (
        <ChristmasSnowmanTree className="xmas-nav-tree xmas-nav-tree--right" />
      )}
      <style>{CSS}</style>
    </div>
  );
};

export default ChristmasNavTrees;
