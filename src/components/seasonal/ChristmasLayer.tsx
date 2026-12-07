"use client";
// Client-side entry for the homepage Christmas pieces (rendered only when CHRISTMAS=true, see
// src/config/seasonal.ts). The pieces are loaded with next/dynamic from here, a client component,
// rather than from the server-rendered HomeOne: using dynamic() for client components inside a
// server component triggered Next 15's "Expected clientReferenceManifest to be defined" dev error.
// ssr: false — they are pure browser effects (WebGL / Lottie), and visitors download none of their
// code when Christmas is off.
import dynamic from "next/dynamic";
import ChristmasToggle from "./ChristmasToggle";
import { useChristmasOff } from "./christmasSwitch";
import { useStopMotion } from "@/components/accessibility/a11yPrefs";

const ChristmasAtmosphere = dynamic(() => import("./ChristmasAtmosphere"), { ssr: false });
const ChristmasTree = dynamic(() => import("./ChristmasTree"), { ssr: false });
const ChristmasSleigh = dynamic(() => import("./ChristmasSleigh"), { ssr: false });
const ChristmasNavTrees = dynamic(() => import("./ChristmasNavTrees"), { ssr: false });
const ChristmasTabletTree = dynamic(() => import("./ChristmasTabletTree"), { ssr: false });

// part="sleigh": the sleigh lane, rendered inside the navbar (HeaderOne), behind the menu text
// part="navTrees": a small tree just before "Home" (side="left") or just after "About Us"
//                  (side="right"), rendered inside that menu half (≥1400px)
// part="tabletTree": one of the same two trees beside the icons (side="left") or the menu button
//                    (side="right") on tablets / iPhone Duo (768–991px)
// part="effects": snow + mist (fixed, full screen) and the tree (portalled into the newsletter band)
// part="toggle": the floating stop/play button, just above the floating call button (bottom left)
type Part = "sleigh" | "navTrees" | "tabletTree" | "toggle" | "effects";

const ChristmasLayer = ({ part, side = "left" }: { part: Part; side?: "left" | "right" }) => {
  // the visitor's stop button (ChristmasToggle) switches every piece off; the button itself stays
  // "Stop animations" in the Accessibility panel switches the effects off as well
  const stopMotion = useStopMotion();
  const off = useChristmasOff() || stopMotion;

  if (part === "sleigh") return off ? null : <ChristmasSleigh />;
  if (part === "navTrees") return off ? null : <ChristmasNavTrees side={side} />;
  if (part === "tabletTree") return off ? null : <ChristmasTabletTree side={side} />;
  // the stop/play button stays in both states, so the visitor can switch the effects back on
  if (part === "toggle") return <ChristmasToggle />;
  if (off) return null;
  return (
    <>
      <ChristmasAtmosphere />
      <ChristmasTree />
    </>
  );
};

export default ChristmasLayer;
