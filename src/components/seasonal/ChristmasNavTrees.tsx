"use client";
// Navbar Christmas decorations (CHRISTMAS=true, see src/config/seasonal.ts): on the far left the same
// Lottie tree as in the newsletter band (ChristmasTree.tsx); on the far right an SVG tree with a
// snowman that peeks out from behind it (ChristmasSnowmanTree.tsx).
// Wide screens only (≥1400px, the centred-logo layout); the bar gets extra side padding there
// (.header-one-bar.has-xmas-trees in _header.scss) so the trees never cover the menu or icons.
// Decorative: ignores the pointer, hidden from screen readers; still for reduced-motion visitors.
import { useEffect, useState } from "react";
import { TreePlayer } from "./ChristmasTree";
import ChristmasSnowmanTree from "./ChristmasSnowmanTree";

const CSS = `
  .xmas-nav-tree {
    display: none;
  }
  @media (min-width: 1400px) {
    .xmas-nav-tree {
      display: block;
      position: absolute;
      top: 50%;
      z-index: 2;
      width: 68px;
      height: 68px;
      margin-top: -34px;
      pointer-events: none;
    }
    .xmas-nav-tree--left { left: 10px; }
    /* tree + room on its left for the snowman to peek out (stays inside the bar's 88px padding) */
    .xmas-nav-tree--right {
      right: 4px;
      width: 92px;
      height: 70px;
      margin-top: -35px;
    }
  }
`;

const ChristmasNavTrees = () => {
  const [still, setStill] = useState<boolean | null>(null);

  useEffect(() => {
    setStill(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  if (still === null) return null;
  return (
    <>
      <div className="xmas-nav-tree xmas-nav-tree--left" aria-hidden="true">
        <TreePlayer still={still} />
      </div>
      <ChristmasSnowmanTree className="xmas-nav-tree xmas-nav-tree--right" />
      <style>{CSS}</style>
    </>
  );
};

export default ChristmasNavTrees;
