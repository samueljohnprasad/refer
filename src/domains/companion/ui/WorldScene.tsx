// Every Region's world (architecture seam 4), the Return Story's walk and Home's Away hero: a 390x460 box, one
// world component for any Region (epic C1). Every Region draws through worlds/kit.tsx's ProtoWorld and a
// per-Region WorldDef (worlds/bamboo.tsx, worlds/sakura.tsx, worlds/coast.tsx, …), registered in BUILT_WORLDS —
// a Region whose task hasn't landed yet falls back to the Bamboo Trail's own world rather than drawing nothing
// (story 7.10 Design Notes, 7.11). Reduce Motion freezes all drift. `children` stand between the back and the
// front layers, which is where Happi walks.
import React from 'react';
import type { SharedValue } from 'react-native-reanimated';
import type { Region } from '../data/catalog';
import type { TimeSlot } from '../domain/timeSlot';
import { ProtoWorld } from './worlds/kit';
import { BUILT_WORLDS } from './worlds/registry';

export { WORLD_H, WORLD_W } from './worlds/kit';

export interface WorldSceneProps {
  /** which world to draw; null (nothing known yet) and 'bamboo' both draw the Bamboo Trail */
  regionId: Region | null;
  /** unbounded: 1 is the Return Story's whole 12 s walk, and every plane wraps past it */
  progress: SharedValue<number>;
  slot: TimeSlot;
  reducedMotion: boolean;
  /** the host box (TrailScene already has it): each Region's canopy stays pinned near its visible top */
  width: number;
  height: number;
  children?: React.ReactNode;
}

export const WorldScene = React.memo(function WorldScene({ regionId, progress, slot, reducedMotion, width, height, children }: WorldSceneProps): React.JSX.Element {
  const world = (regionId && BUILT_WORLDS[regionId]) || BUILT_WORLDS.bamboo;
  return (
    <ProtoWorld world={world} progress={progress} slot={slot} reducedMotion={reducedMotion} width={width} height={height}>
      {children}
    </ProtoWorld>
  );
});
