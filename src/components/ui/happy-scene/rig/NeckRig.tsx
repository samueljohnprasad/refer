import React from "react";
import { G } from "react-native-svg";
import { NECK_PARTS } from "../gearArt";
import { AnimatedGroup } from "./shared";
import type { RigPartProps } from "./types";

/** depth mode: the neck Item is its own layer over the arms and under the head; its front part swings round with her and is gone behind her */
export function NeckRig({ p, depth }: RigPartProps): React.JSX.Element | null {
  const parts = p.gear?.neck ? NECK_PARTS[p.gear.neck] : undefined;
  if (!depth || !parts) return null;
  return (
    <>
      <AnimatedGroup animatedProps={depth.neckCollar}><G>{parts.collar}</G></AnimatedGroup>
      {parts.front && <AnimatedGroup animatedProps={depth.neckFront}><G>{parts.front}</G></AnimatedGroup>}
    </>
  );
}
