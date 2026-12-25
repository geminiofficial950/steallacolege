"use client";
// Right-hand navbar decoration (CHRISTMAS=true, see src/config/seasonal.ts): a small hand-drawn SVG
// Christmas tree with a snowman hiding behind it. Every few seconds the snowman waddles out to the
// left, waves, and slips back behind the tree. Pure SVG + CSS (transform/opacity only, no extra
// download). Decorative: hidden from screen readers, ignores the pointer; reduced-motion visitors
// get a still scene with the snowman peeking out.
//
// Geometry (viewBox units): tree centred at x=66; the snowman's hiding spot is also x=66, fully
// inside the tree's silhouette, and it peeks out to x=32 — clear of the tree's left edge.
//
// Every moving part is its own layer over the same 96 x 74 box. Browsers move whole layers on the
// graphics card, but repaint the full drawing 60x a second when a part inside an <svg> moves.
// Percentages below are the viewBox positions: x / 96, (y + 2) / 74.

import type { ReactNode } from "react";

const CSS = `
  .xmas-snowtree { display: flex; align-items: center; justify-content: center; }
  .xmas-snowtree .xs-stage { position: relative; height: 100%; max-width: 100%; aspect-ratio: 96 / 74; }
  .xmas-snowtree .xs-stage div { position: absolute; inset: 0; }
  .xmas-snowtree .xs-stage svg { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
  .xmas-snowtree .xs-snowman {
    animation: xsPeek 9s ease-in-out infinite;
  }
  .xmas-snowtree .xs-waddle {
    transform-origin: 68.75% 86.49%; /* 66, 62 */
    animation: xsWaddle 0.45s ease-in-out infinite alternate;
  }
  .xmas-snowtree .xs-wave {
    transform-origin: 62.5% 62.16%; /* 60, 44 */
    animation: xsWave 9s ease-in-out infinite;
  }
  .xmas-snowtree .xs-light {
    position: absolute;
    width: 3.125%; /* radius 1.5 */
    aspect-ratio: 1;
    border-radius: 50%;
    transform: translate(-50%, -50%);
    animation: xsTwinkle 1.6s ease-in-out infinite alternate;
  }
  .xmas-snowtree .xs-star {
    transform-origin: 68.75% 7.73%; /* 66, 3.7 */
    animation: xsStar 2.4s ease-in-out infinite alternate;
  }
  @keyframes xsPeek {
    0%, 28% { transform: translateX(0); }
    40%, 72% { transform: translateX(-35.42%); } /* 34 / 96 */
    84%, 100% { transform: translateX(0); }
  }
  @keyframes xsWaddle {
    from { transform: rotate(-4deg); }
    to { transform: rotate(4deg); }
  }
  @keyframes xsWave {
    0%, 44% { transform: rotate(0deg); }
    48% { transform: rotate(-35deg); }
    52% { transform: rotate(0deg); }
    56% { transform: rotate(-35deg); }
    60% { transform: rotate(0deg); }
    64% { transform: rotate(-35deg); }
    68%, 100% { transform: rotate(0deg); }
  }
  @keyframes xsTwinkle {
    from { opacity: 1; }
    to { opacity: 0.35; }
  }
  @keyframes xsStar {
    from { transform: scale(1); }
    to { transform: scale(1.18); }
  }
  @media (prefers-reduced-motion: reduce) {
    .xmas-snowtree .xs-snowman { animation: none; transform: translateX(-35.42%); }
    .xmas-snowtree .xs-waddle,
    .xmas-snowtree .xs-wave,
    .xmas-snowtree .xs-light,
    .xmas-snowtree .xs-star { animation: none; }
  }
`;

const LIGHTS = [
  { x: 60, y: 22, c: "#e63946", d: "0s" },
  { x: 70, y: 24, c: "#f4c542", d: "0.5s" },
  { x: 71, y: 34, c: "#f4c542", d: "0.9s" },
  { x: 57, y: 39, c: "#e63946", d: "0.3s" },
  { x: 76, y: 50, c: "#e63946", d: "1.1s" },
  { x: 62, y: 53, c: "#f4c542", d: "0.7s" },
  { x: 51, y: 56, c: "#e63946", d: "1.3s" },
  { x: 82, y: 58, c: "#f4c542", d: "0.2s" },
];

const Layer = ({ children }: { children: ReactNode }) => (
  <svg viewBox="0 -2 96 74" focusable="false">
    {children}
  </svg>
);

