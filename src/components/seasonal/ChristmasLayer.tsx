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

const ChristmasAtmosphere = dynamic(() => import("./ChristmasAtmosphere"), { ssr: false });
const ChristmasTree = dynamic(() => import("./ChristmasTree"), { ssr: false });
const ChristmasSleigh = dynamic(() => import("./ChristmasSleigh"), { ssr: false });
const ChristmasNavTrees = dynamic(() => import("./ChristmasNavTrees"), { ssr: false });

// part="sleigh": the sleigh lane, rendered inside the navbar (HeaderOne), behind the menu text
// part="navTrees": two small trees at the far left and right of the navbar (≥1400px)
// part="effects": snow + mist (fixed, full screen) and the tree (portalled into the newsletter band)
// part="toggle": the stop/play button in the navbar, beside the email icon (desktop and mobile)
const ChristmasLayer = ({ part }: { part: "sleigh" | "navTrees" | "toggle" | "effects" }) => {
  // the visitor's stop button (ChristmasToggle) switches every piece off; the button itself stays
  const off = useChristmasOff();

  if (part === "sleigh") return off ? null : <ChristmasSleigh />;
  if (part === "navTrees") return off ? null : <ChristmasNavTrees />;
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
