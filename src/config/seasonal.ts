// Christmas on the homepage — one switch, read from .env (server-side, no NEXT_PUBLIC_ needed):
//
//   CHRISTMAS=true   → snowfall with real depth + soft drifting winter mist over the homepage, and a
//                      Christmas tree with presents in the newsletter band (ChristmasTree.tsx — Lottie
//                      "Christmas Tree" by JAStudio, LottieFiles, Lottie Simple License),
//                      rendered with three.js (src/components/seasonal/ChristmasAtmosphere.tsx)
//   CHRISTMAS=false  → the normal site (or just leave the line out)
//
// No text/content is added and the brand colours never change. In `next dev`, edit .env and refresh;
// in production the value is baked in at build time, so rebuild/redeploy after changing it.
const isOn = (value: string | undefined) => ["1", "true", "on", "yes"].includes((value ?? "").trim().toLowerCase());

export function isChristmasOn(): boolean {
  return isOn(process.env.CHRISTMAS);
}
