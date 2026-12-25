// Runs the Christmas snow (snowScene.ts) off the page's own thread. Messages from ChristmasAtmosphere.tsx;
// answers "failed" when it cannot draw.
import { createSnowScene, type SnowScene, type SnowSize } from "./snowScene";

export type SnowMessage =
  | { type: "start"; canvas: OffscreenCanvas; size: SnowSize; iconDesigns: number }
  | { type: "icons"; pixels: Uint8ClampedArray; side: number }
  | { type: "resize"; size: SnowSize }
  | { type: "rest"; rest: boolean };

let scene: SnowScene | null = null;

self.onmessage = ({ data }: MessageEvent<SnowMessage>) => {
  if (data.type === "start") {
    try {
      scene = createSnowScene(data.canvas, data.size, data.iconDesigns);
    } catch {
      self.postMessage("failed"); // no WebGL in workers here: the page draws the snow itself
    }
  } else if (data.type === "icons") scene?.setIcons(data.pixels, data.side);
  else if (data.type === "rest") scene?.rest(data.rest);
  else scene?.resize(data.size);
};
