"use client";
// Christmas atmosphere for the homepage (CHRISTMAS=true in .env, see src/config/seasonal.ts),
// rendered with three.js on the GPU in one transparent, full-screen canvas:
//
//  1. Snow with real depth: ~105 six-armed snowflakes (❄, drawn in the fragment shader, each turning
//     slowly) spread through 3D space. Far flakes are tiny, faint and
//     slow; near flakes are large, out of focus (bokeh) and pass quickly — the parallax is what makes
//     it read as snow rather than stars. Flakes drift on gentle air currents, not straight down.
//     A soft blue-grey rim keeps them visible on the white sections; on navy/violet they glow white.
//     Among them fall a few flat Christmas icons (Santa, gift, tree, snowman, … — christmasIcons.ts),
//     drawn once into a texture atlas and swaying gently instead of spinning.
//  2. Smoke / winter mist: domain-warped fractal noise drifting slowly across the lower part of the
//     screen, tinted with the brand violet so it reads on white and glows softly on dark sections.
//
// All motion is computed in shaders from one time uniform — no per-flake JavaScript each frame — and
// the scene (snowScene.ts) is drawn by a Web Worker, so it never holds up scrolling or clicks.
// The canvas ignores the pointer, sits under the navbar, pixel ratio is capped, rendering pauses with
// the tab, and nothing renders for visitors who ask for reduced motion.
import { useEffect, useRef } from "react";
import { CHRISTMAS_ICONS } from "./christmasIcons";
import type { SnowMessage } from "./snow.worker";
import type { SnowScene, SnowSize } from "./snowScene";

const CELL = 128;
const ATLAS_SIDE = CELL * 4;

// icon atlas: each SVG drawn into a 128px cell of a 512px canvas (4 x 4, 12 used)
async function drawIconAtlas(): Promise<Uint8ClampedArray | null> {
  const atlas = document.createElement("canvas");
  atlas.width = atlas.height = ATLAS_SIDE;
  const ctx = atlas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;
  await Promise.all(
    CHRISTMAS_ICONS.map(
      (svg, i) =>
        new Promise<void>((resolve) => {
          const img = new Image();
          img.onload = () => {
            const pad = 8; // keeps neighbouring icons from bleeding into each other
            ctx.drawImage(img, (i % 4) * CELL + pad, Math.floor(i / 4) * CELL + pad, CELL - pad * 2, CELL - pad * 2);
            resolve();
          };
          img.onerror = () => resolve(); // a broken icon just stays blank
          img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
        }),
    ),
  );
  return ctx.getImageData(0, 0, ATLAS_SIDE, ATLAS_SIDE).data;
}

const readSize = (): SnowSize => ({
  width: window.innerWidth,
  height: window.innerHeight,
  dpr: Math.min(window.devicePixelRatio || 1, 1.5),
});

const ChristmasAtmosphere = () => {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const addCanvas = () => {
      const el = document.createElement("canvas");
      el.style.cssText = "display:block;width:100%;height:100%";
      host.replaceChildren(el);
      return el;
    };

    let disposed = false;
    let worker: Worker | null = null;
    let scene: SnowScene | null = null;
    const icons = drawIconAtlas();

    const drawOnPage = async () => {
      const { createSnowScene } = await import("./snowScene");
      if (disposed) return;
      try {
        scene = createSnowScene(addCanvas(), readSize(), CHRISTMAS_ICONS.length);
      } catch {
        return; // no WebGL: simply no snow
      }
      const pixels = await icons;
      if (pixels && !disposed) scene.setIcons(pixels, ATLAS_SIDE);
    };

    const canvas = addCanvas();
    if (typeof Worker !== "undefined" && "transferControlToOffscreen" in canvas) {
      const snowWorker = new Worker(new URL("./snow.worker.ts", import.meta.url));
      worker = snowWorker;
      // Safari before version 17 has worker canvases without WebGL. Only the worker can tell cheaply:
      // asking for WebGL here would hold up the page (up to 0.7s) while the browser starts it.
      const fallBack = () => {
        if (worker !== snowWorker) return;
        snowWorker.terminate();
        worker = null;
        if (!disposed) void drawOnPage();
      };
      snowWorker.onmessage = fallBack;
      snowWorker.onerror = fallBack;
      const post = (message: SnowMessage, transfer: Transferable[] = []) => snowWorker.postMessage(message, transfer);
      const offscreen = canvas.transferControlToOffscreen();
      post({ type: "start", canvas: offscreen, size: readSize(), iconDesigns: CHRISTMAS_ICONS.length }, [offscreen]);
      void icons.then((pixels) => {
        // a copy is sent, so the pixels are still here if the page has to draw the snow
        if (pixels && worker === snowWorker) post({ type: "icons", pixels, side: ATLAS_SIDE });
      });
    } else {
      void drawOnPage();
    }

    const resize = () => {
      const size = readSize();
      worker?.postMessage({ type: "resize", size } satisfies SnowMessage);
      scene?.resize(size);
    };
    window.addEventListener("resize", resize);

    // Unlike the page itself, a worker goes on drawing behind another tab, and even after the visitor has left,
    // for as long as the browser keeps the page for its back button. So it rests until the page is seen again.
    const restWhileHidden = () =>
      worker?.postMessage({ type: "rest", rest: document.hidden } satisfies SnowMessage);
    restWhileHidden(); // the page may have been opened in a background tab
    document.addEventListener("visibilitychange", restWhileHidden);

    return () => {
      disposed = true;
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", restWhileHidden);
      worker?.terminate();
      scene?.dispose();
      host.replaceChildren();
    };
  }, []);

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className="xmas-atmosphere"
      style={{ position: "fixed", inset: 0, zIndex: 9990, pointerEvents: "none" }}
    />
  );
};

export default ChristmasAtmosphere;
