import React from "react";
import { ClipPath, Rect } from "react-native-svg";
import { paths } from "../art";
import { AnimatedPath, HALF_CLIP, HEAD_CLIP, LENS_CLIP, TORSO_CLIP } from "./shared";
import type { RigPartProps } from "./types";

/** the clips only a turning Happi needs; the two outline clips follow the head and torso as they morph */
export function DepthDefs({ depth }: Pick<RigPartProps, "depth">): React.JSX.Element | null {
  if (!depth) return null;
  return (
    <>
      <ClipPath id={HEAD_CLIP}>
        <AnimatedPath d={paths.head} animatedProps={depth.headD} />
      </ClipPath>
      <ClipPath id={TORSO_CLIP}>
        <AnimatedPath d={paths.torso} animatedProps={depth.torsoD} />
      </ClipPath>
      <ClipPath id={HALF_CLIP.left}>
        <Rect x={0} y={-20} width={131} height={282} />
      </ClipPath>
      <ClipPath id={HALF_CLIP.right}>
        <Rect x={131} y={-20} width={131} height={282} />
      </ClipPath>
      <ClipPath id={LENS_CLIP.left}>
        <Rect x={0} y={-20} width={118} height={282} />
      </ClipPath>
      <ClipPath id={LENS_CLIP.centre}>
        <Rect x={118} y={-20} width={28} height={282} />
      </ClipPath>
      <ClipPath id={LENS_CLIP.right}>
        <Rect x={146} y={-20} width={116} height={282} />
      </ClipPath>
    </>
  );
}
