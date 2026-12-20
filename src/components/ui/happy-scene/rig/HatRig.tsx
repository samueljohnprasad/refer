import React from "react";
import { G } from "react-native-svg";
import { HAT_PARTS } from "../gearArt";
import { HEADPHONES_BAND } from "../gearArt/hat";
import { INK } from "../gearArt/shared";
import { AnimatedEllipse, AnimatedGroup, AnimatedPath } from "./shared";
import type { RigPartProps } from "./types";

type Depth = NonNullable<RigPartProps["depth"]>;

/** depth mode: the band spans the cups, which orbit the head with her yaw (the prototype redraws them each frame) */
function HeadphonesRig({ depth }: { depth: Depth }): React.JSX.Element {
  // the static props are the front-on frame, what shows until the first animated one lands
  const cup = (cx: number, outer: Depth["hpCupL"], inner: Depth["hpInnerL"]) => (
    <>
      <AnimatedEllipse cx={cx} cy={108} rx={10} ry={21} fill="#9FA8DA" stroke={INK} strokeWidth={3} strokeLinejoin="round" animatedProps={outer} />
      <AnimatedEllipse cx={cx} cy={108} rx={5.5} ry={12} fill="#D3CDEB" animatedProps={inner} />
    </>
  );
  return (
    <G>
      <AnimatedPath d={HEADPHONES_BAND} fill="none" stroke={INK} strokeWidth={8.5} strokeLinecap="round" animatedProps={depth.hpBand} />
      <AnimatedPath d={HEADPHONES_BAND} fill="none" stroke="#D3CDEB" strokeWidth={4} strokeLinecap="round" animatedProps={depth.hpBand} />
      {cup(53, depth.hpCupL, depth.hpInnerL)}
      {cup(209, depth.hpCupR, depth.hpInnerR)}
    </G>
  );
}

/** depth mode: the hat follows the head; its tip (pom-pom, bobble, sprout) swings on its own */
export function HatRig({ p, depth }: RigPartProps): React.JSX.Element | null {
  if (!depth) return null;
  if (p.gear?.hat === "headphones") return <HeadphonesRig depth={depth} />;
  const parts = p.gear?.hat ? HAT_PARTS[p.gear.hat] : undefined;
  if (!parts) return null;
  return (
    <AnimatedGroup animatedProps={depth.hat}>
      <G>{parts.before}</G>
      {parts.tip && <AnimatedGroup animatedProps={depth.hatTip}>{parts.tip}</AnimatedGroup>}
      <G>{parts.after}</G>
    </AnimatedGroup>
  );
}
