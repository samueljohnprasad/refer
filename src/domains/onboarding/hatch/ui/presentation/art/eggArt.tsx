// ponytail: the egg from the prototype's `eggBody()`: body, underside shade, highlight, speckles.
// H3 (hatch halves) and H4 (left-behind shell) build on these exports; ZIG is the shared crack line.
import React from 'react';
import { SvgXml } from 'react-native-svg';
import { SV } from './icons';

export const EGG_VIEWBOX = '0 0 100 124';
/** height / width of the egg art */
const EGG_RATIO = 124 / 100;
export const EGG_D = 'M50 4C75 4 94 44 94 74C94 102 74 120 50 120C26 120 6 102 6 74C6 44 25 4 50 4Z';
/** the zig-zag crack line as "x y x y ..." points (also the clip edge of the two shell halves) */
export const ZIG = '8 64 22 56 34 66 46 55 58 66 70 56 82 65 92 60';

export const eggBodyXml = (c: string): string =>
  `<path d="${EGG_D}" fill="${c}" stroke="#142414" stroke-opacity=".12" stroke-width="2"/>` +
  '<path d="M6 74C6 102 26 120 50 120C74 120 94 102 94 74C92 96 74 110 50 110C26 110 8 96 6 74Z" fill="#142414" opacity=".07"/>' +
  '<ellipse cx="33" cy="38" rx="8" ry="15" transform="rotate(24 33 38)" fill="#fff" opacity=".6"/>' +
  '<circle cx="64" cy="40" r="4.5" fill="#fff" opacity=".5"/><circle cx="72" cy="72" r="6.5" fill="#fff" opacity=".4"/>' +
  '<circle cx="38" cy="86" r="5" fill="#fff" opacity=".45"/><circle cx="60" cy="98" r="3" fill="#fff" opacity=".5"/>';

export const eggXml = (c: string): string => SV(eggBodyXml(c), EGG_VIEWBOX);

export interface EggSvgProps { c: string; width: number }

export function EggSvg({ c, width }: EggSvgProps): React.JSX.Element {
  return <SvgXml xml={eggXml(c)} width={width} height={width * EGG_RATIO} />;
}