const ChristmasSnowmanTree = ({ className = "" }: { className?: string }) => (
  <div className={`xmas-snowtree ${className}`} aria-hidden="true">
    <div className="xs-stage">
      {/* snowman first, so the tree is drawn over him while he hides */}
      <div className="xs-snowman">
        <div className="xs-waddle">
          {/* stick arms; the left one waves */}
          <div className="xs-wave">
            <Layer>
              <path d="M60 44 L53 39 M55.5 40.8 L54.5 37.8" stroke="#6b3f1f" strokeWidth="1.3" strokeLinecap="round" fill="none" />
            </Layer>
          </div>
          <Layer>
            <path d="M72 44 L79 40" stroke="#6b3f1f" strokeWidth="1.3" strokeLinecap="round" fill="none" />
            {/* body */}
            <circle cx="66" cy="53" r="9" fill="#f7fbff" stroke="#cfe0ee" strokeWidth="0.8" />
            <circle cx="66" cy="41" r="6.5" fill="#f7fbff" stroke="#cfe0ee" strokeWidth="0.8" />
            <circle cx="66" cy="31" r="5" fill="#f7fbff" stroke="#cfe0ee" strokeWidth="0.8" />
            <circle cx="66" cy="40" r="0.8" fill="#222" />
            <circle cx="66" cy="43.5" r="0.8" fill="#222" />
            <circle cx="66" cy="50" r="0.9" fill="#222" />
            {/* scarf */}
            <path d="M60.5 35.4 Q66 38 71.5 35.4 L71.5 37.4 Q66 40 60.5 37.4 Z" fill="#d63a3a" />
            <rect x="67.6" y="37" width="2.2" height="6" rx="0.8" fill="#d63a3a" />
            {/* face: eyes + carrot nose pointing the way he peeks */}
            <circle cx="64.2" cy="30" r="0.8" fill="#222" />
            <circle cx="67.8" cy="30" r="0.8" fill="#222" />
            <path d="M66 31.2 L61.5 32.3 L66 32.8 Z" fill="#f08a24" />
            {/* top hat */}
            <rect x="62" y="19" width="8" height="7" rx="0.6" fill="#1d1d2b" />
            <rect x="62" y="23.6" width="8" height="1.4" fill="#d63a3a" />
            <rect x="60" y="25.5" width="12" height="1.6" rx="0.8" fill="#1d1d2b" />
          </Layer>
        </div>
      </div>

      {/* tree */}
      <Layer>
        <rect x="62.5" y="60" width="7" height="9" rx="1" fill="#6b3f1f" />
        <path d="M66 26 L90 62 Q66 66 42 62 Z" fill="#1e7a4c" />
        <path d="M44 62 Q66 66 88 62" stroke="#ffffff" strokeOpacity="0.9" strokeWidth="2.2" strokeLinecap="round" fill="none" />
        <path d="M66 14 L84 44 Q66 48 48 44 Z" fill="#23905a" />
        <path d="M50 44 Q66 48 82 44" stroke="#ffffff" strokeOpacity="0.9" strokeWidth="2" strokeLinecap="round" fill="none" />
        <path d="M66 4 L78 27 Q66 30 54 27 Z" fill="#2aa368" />
        <path d="M56 27 Q66 30 76 27" stroke="#ffffff" strokeOpacity="0.9" strokeWidth="1.8" strokeLinecap="round" fill="none" />
        <path d="M66 4 L70.5 12.5 Q66 14.5 61.5 12.5 Z" fill="#ffffff" fillOpacity="0.92" />
      </Layer>

      {/* twinkling lights */}
      {LIGHTS.map((l) => (
        <span
          key={`${l.x}-${l.y}`}
          className="xs-light"
          style={{
            left: `${(l.x / 96) * 100}%`,
            top: `${((l.y + 2) / 74) * 100}%`,
            background: l.c,
            animationDelay: l.d,
          }}
        />
      ))}

      {/* star */}
      <div className="xs-star">
        <Layer>
          <polygon
            points="66,-0.5 67.12,2.46 70.28,2.61 67.81,4.59 68.65,7.64 66,5.9 63.35,7.64 64.19,4.59 61.72,2.61 64.88,2.46"
            fill="#f4c542"
            stroke="#fff3c4"
            strokeWidth="0.4"
          />
        </Layer>
      </div>
    </div>
    <style>{CSS}</style>
  </div>
);

export default ChristmasSnowmanTree;
