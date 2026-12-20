export type GearSlot = 'hat' | 'glasses' | 'neck' | 'outfit' | 'back' | 'shoes';
export const GEAR_SLOTS: readonly GearSlot[] = ['hat', 'glasses', 'neck', 'outfit', 'back', 'shoes'];

/** tile crop viewBoxes, ported from .agents/happi.js's `CROP` (Wardrobe + Find-card thumbnails). */
export const GEAR_CROP: Record<GearSlot, string> = {
  hat: '38 -22 184 184', glasses: '50 36 160 160', neck: '55 85 150 150',
  outfit: '30 60 200 200', back: '16 -18 228 270', shoes: '50 170 160 90',
};
