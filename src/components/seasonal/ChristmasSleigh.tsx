"use client";
// Santa's sleigh and reindeer running across the navbar, behind the menu text
// (CHRISTMAS=true, see src/config/seasonal.ts). LottieFiles animation "Santa Claus Sleigh Ride" by
// MJ Mograph (free under the Lottie Simple License): the Lottie plays the reindeer's run cycle,
// CSS carries the whole sleigh across the strip, left to right, again and again.
//
// public/assets/christmas/santa-sleigh.json is that animation with one edit: its root "Null 18"
// layer was tilted -14.5deg (the team climbed diagonally); it is set to 0 so the team runs level.
// (Rotating the player with CSS instead broke its canvas sizing and it drew almost nothing.)
//
// The lane is rendered inside the fixed navbar (HeaderOne, christmas prop), under the nav content.
// Decorative: no text, ignores the pointer, hidden from screen readers, transform-only
// movement, and not shown at all to visitors who ask for reduced motion.
import { useEffect, useState } from "react";
import { DotLottieReact, setWasmUrl } from "@lottiefiles/dotlottie-react";

if (typeof window !== "undefined") setWasmUrl("/assets/christmas/dotlottie-player.wasm");

// In its 4:3 frame the team spans 67% of the width and 24% of the height, centred at 46.5% height,
// so "top: calc(50% - 0.465 * frame height)" centres the team vertically on the navbar.
const CSS = `
  /* fills the navbar; sits under the nav content (.header-one-nav is z-index 1), so the logo,
     links and buttons stay on top. Clipped to the bar so the sleigh never spills over the page */
  .xmas-sleigh-lane {
    position: absolute;
    inset: 0;
    z-index: 0;
    overflow: hidden;
    pointer-events: none;
  }
  /* runs left to right across the bar, again and again */
  .xmas-sleigh {
    position: absolute;
    left: 0;
    top: calc(50% - 107px);
    width: 308px; /* team ~207 x 56px */
    height: 231px;
    transform: translateX(-320px);
    animation: xmasSleighRun 14s linear infinite;
    will-change: transform;
  }
  @keyframes xmasSleighRun {
    from { transform: translateX(-320px); }
    to { transform: translateX(calc(100vw + 20px)); }
  }
  @media (max-width: 991.98px) {
    .xmas-sleigh {
      top: calc(50% - 88px);
      width: 253px; /* team ~170 x 46px */
      height: 190px;
      animation-duration: 11s;
    }
  }
  @media (max-width: 575.98px) {
    .xmas-sleigh {
      top: calc(50% - 65px);
      width: 187px; /* team ~125 x 34px */
      height: 140px;
      animation-duration: 9s;
    }
  }
`;

const ChristmasSleigh = () => {
  const [show, setShow] = useState(false);

  useEffect(() => {
    setShow(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  if (!show) return null;
  return (
    <div className="xmas-sleigh-lane" aria-hidden="true">
      <div className="xmas-sleigh">
        {/* freezeOnOffscreen off: the sleigh starts off-screen and is carried in by CSS; with the
            default (on) the player can stay frozen and draw nothing */}
        <DotLottieReact
          src="/assets/christmas/santa-sleigh.json"
          loop
          autoplay
          renderConfig={{ freezeOnOffscreen: false, autoResize: true }}
          style={{ width: "100%", height: "100%" }}
        />
      </div>
      <style>{CSS}</style>
    </div>
  );
};

export default ChristmasSleigh;
