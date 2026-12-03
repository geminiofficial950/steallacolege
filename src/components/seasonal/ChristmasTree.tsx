"use client";
// Christmas tree with presents (CHRISTMAS=true, see src/config/seasonal.ts): the LottieFiles
// animation "Christmas Tree" by JAStudio (free under the Lottie Simple License), shown in the empty
// right-hand side of the violet newsletter band. Mounted there with a portal, so the Newsletter
// component itself is unchanged. Wide screens only (≥1400px; narrower, the form needs that space).
//
// Playback: the tree grows in once when the band scrolls into view, then only the finished,
// twinkling part loops — it never shrinks back to the pot. Played with @lottiefiles/dotlottie-react
// (WebAssembly renderer, self-hosted in public/assets/christmas; it never runs code from the file).
// Decorative: no text, ignores the pointer, hidden from screen readers; reduced-motion visitors get
// the finished tree, still.
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { DotLottieReact, setWasmUrl, type DotLottie } from "@lottiefiles/dotlottie-react";

const SRC = "/assets/christmas/christmas-tree.lottie";
const LOOP_FROM = 0.3; // by 30% of the animation the tree has fully grown in

if (typeof window !== "undefined") setWasmUrl("/assets/christmas/dotlottie-player.wasm");

// The tree player, shared with the navbar trees (ChristmasNavTrees.tsx): grows in once, then loops
// only the finished, twinkling part; `still` shows the finished tree with no motion.
export function TreePlayer({ still }: { still: boolean }) {
  const onPlayer = (player: DotLottie | null) => {
    if (!player) return;
    player.addEventListener("load", () => {
      const loopStart = Math.floor(player.totalFrames * LOOP_FROM);
      if (still) {
        player.setFrame(player.totalFrames - 1); // finished tree, no motion
        return;
      }
      // after the one-time grow-in, loop only the twinkling part
      player.addEventListener("complete", () => {
        player.setSegment(loopStart, player.totalFrames - 1);
        player.setLoop(true);
        player.play();
      });
    });
  };

  return (
    <DotLottieReact
      src={SRC}
      autoplay={!still}
      loop={false}
      dotLottieRefCallback={onPlayer}
      style={{ width: "100%", height: "100%" }}
    />
  );
}

function Tree() {
  const hostRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [still, setStill] = useState(false);

  useEffect(() => {
    setStill(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const host = hostRef.current;
    if (!host) return;
    // start (and grow in) only when the band is actually seen
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setVisible(true);
        io.disconnect();
      }
    }, { threshold: 0.35 });
    io.observe(host);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={hostRef} className="xmas-tree" aria-hidden="true">
      {visible && (
        <TreePlayer still={still} />
      )}
      <style>{`
        .xmas-tree {
          display: none;
        }
        /* only where there is clear space to the right of the Subscribe button */
        @media (min-width: 1400px) {
          .xmas-tree {
            display: block;
            position: absolute;
            right: 0.6%;
            top: 50%;
            z-index: 1;
            width: 220px;
            height: 220px;
            margin-top: -110px;
            pointer-events: none;
          }
        }
      `}</style>
    </div>
  );
}

// Mounts the tree inside the newsletter band (which is position: relative) once it exists.
const ChristmasTree = () => {
  const [target, setTarget] = useState<HTMLElement | null>(null);

  useEffect(() => {
    // the band may not be in the DOM yet when this mounts: keep watching until it appears
    const find = () => document.querySelector<HTMLElement>(".newsletter__area");
    const found = find();
    if (found) {
      setTarget(found);
      return;
    }
    const mo = new MutationObserver(() => {
      const el = find();
      if (el) {
        setTarget(el);
        mo.disconnect();
      }
    });
    mo.observe(document.body, { childList: true, subtree: true });
    return () => mo.disconnect();
  }, []);

  return target ? createPortal(<Tree />, target) : null;
};

export default ChristmasTree;
