import React from "react";
import { G } from "react-native-svg";
import { GEAR_ART, type GearSlot } from "../gearArt";
import { AnimatedGroup, type AnimatedProps } from "./shared";

export interface GearLayerProps {
  slot: GearSlot;
  gear?: Partial<Record<GearSlot, string>>;
  /** depth mode: where this Item sits for the current yaw */
  animatedProps?: AnimatedProps;
  /** depth mode: draw only one half of the art (see HALF_CLIP) */
  clipId?: string;
}

/** the worn Item's art for one Slot, or nothing when the Slot is bare */
export function GearLayer({ slot, gear, animatedProps, clipId }: GearLayerProps): React.JSX.Element | null {
  const id = gear?.[slot];
  const art = id ? GEAR_ART[slot][id] : undefined;
  if (!art) return null;
  const shown = clipId ? <G clipPath={`url(#${clipId})`}>{art}</G> : art;
  return animatedProps ? <AnimatedGroup animatedProps={animatedProps}>{shown}</AnimatedGroup> : <G>{shown}</G>;
}
