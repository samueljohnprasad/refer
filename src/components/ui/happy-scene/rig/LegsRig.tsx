import React from "react";
import { Path } from "react-native-svg";
import { paths } from "../art";
import { BackLayer } from "./BackLayer";
import { GearLayer } from "./GearLayer";
import { AnimatedGroup, AnimatedPath, HALF_CLIP, IDENTITY, type AnimatedProps } from "./shared";
import type { RigPartProps } from "./types";

/** one leg node of a turning Happi: the leg it holds this frame and, of the art's two shoes, the one that belongs to it */
function Leg({ part, matrix, d, shoeL, shoeR }: {
  part: RigPartProps; matrix: AnimatedProps; d: AnimatedProps; shoeL: AnimatedProps; shoeR: AnimatedProps;
}): React.JSX.Element {
  const { p, paint: { ink } } = part;
  return (
    <AnimatedGroup animatedProps={matrix}>
      <AnimatedPath d={paths.legL} animatedProps={d} {...ink} />
      <AnimatedGroup animatedProps={shoeL}><GearLayer slot="shoes" gear={p.gear} clipId={HALF_CLIP.left} /></AnimatedGroup>
      <AnimatedGroup animatedProps={shoeR}><GearLayer slot="shoes" gear={p.gear} clipId={HALF_CLIP.right} /></AnimatedGroup>
    </AnimatedGroup>
  );
}

/**
 * both legs. A turning Happi draws the lower leg first and the other over it (which is which changes with her yaw and
 * stride), side-on shapes, her shoes on the legs, and the back Item between them when a leg is lifted past it.
 */
export function LegsRig(part: RigPartProps): React.JSX.Element {
  const { cub, depth, paint: { ink } } = part;
  if (!depth) {
    return (
      <>
        <AnimatedGroup animatedProps={cub.legLProps ?? IDENTITY}>
          <Path d={paths.legL} {...ink} />
        </AnimatedGroup>
        <AnimatedGroup animatedProps={cub.legRProps ?? IDENTITY}>
          <Path d={paths.legR} {...ink} />
        </AnimatedGroup>
      </>
    );
  }
  return (
    <>
      <Leg part={part} matrix={depth.legLo} d={depth.legLoD} shoeL={depth.shoeLoL} shoeR={depth.shoeLoR} />
      <BackLayer p={part.p} depth={depth} animatedProps={depth.backBetween} />
      <Leg part={part} matrix={depth.legUp} d={depth.legUpD} shoeL={depth.shoeUpL} shoeR={depth.shoeUpR} />
    </>
  );
}
