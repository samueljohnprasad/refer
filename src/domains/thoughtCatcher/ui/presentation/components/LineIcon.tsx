// ponytail: the prototype's inline line icons (`IC()` in thought-catcher.html): 24-grid paths drawn at stroke 2.5.
// Feather's glyphs are stroke 2 and read lighter next to the rest of the page.
import React from 'react';
import Svg, { Path } from 'react-native-svg';

const PATHS = {
  back: 'M15 5l-7 7 7 7',
  close: 'M6 6l12 12M18 6L6 18',
  arrow: 'M5 12h14M13 6l6 6-6 6',
  chevron: 'M9 6l6 6-6 6',
  plus: 'M12 5v14M5 12h14',
  check: 'M5 12.5l4.5 4.5L19 7',
  again: 'M20 12a8 8 0 1 1-2.6-5.9M20 4v5h-5',
  bookmarkPlus: 'M6 3h12v18l-6-4-6 4ZM12 7v6M9 10h6',
  bookmarkCheck: 'M6 3h12v18l-6-4-6 4ZM9 10l2 2 4-4',
} as const;

export type LineIconName = keyof typeof PATHS;

/** `stroke` is the prototype's stroke-width where it differs from the default 2.5 (the select tick draws at 3.5). */
export function LineIcon({ name, size = 22, color, stroke = 2.5 }: { name: LineIconName; size?: number; color: string; stroke?: number }): React.JSX.Element {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Path d={PATHS[name]} stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}
