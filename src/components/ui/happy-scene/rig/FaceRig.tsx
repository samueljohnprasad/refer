import React from "react";
import { Circle, Ellipse, G, Path } from "react-native-svg";
import { closedEyes, eyes, happyEyes, LINE, mouthInner, nose, paths, TONGUE } from "../art";
import { tuftSprout } from "../baby";
import { BrowMask, EyeStyleArt, MouthArt, SnoreMouth } from "./ExpressArt";
import { AnimatedGroup, AnimatedPath, EYE_CLIP, IDENTITY } from "./shared";
import type { RigPartProps } from "./types";

const TUFT2_LEN = 17; // >= the stroke's true length (~16.5), so a full dash never leaves a gap at the tip

/** crown tufts, eyes, nose and mouth; a turning Happi swings each of them with the muzzle */
export function FaceRig({ p, cub, grow, depth, paint: { patchColor, fur, ink, line } }: RigPartProps): React.JSX.Element {
  const sprout = tuftSprout(grow);
  const { scene, pose } = p;
  const express = { patchColor, fur };
  return (
    <>
      <AnimatedGroup animatedProps={depth ? depth.tufts : cub.tuftsProps ?? IDENTITY}>
        <Path d={paths.tuft1} {...line} strokeWidth={LINE.tuft} />
        {sprout >= 0.06 && (sprout >= 1
          ? <Path d={paths.tuft2} {...line} strokeWidth={LINE.tuft} />
          : <Path d={paths.tuft2} {...line} strokeWidth={LINE.tuft}
              strokeDasharray={[TUFT2_LEN, TUFT2_LEN]} strokeDashoffset={TUFT2_LEN * (1 - sprout)} />)}
      </AnimatedGroup>

      {eyes.map(({ patch: { rotate, ...eyeShape }, white, pupil, glints }, i) => (
        <AnimatedGroup key={i} animatedProps={depth ? (i ? depth.eyeR : depth.eyeL) : (i ? p.eyeRProps : p.eyeLProps) ?? IDENTITY}>
          <Ellipse {...eyeShape} fill={patchColor} transform={`rotate(${rotate} ${eyeShape.cx} ${eyeShape.cy})`} />
          <AnimatedGroup animatedProps={i ? p.eyesRProps : p.eyesLProps}>
            <Ellipse {...white} fill={fur} />
            <G clipPath={`url(#${EYE_CLIP})`}>
              <AnimatedGroup animatedProps={depth ? depth.pupils : p.pupilsProps}>
                <AnimatedGroup animatedProps={(i ? p.pupilRProps : p.pupilLProps) ?? IDENTITY}>
                  <Circle {...pupil} fill={patchColor} />
                  {glints.map((glint, j) => <Circle key={j} {...glint} fill={fur} />)}
                </AnimatedGroup>
              </AnimatedGroup>
              {scene?.brow && pose && <BrowMask i={i as 0 | 1} pose={pose} patchColor={patchColor} />}
            </G>
          </AnimatedGroup>
          <AnimatedGroup animatedProps={(i ? p.happyRProps : p.happyLProps) ?? IDENTITY}>
            <Path d={happyEyes[i]} fill="none" stroke={fur} strokeLinecap="round" strokeLinejoin="round" strokeWidth={LINE.mouth} />
          </AnimatedGroup>
          <AnimatedGroup animatedProps={(i ? p.closedRProps : p.closedLProps) ?? IDENTITY}>
            <Path d={closedEyes[i]} fill="none" stroke={fur} strokeLinecap="round" strokeLinejoin="round" strokeWidth={LINE.mouth} />
          </AnimatedGroup>
          {scene?.eyeStyle && <EyeStyleArt style={scene.eyeStyle} i={i as 0 | 1} pose={pose} paint={express} />}
        </AnimatedGroup>
      ))}

      <AnimatedGroup animatedProps={depth ? IDENTITY : p.faceProps}>
        <AnimatedGroup animatedProps={depth ? depth.nose : cub.noseProps ?? IDENTITY}>
          <Ellipse {...nose} fill={patchColor} />
        </AnimatedGroup>
        <AnimatedGroup animatedProps={depth ? depth.mouthWrap : cub.mouthWrapProps ?? IDENTITY}>
          {depth
            ? <AnimatedPath d={paths.mouth} animatedProps={depth.smile} {...line} strokeWidth={LINE.mouth} />
            : (
              <AnimatedGroup animatedProps={p.smileProps ?? IDENTITY}>
                <Path d={paths.mouth} {...line} strokeWidth={LINE.mouth} />
              </AnimatedGroup>
            )}
          <AnimatedGroup animatedProps={depth ? depth.mouthOpen : p.mouthOpenProps ?? IDENTITY}>
            <Path d={paths.mouthOpen} {...ink} />
            <Ellipse {...mouthInner} fill={TONGUE} />
          </AnimatedGroup>
          {(scene?.mouthStyle || scene?.snooze) && (
            <AnimatedGroup animatedProps={depth ? depth.mouthCustom : p.mouthCustomProps ?? IDENTITY}>
              {scene.snooze && pose ? <SnoreMouth pose={pose} paint={express} /> : scene.mouthStyle && <MouthArt kind={scene.mouthStyle} paint={express} />}
            </AnimatedGroup>
          )}
        </AnimatedGroup>
      </AnimatedGroup>
    </>
  );
}
