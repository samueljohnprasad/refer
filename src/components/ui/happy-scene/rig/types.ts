import type { DerivedValue, SharedValue } from "react-native-reanimated";
import type { GearSlot } from "../gearArt";
import type { HappiColour, patchInkOf, patchLineOf } from "../happiColour";
import type { HappiScene } from "../happiPoses";
import type { PetKind } from "../happiPets";
import type { PetFollow } from "../HappiPet";
import type { HappiPropsKit } from "../HappiProps";
import type { HappiMatrices } from "../useHappiGuideMotion";
import type { DepthProps } from "../useDepthProps";
import type { AnimatedProps } from "./shared";

export interface HappiRigProps {
  shadowProps: AnimatedProps;
  rootProps: AnimatedProps;
  bodyProps: AnimatedProps;
  heartProps: AnimatedProps;
  armLProps: AnimatedProps;
  armLFrontProps: AnimatedProps;
  foreLProps: AnimatedProps;
  padProps: AnimatedProps;
  armRProps: AnimatedProps;
  foreRProps: AnimatedProps;
  headProps: AnimatedProps;
  earLProps: AnimatedProps;
  earRProps: AnimatedProps;
  faceProps: AnimatedProps;
  /** v12: the open eye of each side (lid matrix + opacity), crossfaded against its happy arc and closed crescent */
  eyesLProps: AnimatedProps;
  eyesRProps: AnimatedProps;
  pupilsProps: AnimatedProps;
  /** opacity toward each eye's own pupil centre — the `pup` channel (alarmed/narrowed looks) */
  pupilLProps?: AnimatedProps;
  pupilRProps?: AnimatedProps;
  /** closed smile (default) vs. open-mouth+tongue, crossfaded by the `mouth` channel */
  smileProps?: AnimatedProps;
  mouthOpenProps?: AnimatedProps;
  /** closed happy-squint eye curves, crossfaded against the open eye by the `cheek` channel */
  happyLProps?: AnimatedProps;
  happyRProps?: AnimatedProps;
  /** the closed-lid crescent of each eye: a blink's peak, a wink, sleeping eyes */
  closedLProps?: AnimatedProps;
  closedRProps?: AnimatedProps;
  /** the pose's custom mouth layer (grin, smirk, blep, the snore...): visible when it replaces the smile */
  mouthCustomProps?: AnimatedProps;
  /** the curled posture's tail, over her legs (front-on only; a turning Happi gets it from depth.tailCurl) */
  tailCurlProps?: AnimatedProps;
  /** lifts figure + shadow together (the `stage` channel); identity when absent */
  stageProps?: AnimatedProps;
  /** right paw pad, shown by `palm` poses (the left one is padProps) */
  padRProps?: AnimatedProps;
  /** cub proportions (baby.ts); each slot is identity when absent, so a grown rig draws as before */
  legLProps?: AnimatedProps;
  legRProps?: AnimatedProps;
  bellyProps?: AnimatedProps;
  /** scales just the upper-arm path; armL/armR then only rotate, so a bent forearm never shears */
  upperLProps?: AnimatedProps;
  upperRProps?: AnimatedProps;
  /** moves the forearm group to the scaled elbow */
  foreLWrapProps?: AnimatedProps;
  foreRWrapProps?: AnimatedProps;
  tuftsProps?: AnimatedProps;
  /** per-eye: patch + white + pupil + squint move together (face drop, inward set, bigger eyes) */
  eyeLProps?: AnimatedProps;
  eyeRProps?: AnimatedProps;
  noseProps?: AnimatedProps;
  mouthWrapProps?: AnimatedProps;
  /** 0 cub .. 1 grown (default): drives the 2nd crown tuft */
  grow?: number;
  /** chest heart colour; the egg the cub hatched from */
  heartColor?: string;
  colour?: HappiColour; // coat patch/fur; omit for the default INK/WHITE look (AD-C21, Wardrobe Colour segment)
  /** held props and ground to draw; omit for a bare figure */
  scene?: HappiScene;
  propsKit?: HappiPropsKit;
  /** continuous turntable angle in degrees (Wardrobe, story 2): turns on depth mode; omit for a front-on, non-turning rig */
  yaw?: SharedValue<number>;
  /** worn Items per Slot; omit for a bare figure */
  gear?: Partial<Record<GearSlot, string>>;
  /** the live pose; depth mode (a rig given a `yaw`) reads its channels */
  pose?: DerivedValue<HappiMatrices>;
  /** the stage colour behind her; the near arm's outline against the torso is drawn in it */
  halo?: string;
  /** the curl has come far enough in that her legs and tail are drawn over the body (HappiRig sets it from the live pose) */
  curled?: boolean;
  /** the Following Micropet to draw beside her; '' or absent is Solo (needs a live `pose`) */
  pet?: PetKind | "";
  /** the pet's follow spring (HappiRig sets it from `pet`) */
  petFollow?: PetFollow;
}

export interface RigPaint {
  patchColor: string;
  fur: string;
  ink: ReturnType<typeof patchInkOf>;
  line: ReturnType<typeof patchLineOf>;
  halo: string;
}

/** what every subtree of the rig reads: the caller's slots, the cub-only slots (unbound at grow 1), and the coat */
export interface RigPartProps {
  p: HappiRigProps;
  cub: HappiRigProps;
  grow: number;
  paint: RigPaint;
  /** bound only when the rig was given a `yaw`; undefined draws the front art */
  depth?: DepthProps;
}
