// Home's icons, path data verbatim from .agents/home.html. Stroke icons take `color`; filled art ignores it.
import React from 'react';
import Svg, { Path, Rect } from 'react-native-svg';
import { HappiStatic } from '@/src/components/ui/happy-scene/HappiRig';

export interface IconProps { size?: number; color?: string }

function Stroke({ size = 22, color = '#44633f', width = 2, children }: IconProps & { width?: number; children: React.ReactNode }): React.JSX.Element {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" accessible={false}>
      {children}
    </Svg>
  );
}

export const BoltIcon = ({ size = 22 }: IconProps): React.JSX.Element => (
  <Svg width={size} height={size} viewBox="0 0 24 24" accessible={false}>
    <Path d="M13.5 2 4.5 13.5h6L9.5 22l9-11.5h-6Z" fill="#f5b942" stroke="#e0951c" strokeWidth={1.5} strokeLinejoin="round" />
  </Svg>
);


/** Happi's face: the Trail rail's walker, the "current stop" node and the "back" tile. The real rig art, head-cropped,
 *  so these small spots match Happi everywhere else instead of a dot-face stand-in. */
export const FaceMark = ({ size = 30 }: IconProps): React.JSX.Element => (
  <Svg width={size} height={size} viewBox="52 22 156 156" accessible={false}>
    <HappiStatic yaw={18} />
  </Svg>
);

/** a filled present: sage box and lid, an amber ribbon and bow, a soft highlight on the lid */
export const GiftIcon = ({ size = 22 }: IconProps): React.JSX.Element => (
  <Svg width={size} height={size} viewBox="0 0 24 24" accessible={false}>
    <Path d="M12 7.6C10.6 4.2 7.4 3.1 6.6 4.9c-.7 1.7 1.6 2.9 5.4 2.7Z" fill="#f5b942" stroke="#e0951c" strokeWidth={0.9} strokeLinejoin="round" />
    <Path d="M12 7.6c1.4-3.4 4.6-4.5 5.4-2.7.7 1.7-1.6 2.9-5.4 2.7Z" fill="#f5b942" stroke="#e0951c" strokeWidth={0.9} strokeLinejoin="round" />
    <Rect x={4.2} y={11} width={15.6} height={10} rx={2.2} fill="#5f8455" />
    <Rect x={3} y={7.4} width={18} height={4.6} rx={1.8} fill="#44633f" />
    <Rect x={4.6} y={8.3} width={5} height={1.1} rx={0.55} fill="#ffffff" opacity={0.28} />
    <Rect x={10.7} y={7.4} width={2.6} height={13.6} fill="#f5b942" />
    <Rect x={10.7} y={12} width={2.6} height={1.1} fill="#e0951c" opacity={0.6} />
  </Svg>
);

/** the Find marker on a Trail stop */
export const GemIcon = ({ size = 20 }: IconProps): React.JSX.Element => (
  <Svg width={size} height={size} viewBox="0 0 24 24" accessible={false}>
    <Path d="M12 3l7.5 9-7.5 9-7.5-9z" fill="#f5b942" stroke="#fff" strokeWidth={2} strokeLinejoin="round" />
  </Svg>
);

export const BackIcon = ({ size = 22, color = '#44633f' }: IconProps): React.JSX.Element => (
  <Stroke size={size} color={color} width={2.4}><Path d="M15 5l-7 7 7 7" /></Stroke>
);
export const CloseIcon = ({ size = 20, color = '#4b4b4b' }: IconProps): React.JSX.Element => (
  <Stroke size={size} color={color} width={2.4}><Path d="M6 6l12 12M18 6L6 18" /></Stroke>
);
/** home.html `#acct`: the header's Account glyph */
export const PlusIcon = ({ size = 22, color = '#44633f' }: IconProps): React.JSX.Element => (
  <Stroke size={size} color={color}><Path d="M12 5v14M5 12h14" /></Stroke>
);

/** Weekly milestone star: `on` = claimed, `ready` = reached but unclaimed */
export const StarIcon = ({ size = 22, on, ready }: IconProps & { on?: boolean; ready?: boolean }): React.JSX.Element => (
  <Svg width={size} height={size} viewBox="0 0 24 24" accessible={false}>
    <Path
      d="M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2 6.4 20.2l1.1-6.3L2.9 9.5l6.3-.9Z"
      fill={on ? '#f5b942' : ready ? '#fff4d8' : '#ececec'}
      stroke={on ? '#e0951c' : ready ? '#f5b942' : '#d6d6d6'}
      strokeWidth={1.6}
      strokeLinejoin="round"
    />
  </Svg>
);
