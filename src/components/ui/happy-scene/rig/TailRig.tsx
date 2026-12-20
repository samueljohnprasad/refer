import React from "react";
import { Circle, Path } from "react-native-svg";
import { STROKE, tail, TAIL_HIGHLIGHT } from "../art";
import { AnimatedGroup, type AnimatedProps } from "./shared";
import type { RigPartProps } from "./types";

/** the pom-pom tail; it is drawn twice, behind the body and in front of it, and `animatedProps` fades the wrong one out */
export function TailRig({ paint: { patchColor, fur }, animatedProps }: Pick<RigPartProps, "paint"> & { animatedProps: AnimatedProps }): React.JSX.Element {
  return (
    <AnimatedGroup animatedProps={animatedProps}>
      <Circle {...tail} fill={fur} stroke={patchColor} strokeWidth={STROKE} />
      <Path d={TAIL_HIGHLIGHT} fill="none" stroke="#DCE5D7" strokeWidth={2} strokeLinecap="round" />
    </AnimatedGroup>
  );
}
