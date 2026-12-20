import React from "react";
import { G } from "react-native-svg";
import { OUTFIT_PARTS } from "../gearArt";
import { AnimatedGroup } from "./shared";
import type { RigPartProps } from "./types";

/** depth mode: the outfit's body, narrowed with the torso (the skirt, if it has one, is drawn by OutfitSkirt) */
export function OutfitBody({ p, depth }: RigPartProps): React.JSX.Element | null {
  const parts = p.gear?.outfit ? OUTFIT_PARTS[p.gear.outfit] : undefined;
  if (!depth || !parts) return null;
  return (
    <AnimatedGroup animatedProps={depth.outfit}>
      <G>{parts.top}{parts.rest}</G>
    </AnimatedGroup>
  );
}

/** depth mode: a dress or raincoat flare, over the torso's outline, swishing with the stride */
export function OutfitSkirt({ p, depth }: RigPartProps): React.JSX.Element | null {
  const skirt = p.gear?.outfit ? OUTFIT_PARTS[p.gear.outfit]?.skirt : undefined;
  if (!depth || !skirt) return null;
  return <AnimatedGroup animatedProps={depth.skirt}><G>{skirt}</G></AnimatedGroup>;
}
