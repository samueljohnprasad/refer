import React from "react";
import { G, Path } from "react-native-svg";
import { LINE, paths, STROKE } from "../art";
import { FaceRig } from "./FaceRig";
import { FluffCheeks } from "./ExpressArt";
import { GearLayer } from "./GearLayer";
import { HatRig } from "./HatRig";
import { MASK_STRAP } from "../gearArt/glasses";
import { AnimatedGroup, AnimatedPath, HEAD_CLIP, LENS_CLIP, type AnimatedProps } from "./shared";
import type { RigPartProps } from "./types";

/** one ear; a turning Happi draws it twice, behind the head and in front of it, and fades the wrong one out */
function Ear({ d, animatedProps, ink }: { d: string; animatedProps: AnimatedProps; ink: RigPartProps["paint"]["ink"] }): React.JSX.Element {
  return (
    <AnimatedGroup animatedProps={animatedProps}>
      <Path d={d} {...ink} />
    </AnimatedGroup>
  );
}

/** ears, head, face and the Items worn on it: everything that turns and tilts with the neck */
export function HeadRig(part: RigPartProps): React.JSX.Element {
  const { p, depth, paint: { patchColor, fur, ink } } = part;
  const headStyle = { fill: fur, stroke: patchColor, strokeWidth: LINE.head, strokeLinejoin: "round" } as const;
  if (!depth) {
    return (
      <AnimatedGroup animatedProps={p.headProps}>
        <Ear d={paths.earL} animatedProps={p.earLProps} ink={ink} />
        <Ear d={paths.earR} animatedProps={p.earRProps} ink={ink} />
        <Path d={paths.head} {...headStyle} />
        <FaceRig {...part} />
        {p.scene?.fluff && <FluffCheeks paint={part.paint} />}
        <GearLayer slot="hat" gear={p.gear} />
      </AnimatedGroup>
    );
  }
  return (
    <AnimatedGroup animatedProps={depth.head}>
      <Ear d={paths.earL} animatedProps={depth.earLB} ink={ink} />
      <Ear d={paths.earR} animatedProps={depth.earRB} ink={ink} />
      <AnimatedPath d={paths.head} animatedProps={depth.headD} fill={fur} />
      <G clipPath={`url(#${HEAD_CLIP})`}>
        <FaceRig {...part} />
      </G>
      <AnimatedPath d={paths.head} animatedProps={depth.headD} fill="none" stroke={patchColor} strokeWidth={STROKE} strokeLinejoin="round" />
      {p.scene?.fluff && <AnimatedGroup animatedProps={depth.fluff}><FluffCheeks paint={part.paint} /></AnimatedGroup>}
      {p.gear?.glasses === "sleepMask" && (
        <AnimatedPath d={MASK_STRAP} animatedProps={depth.strap} fill="none" stroke="#9D8EC7" strokeWidth={5.5} strokeLinecap="round" />
      )}
      <GearLayer slot="glasses" gear={p.gear} animatedProps={depth.glassesL} clipId={LENS_CLIP.left} />
      <GearLayer slot="glasses" gear={p.gear} animatedProps={depth.glassesC} clipId={LENS_CLIP.centre} />
      <GearLayer slot="glasses" gear={p.gear} animatedProps={depth.glassesR} clipId={LENS_CLIP.right} />
      <Ear d={paths.earL} animatedProps={depth.earLF} ink={ink} />
      <Ear d={paths.earR} animatedProps={depth.earRF} ink={ink} />
      <HatRig {...part} />
    </AnimatedGroup>
  );
}
