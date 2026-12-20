import React from "react";
import { G } from "react-native-svg";
import { GEAR_ART, WINGS } from "../gearArt";
import { GearLayer } from "./GearLayer";
import { AnimatedGroup, type AnimatedProps } from "./shared";
import type { RigPartProps } from "./types";

/** depth mode: the back Item where one layer of the pair puts it; wings are two nodes so each flaps about its own root */
export function BackLayer({ p, depth, animatedProps }: Pick<RigPartProps, "p" | "depth"> & { animatedProps: AnimatedProps }): React.JSX.Element | null {
  if (!depth) return null;
  if (p.gear?.back !== "wings" || !GEAR_ART.back.wings) return <GearLayer slot="back" gear={p.gear} animatedProps={animatedProps} />;
  return (
    <AnimatedGroup animatedProps={animatedProps}>
      <G>
        <AnimatedGroup animatedProps={depth.wingL}>{WINGS.left}</AnimatedGroup>
        <AnimatedGroup animatedProps={depth.wingR}>{WINGS.right}</AnimatedGroup>
      </G>
    </AnimatedGroup>
  );
}
