import React from "react";
import { Circle, G, Path } from "react-native-svg";
import { LINE, paths, pawPad, pawPadR } from "../art";
import { babyPadTransform } from "../baby";
import { HeldProp } from "../HappiProps";
import { AnimatedGroup, IDENTITY, type AnimatedProps } from "./shared";
import type { RigPartProps } from "./types";

/** a forearm with its held prop and paw pad, hung from `wrap` (the elbow) and turned by `fore` */
export function Forearm({ part, side, wrap, fore }: {
  part: RigPartProps; side: "L" | "R"; wrap: AnimatedProps; fore: AnimatedProps;
}): React.JSX.Element {
  const { p, grow, paint: { fur, ink, patchColor } } = part;
  const left = side === "L";
  const pad = left ? pawPad : pawPadR;
  const padProps = left ? p.padProps : p.padRProps;
  const kind = left ? p.scene?.propL : p.scene?.propR;
  return (
    <AnimatedGroup animatedProps={wrap}>
      <AnimatedGroup animatedProps={fore}>
        {kind && p.propsKit && <HeldProp kind={kind} side={side} kit={p.propsKit} />}
        <Path d={left ? paths.forearmL : paths.forearmR} {...ink} />
        {padProps && (
          <AnimatedGroup animatedProps={padProps}>
            <G transform={babyPadTransform(grow, pad.cx, pad.cy)}>
              <Circle {...pad} fill={fur} stroke={patchColor} strokeWidth={LINE.pad} />
            </G>
          </AnimatedGroup>
        )}
      </AnimatedGroup>
    </AnimatedGroup>
  );
}

/** the arms drawn over the body and under the head: both upper arms, and (front-on) the right forearm */
export function ArmsBehind(part: RigPartProps): React.JSX.Element {
  const { p, cub, depth, paint: { ink } } = part;
  if (depth) {
    return (
      <>
        <AnimatedGroup animatedProps={depth.upRM}><Path d={paths.upperArmR} {...ink} /></AnimatedGroup>
        <AnimatedGroup animatedProps={depth.upLM}><Path d={paths.upperArmL} {...ink} /></AnimatedGroup>
      </>
    );
  }
  return (
    <>
      <AnimatedGroup animatedProps={p.armRProps}>
        <AnimatedGroup animatedProps={cub.upperRProps ?? IDENTITY}>
          <Path d={paths.upperArmR} {...ink} />
        </AnimatedGroup>
        {!p.scene?.pawFace && <Forearm part={part} side="R" wrap={cub.foreRWrapProps ?? IDENTITY} fore={p.foreRProps} />}
      </AnimatedGroup>

      <AnimatedGroup animatedProps={p.armLProps}>
        <AnimatedGroup animatedProps={cub.upperLProps ?? IDENTITY}>
          <Path d={paths.upperArmL} {...ink} />
        </AnimatedGroup>
      </AnimatedGroup>
    </>
  );
}

/** depth mode: forearms that hang, drawn over the upper arms and under the back Item and the head */
export function ArmsLow(part: RigPartProps): React.JSX.Element | null {
  const { depth } = part;
  if (!depth) return null;
  return (
    <>
      <Forearm part={part} side="R" wrap={depth.wrapRM} fore={depth.foreR} />
      <Forearm part={part} side="L" wrap={depth.wrapLM} fore={depth.foreL} />
    </>
  );
}

/** the forearms drawn over the head, so a raised paw can cross the face */
export function ArmsFront(part: RigPartProps): React.JSX.Element {
  const { p, cub, depth } = part;
  if (depth) {
    return (
      <>
        <Forearm part={part} side="R" wrap={depth.wrapRF} fore={depth.foreR} />
        <Forearm part={part} side="L" wrap={depth.wrapLF} fore={depth.foreL} />
      </>
    );
  }
  return (
    <>
      <AnimatedGroup animatedProps={p.armLFrontProps}>
        <Forearm part={part} side="L" wrap={cub.foreLWrapProps ?? IDENTITY} fore={p.foreLProps} />
      </AnimatedGroup>
      {/* a paw on her face (v12): the right forearm leaves its arm group's place under the head, and is drawn over it, last, as happi-360.html's z sort does */}
      {p.scene?.pawFace && (
        <AnimatedGroup animatedProps={p.armRProps}>
          <Forearm part={part} side="R" wrap={cub.foreRWrapProps ?? IDENTITY} fore={p.foreRProps} />
        </AnimatedGroup>
      )}
    </>
  );
}

/** depth mode: the far arm swings behind the body */
export function ArmsFar({ depth, paint: { ink } }: RigPartProps): React.JSX.Element | null {
  if (!depth) return null;
  return (
    <>
      <AnimatedGroup animatedProps={depth.upRB}><Path d={paths.upperArmR} {...ink} /></AnimatedGroup>
      <AnimatedGroup animatedProps={depth.upLB}><Path d={paths.upperArmL} {...ink} /></AnimatedGroup>
      <AnimatedGroup animatedProps={depth.wrapRB}>
        <AnimatedGroup animatedProps={depth.foreR}><Path d={paths.forearmR} {...ink} /></AnimatedGroup>
      </AnimatedGroup>
      <AnimatedGroup animatedProps={depth.wrapLB}>
        <AnimatedGroup animatedProps={depth.foreL}><Path d={paths.forearmL} {...ink} /></AnimatedGroup>
      </AnimatedGroup>
    </>
  );
}
