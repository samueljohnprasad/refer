// home.html `placeSay()`: centre the bubble over Happi's head, 12 pt in from each side, 16 pt above the head, never
// above the header band; the tail tip follows the head, kept 22 pt inside the bubble's ends.
/** The native toolbar band (98) + 4: only the status bar and the glass toolbar buttons sit above it. The 44 pt chip row (98 to 142) sits under the bubble when her head is high. A calibration knob, tuned on-device. */
export const SAY_HEADER_FLOOR = 102;
/** The head's top as a share of Happi's figure box. A calibration knob, tuned on-device against home.html so the tail tip sits the same gap above her head. */
export const HEAD_TOP_AT = 0.1;

export interface SayAnchor { headX: number; headTop: number; heroWidth: number }

export interface SayPlacement { left: number; top: number; tailX: number }

export function placeSay({ headX, headTop, heroWidth, bubbleWidth, bubbleHeight }: SayAnchor & { bubbleWidth: number; bubbleHeight: number }): SayPlacement {
  const left = Math.min(Math.max(headX - bubbleWidth / 2, 12), heroWidth - bubbleWidth - 12);
  const top = Math.max(SAY_HEADER_FLOOR, headTop - bubbleHeight - 16);
  const tailX = Math.min(Math.max(headX - left, 22), bubbleWidth - 22);
  return { left, top, tailX };
}

/** where the head is, from a figure box in hero points */
export const headAnchor = (box: { left: number; top: number; width: number; height: number }): Pick<SayAnchor, 'headX' | 'headTop'> => ({
  headX: box.left + box.width / 2,
  headTop: box.top + box.height * HEAD_TOP_AT,
});
