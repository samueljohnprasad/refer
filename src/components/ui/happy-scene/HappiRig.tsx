import React, { useContext, useState } from "react";
import { runOnJS, useAnimatedReaction, type DerivedValue } from "react-native-reanimated";
import { Circle, ClipPath, Defs, Ellipse, G, Path } from "react-native-svg";
import { eyes, HEART, LINE, nose, paths, SHADOW, shadow } from "./art";
import { furOf, patchInkOf, patchLineOf, patchOf, type HappiColour } from "./happiColour";
import { GEAR_ART, type GearSlot } from "./gearArt";
import { CURL_FRONT } from "./depth/trunk";
import { FxOverlay, WrapLayer } from "./HappiFx";
import { HappiPet, usePetFollow } from "./HappiPet";
import { HappiGround } from "./HappiProps";
import { ArmsBehind, ArmsFar, ArmsFront, ArmsLow } from "./rig/ArmsRig";
import { BackLayer } from "./rig/BackLayer";
import { BodyRig } from "./rig/BodyRig";
import { DepthDefs } from "./rig/DepthDefs";
import { GearLayer } from "./rig/GearLayer";
import { HeadRig } from "./rig/HeadRig";
import { LegsRig } from "./rig/LegsRig";
import { NeckRig } from "./rig/NeckRig";
import { AnimatedGroup, EYE_CLIP, IDENTITY, ShadowTint } from "./rig/shared";
import { TailRig } from "./rig/TailRig";
import type { HappiRigProps, RigPartProps } from "./rig/types";
import { useDepthProps, type DepthProps } from "./useDepthProps";
import type { HappiMatrices } from "./useHappiGuideMotion";

export type { GearSlot, HappiRigProps };

// the body's horizontal centre (art.ts PIVOT.body); HappiStatic's flat turn pivots around it
const YAW_PIVOT_X = 130;

const UNBOUND = {
  legLProps: undefined, legRProps: undefined, bellyProps: undefined, upperLProps: undefined, upperRProps: undefined,
  foreLWrapProps: undefined, foreRWrapProps: undefined, tuftsProps: undefined, eyeLProps: undefined, eyeRProps: undefined,
  noseProps: undefined, mouthWrapProps: undefined,
} as const;
// front-on Items drawn after the figure; the hat is worn in HeadRig instead, so it sinks and tilts with the head (a cub's sits lower)
const FRONT_GEAR_SLOTS: readonly GearSlot[] = ["outfit", "neck", "glasses", "shoes"];
// the pom-pom sits under a cape or shell when she faces away, over every other back Item
const LOW_TAIL_BACKS = ["cape", "shell"];
const STAGE_COLOUR = "#F7F7F7"; // happy-surface-2, the Wardrobe stage

/** true once the curl is far enough in that her legs and tail come forward of the body (happi-360.html's z sort flips at the same point) */
function useCurled(pose?: DerivedValue<HappiMatrices>): boolean {
  const [curled, setCurled] = useState(false);
  useAnimatedReaction(
    () => !!pose && pose.value.rig.drive.curl > CURL_FRONT,
    (now, before) => { if (now !== before) runOnJS(setCurled)(now); },
    [pose],
  );
  return curled;
}

export function HappiRig(p: HappiRigProps): React.JSX.Element {
  const depth = useDepthProps(p.yaw, p.pose, p.grow ?? 1, { hat: p.gear?.hat, glasses: p.gear?.glasses, outfit: p.gear?.outfit, back: p.gear?.back });
  const curled = useCurled(p.pose);
  const petFollow = usePetFollow(p.pet ?? "", p.pose, p.yaw);
  return <HappiFigure p={curled === !!p.curled && !petFollow ? p : { ...p, curled, petFollow }} depth={depth} />;
}

