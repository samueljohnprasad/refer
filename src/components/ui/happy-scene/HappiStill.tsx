// One frozen Happi at a life stage: the Wardrobe's tiles. It is the live rig's own parts (HappiFigure) drawn from a single
// depth frame instead of a ticking pose, so a tile shows an Item exactly as the turntable does and nothing is animated.
import React from 'react';
import { PIVOT } from './art';
import { babyFactors } from './baby';
import { depthFrame } from './depth/frame';
import { GEAR_CROP, type GearSlot } from './gearArt';
import type { HappiColour } from './happiColour';
import { HappiFigure } from './HappiRig';
import { channelsToRig, type RigMatrices } from './happiMotionEngine';
import { NEUTRAL, NO_EXTRAS } from './happiPoses';
import { StillFrame } from './rig/shared';
import type { HappiRigProps } from './rig/types';
import type { DepthProps } from './useDepthProps';
import { flatKeys } from './useHappiGuideMotion';

// standing with her arms down at her sides, the stance the flat tiles always had
const TILE_POSE = flatKeys({ ...NEUTRAL, aL: 0, eL: 0, aR: 0, eR: 0 });

/** the live rig's slots a frozen frame still reads, as plain props */
const slotsOf = (rig: RigMatrices): Partial<HappiRigProps> => ({
  shadowProps: {}, rootProps: {}, bodyProps: { matrix: rig.body }, heartProps: {}, armLProps: {}, armLFrontProps: {}, foreLProps: {},
  padProps: { opacity: rig.padL }, padRProps: { opacity: rig.padR }, armRProps: {}, foreRProps: {}, headProps: {}, earLProps: {}, earRProps: {}, faceProps: {},
  eyesLProps: { matrix: rig.eyeLooks[0].lid, opacity: rig.eyeLooks[0].open }, eyesRProps: { matrix: rig.eyeLooks[1].lid, opacity: rig.eyeLooks[1].open },
  pupilsProps: {}, pupilLProps: { matrix: rig.eyeLooks[0].pup }, pupilRProps: { matrix: rig.eyeLooks[1].pup },
  happyLProps: { opacity: rig.eyeLooks[0].happy }, happyRProps: { opacity: rig.eyeLooks[1].happy },
  closedLProps: { opacity: rig.eyeLooks[0].closed }, closedRProps: { opacity: rig.eyeLooks[1].closed },
});

export interface HappiStillProps {
  /** where she faces, in degrees; a tile shows her a little turned (24) or, for a back Item, from behind (150) */
  yaw: number;
  /** her stage: 0 cub .. 1 grown */
  grow: number;
  gear?: Partial<Record<GearSlot, string>>;
  colour?: HappiColour;
}

export function HappiStill({ yaw, grow, gear, colour }: HappiStillProps): React.JSX.Element {
  const rig = channelsToRig(TILE_POSE, {}, 0, 0, 0, 0, undefined, grow, NO_EXTRAS);
  const frame = depthFrame(yaw, rig.drive, grow, { hat: gear?.hat, glasses: gear?.glasses, outfit: gear?.outfit, back: gear?.back });
  const p = { ...slotsOf(rig), grow, gear, colour } as HappiRigProps;
  return (
    <StillFrame.Provider value>
      <HappiFigure p={p} depth={frame as DepthProps} />
    </StillFrame.Provider>
  );
}

/**
 * A tile's crop at a stage: the grown crop, shrunk toward the floor with her and lowered by how far her head, torso or
 * feet sink, so each Item keeps the same framing at every stage.
 */
export function stillCrop(slot: GearSlot, grow: number): string {
  const [x, y, w, h] = GEAR_CROP[slot].split(' ').map(Number);
  const f = babyFactors(grow);
  const sink = slot === 'shoes' ? 0 : slot === 'outfit' || slot === 'back' ? f.torsoDrop : f.neckDrop;
  const [floorX, floorY] = PIVOT.floor;
  const s = f.rootS;
  return [floorX + (x - floorX) * s, floorY + (y + sink - floorY) * s, w * s, h * s].map((n) => n.toFixed(1)).join(' ');
}
