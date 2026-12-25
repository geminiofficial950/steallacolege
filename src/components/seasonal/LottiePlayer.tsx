"use client";
// Lottie player for the Christmas pieces. The animation is drawn in a Web Worker, so it never holds up
// scrolling or clicks; browsers without worker canvases (old Safari) draw it on the page instead.
// Self-hosted WebAssembly renderer (public/assets/christmas); it never runs code from the file.
import { useEffect, useRef } from "react";
import {
  DotLottieReact,
  DotLottieWorkerReact,
  setWasmUrl,
  type DotLottie,
  type DotLottieWorker,
  type DotLottieReactProps,
} from "@lottiefiles/dotlottie-react";

// workers resolve addresses on their own, so they need the full one
const fullUrl = (path: string) => new URL(path, window.location.origin).href;

if (typeof window !== "undefined") setWasmUrl(fullUrl("/assets/christmas/dotlottie-player.wasm"));

const canDrawInWorker = () =>
  typeof Worker !== "undefined" &&
  typeof OffscreenCanvas !== "undefined" &&
  "transferControlToOffscreen" in HTMLCanvasElement.prototype;

type Player = DotLottie | DotLottieWorker;

type LottiePlayerProps = {
  src: string;
  autoplay?: boolean;
  loop?: boolean;
  renderConfig?: DotLottieReactProps["renderConfig"];
  onPlayer?: (player: Player | null) => void;
};

// Rendered in the browser only (ChristmasLayer loads every piece with ssr: false)
const LottiePlayer = ({ src, onPlayer, ...options }: LottiePlayerProps) => {
  const playerRef = useRef<Player | null>(null);
  const restingRef = useRef(false);

  // Unlike the page itself, a worker goes on drawing behind another tab, and even after the visitor has left,
  // for as long as the browser keeps the page for its back button. So it rests until the page is seen again.
  const restWhileHidden = () => {
    const player = playerRef.current;
    if (!player) return;
    if (document.hidden) {
      if (player.isFrozen) return; // rests already, because it is scrolled out of view
      restingRef.current = true;
      void player.freeze();
    } else if (restingRef.current) {
      restingRef.current = false;
      void player.unfreeze();
    }
  };

  useEffect(() => {
    document.addEventListener("visibilitychange", restWhileHidden);
    return () => document.removeEventListener("visibilitychange", restWhileHidden);
  }, []);

  const props = {
    ...options,
    src: fullUrl(src),
    // Draw the pictures the animation is made of (24-30 a second), not new ones for every refresh of the screen
    // (60-120): it looks the same, and leaves the processor and graphics card to the videos and to scrolling.
    useFrameInterpolation: false,
    dotLottieRefCallback: (player: Player | null) => {
      playerRef.current = player;
      player?.addEventListener("play", restWhileHidden); // the page was opened in a background tab
      onPlayer?.(player);
    },
    style: { width: "100%", height: "100%" },
  };
  return canDrawInWorker() ? <DotLottieWorkerReact {...props} /> : <DotLottieReact {...props} />;
};

export default LottiePlayer;