/** the figure itself: bound to a live pose (HappiRig) or, inside a StillFrame, drawn from one frozen frame (HappiStill) */
export function HappiFigure({ p, depth }: { p: HappiRigProps; depth?: DepthProps }): React.JSX.Element {
  const grow = p.grow ?? 1;
  // the cub-only slots are identity at grow 1: left unbound, a grown rig (Home) pays no per-frame native update for them
  const cub: HappiRigProps = grow < 1 ? p : { ...p, ...UNBOUND };
  const part: RigPartProps = {
    p, cub, grow, depth,
    paint: {
      patchColor: patchOf(p.colour), fur: furOf(p.colour), ink: patchInkOf(p.colour), line: patchLineOf(p.colour),
      halo: p.halo ?? STAGE_COLOUR,
    },
  };
  const lowTail = LOW_TAIL_BACKS.includes(p.gear?.back ?? "");
  const curled = !!p.curled;
  const wrap = p.scene?.wrap;
  const pet = p.petFollow;
  const shadowFill = useContext(ShadowTint);
  return (
    <G>
      <Defs>
        <ClipPath id={EYE_CLIP}>
          {eyes.map(({ white }, i) => <Ellipse key={i} {...white} />)}
        </ClipPath>
        <DepthDefs depth={depth} />
      </Defs>

      {p.scene?.ground && <HappiGround kind={p.scene.ground} kit={p.propsKit} yaw={p.yaw} grow={grow} />}

      <AnimatedGroup animatedProps={p.stageProps ?? IDENTITY}>
        <AnimatedGroup animatedProps={depth ? depth.shadow : p.shadowProps}>
          <Ellipse {...shadow} fill={shadowFill} />
        </AnimatedGroup>

        {pet && p.pose && !pet.front && <HappiPet pet={pet} pose={p.pose} />}
        {!depth && <GearLayer slot="back" gear={p.gear} />}
        <AnimatedGroup animatedProps={depth ? depth.root : p.rootProps}>
          {wrap && <WrapLayer kind={wrap} part="back" />}
          {!curled && <LegsRig {...part} />}
          {depth && (
            <>
              <BackLayer p={p} depth={depth} animatedProps={depth.backBehind} />
              <TailRig paint={part.paint} animatedProps={depth.tailBehind} />
              <ArmsFar {...part} />
            </>
          )}
          <BodyRig {...part} />
          {depth && lowTail && <TailRig paint={part.paint} animatedProps={depth.tailFront} />}
          {/* curled (v12): her legs and tail tuck in front of the body, and her upper arms hug over her head */}
          {curled && <LegsRig {...part} />}
          {curled && <TailRig paint={part.paint} animatedProps={(depth ? depth.tailCurl : p.tailCurlProps) ?? IDENTITY} />}
          {!curled && <ArmsBehind {...part} />}
          <ArmsLow {...part} />
          {depth && <BackLayer p={p} depth={depth} animatedProps={depth.backFront} />}
          {wrap && <WrapLayer kind={wrap} part="front" />}
          <NeckRig {...part} />
          <HeadRig {...part} />
          {curled && <ArmsBehind {...part} />}
          {depth && !lowTail && <TailRig paint={part.paint} animatedProps={depth.tailFront} />}
          <ArmsFront {...part} />
        </AnimatedGroup>
        {pet && p.pose && pet.front && <HappiPet pet={pet} pose={p.pose} />}
        {p.scene?.fx && p.pose && <FxOverlay kind={p.scene.fx} pose={p.pose} yaw={p.yaw} grow={grow} />}
        {!depth && FRONT_GEAR_SLOTS.map((slot) => <GearLayer key={slot} slot={slot} gear={p.gear} />)}
      </AnimatedGroup>
    </G>
  );
}

export interface HappiStaticProps {
  /** turntable angle in degrees; static (no shared value — never mounted as an animated rig, FR-5) */
  yaw?: number;
  gear?: Partial<Record<GearSlot, string>>;
  colour?: HappiColour; // coat patch/fur + heart; omit for the default INK/WHITE/HEART look (AD-C21)
}

/** one still frame of Happi at rest, wearing only the given gear — Wardrobe tiles and Find cards (FR-5). */
export function HappiStatic({ yaw = 0, gear, colour }: HappiStaticProps): React.JSX.Element {
  const s = Math.cos((yaw * Math.PI) / 180);
  const transform = `matrix(${s} 0 0 1 ${(YAW_PIVOT_X * (1 - s)).toFixed(2)} 0)`;
  const patchColor = patchOf(colour), fur = furOf(colour), ink = patchInkOf(colour), line = patchLineOf(colour);
  const heart = colour?.heart ?? HEART;
  return (
    <G>
      <Ellipse {...shadow} fill={SHADOW} />
      <G transform={transform}>
        {gear?.back && GEAR_ART.back[gear.back] && <G>{GEAR_ART.back[gear.back]}</G>}
        <Path d={paths.legL} {...ink} />
        <Path d={paths.legR} {...ink} />
        <Path d={paths.torso} {...ink} />
        <Path d={paths.belly} fill={fur} />
        <Path d={paths.heart} fill={heart} />
        <Path d={paths.upperArmR} {...ink} />
        <Path d={paths.forearmR} {...ink} />
        <Path d={paths.upperArmL} {...ink} />
        <Path d={paths.earL} {...ink} />
        <Path d={paths.earR} {...ink} />
        <Path d={paths.head} fill={fur} stroke={patchColor} strokeWidth={LINE.head} strokeLinejoin="round" />
        <Path d={paths.tuft1} {...line} strokeWidth={LINE.tuft} />
        {eyes.map(({ patch: { rotate, ...eyeShape }, white, pupil, glints }, i) => (
          <G key={i}>
            <Ellipse {...eyeShape} fill={patchColor} transform={`rotate(${rotate} ${eyeShape.cx} ${eyeShape.cy})`} />
            <Ellipse {...white} fill={fur} />
            <Circle {...pupil} fill={patchColor} />
            {glints.map((glint, j) => <Circle key={j} {...glint} fill={fur} />)}
          </G>
        ))}
        <Ellipse {...nose} fill={patchColor} />
        <Path d={paths.mouth} {...line} strokeWidth={LINE.mouth} />
        <Path d={paths.forearmL} {...ink} />
        {gear?.outfit && GEAR_ART.outfit[gear.outfit] && <G>{GEAR_ART.outfit[gear.outfit]}</G>}
        {gear?.neck && GEAR_ART.neck[gear.neck] && <G>{GEAR_ART.neck[gear.neck]}</G>}
        {gear?.hat && GEAR_ART.hat[gear.hat] && <G>{GEAR_ART.hat[gear.hat]}</G>}
        {gear?.glasses && GEAR_ART.glasses[gear.glasses] && <G>{GEAR_ART.glasses[gear.glasses]}</G>}
        {gear?.shoes && GEAR_ART.shoes[gear.shoes] && <G>{GEAR_ART.shoes[gear.shoes]}</G>}
      </G>
    </G>
  );
}
