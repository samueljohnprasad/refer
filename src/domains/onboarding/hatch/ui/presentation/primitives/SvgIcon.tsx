// ponytail: decorative SVG xml string (ART / CHECK / BOLT / X) at a square size; `color` feeds `currentColor`.
import React from 'react';
import { SvgXml } from 'react-native-svg';

export interface SvgIconProps { xml: string; size: number; color?: string }

export function SvgIcon({ xml, size, color }: SvgIconProps): React.JSX.Element {
  return <SvgXml xml={xml} width={size} height={size} color={color} accessible={false} />;
}
