import React from "react";
import { G, Path } from "react-native-svg";
import { HEART, LINE, paths, STROKE } from "../art";
import { OutfitBody, OutfitSkirt } from "./OutfitRig";
import { AnimatedGroup, AnimatedPath, IDENTITY, TORSO_CLIP } from "./shared";
import type { RigPartProps } from "./types";

const clipped = (id: string): string => `url(#${id})`;

/** torso with its belly, fold and chest heart */
export function BodyRig(part: RigPartProps): React.JSX.Element {
  const { p, cub, depth, paint: { patchColor, fur, ink, line, halo } } = part;
  const heart = <Path d={paths.heart} fill={p.colour?.heart ?? p.heartColor ?? HEART} />;
  if (!depth) {
    return (
      <AnimatedGroup animatedProps={p.bodyProps}>
        <Path d={paths.torso} {...ink} />
        <AnimatedGroup animatedProps={cub.bellyProps ?? IDENTITY}>
          <Path d={paths.belly} fill={fur} />
          <Path d={paths.bellyFold} {...line} strokeWidth={LINE.fold} />
          <AnimatedGroup animatedProps={p.heartProps}>{heart}</AnimatedGroup>
        </AnimatedGroup>
      </AnimatedGroup>
    );
  }
  // the belly and the outfit's body are clipped to the torso they slide over; the near arm gets an outline in the stage colour so ink never sits on ink
  const haloStroke = { fill: "none", stroke: halo, strokeWidth: 7.5, strokeLinejoin: "round", strokeLinecap: "round" } as const;
  const haloArm = (upper: string, fore: string, arm: Record<string, unknown>, foreProps: Record<string, unknown>) => (
    <AnimatedGroup animatedProps={arm}>
      <Path d={upper} {...haloStroke} />
      <AnimatedGroup animatedProps={foreProps}><Path d={fore} {...haloStroke} /></AnimatedGroup>
    </AnimatedGroup>
  );
  return (
    <AnimatedGroup animatedProps={depth.body}>
      <AnimatedPath d={paths.torso} animatedProps={depth.torsoD} {...ink} />
      <G clipPath={clipped(TORSO_CLIP)}>
        <AnimatedGroup animatedProps={depth.belly}>
          <Path d={paths.belly} fill={fur} />
          <Path d={paths.bellyFold} {...line} strokeWidth={LINE.fold} />
          <AnimatedGroup animatedProps={depth.heart}>{heart}</AnimatedGroup>
        </AnimatedGroup>
        <OutfitBody {...part} />
        <AnimatedGroup animatedProps={depth.haloRoot}>
          {haloArm(paths.upperArmL, paths.forearmL, depth.haloArmL, depth.haloForeL)}
          {haloArm(paths.upperArmR, paths.forearmR, depth.haloArmR, depth.haloForeR)}
        </AnimatedGroup>
      </G>
      <AnimatedPath d={paths.torso} animatedProps={depth.torsoD} fill="none" stroke={patchColor} strokeWidth={STROKE} strokeLinejoin="round" />
      <OutfitSkirt {...part} />
    </AnimatedGroup>
  );
}
