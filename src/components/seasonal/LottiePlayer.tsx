"use client";
// Lottie player for the Christmas pieces. The animation is drawn in a Web Worker, so it never holds up
// scrolling or clicks; browsers without worker canvases (old Safari) draw it on the page instead.
// Self-hosted WebAssembly renderer (public/assets/christmas); it never runs code from the file.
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

type LottiePlayerProps = {
  src: string;
  autoplay?: boolean;
  loop?: boolean;
  renderConfig?: DotLottieReactProps["renderConfig"];
  onPlayer?: (player: DotLottie | DotLottieWorker | null) => void;
};

// Rendered in the browser only (ChristmasLayer loads every piece with ssr: false)
const LottiePlayer = ({ src, onPlayer, ...options }: LottiePlayerProps) => {
  const props = {
    ...options,
    src: fullUrl(src),
    dotLottieRefCallback: onPlayer,
    style: { width: "100%", height: "100%" },
  };
  return canDrawInWorker() ? <DotLottieWorkerReact {...props} /> : <DotLottieReact {...props} />;
};

export default LottiePlayer;
