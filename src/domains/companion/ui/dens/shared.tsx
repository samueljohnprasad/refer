// What every themed Den draws with, ported from happi-360.html's renderDenSharedDefs: the floor and ceiling shade and
// the warm lamp glow. The prototype's blur, drop-shadow and paper-grain filters are not used (the app draws none
// anywhere): a glow is the radial gradient already under it, a soft shadow a low-opacity ellipse, and grain is left out.
import React from 'react';
import { LinearGradient, RadialGradient, Stop } from 'react-native-svg';
import type { DenCtx } from '../denPalettes';

/** floorAO, ceilAO and warmGlow, ids `x.ref(...)` like every gradient in a Den */
export const SharedDefs = ({ x }: { x: DenCtx }): React.JSX.Element => (
  <>
    <LinearGradient id={x.ref('floorAO')} x1="0" y1="0" x2="0" y2="1">
      <Stop offset="0" stopColor="#2E2115" stopOpacity={x.night ? 0.36 : 0.14} />
      <Stop offset=".55" stopColor="#2E2115" stopOpacity={x.night ? 0.1 : 0.04} />
      <Stop offset="1" stopColor="#2E2115" stopOpacity={0} />
    </LinearGradient>
    <LinearGradient id={x.ref('ceilAO')} x1="0" y1="0" x2="0" y2="1">
      <Stop offset="0" stopColor="#2A1F16" stopOpacity={x.night ? 0.28 : 0.1} />
      <Stop offset="1" stopColor="#2A1F16" stopOpacity={0} />
    </LinearGradient>
    <RadialGradient id={x.ref('warmGlow')} cx=".5" cy=".5" r=".5">
      <Stop offset="0" stopColor="#FFEBB0" stopOpacity={x.night ? 0.65 : 0.34} />
      <Stop offset=".48" stopColor="#FFD882" stopOpacity={x.night ? 0.24 : 0.11} />
      <Stop offset="1" stopColor="#FFD882" stopOpacity={0} />
    </RadialGradient>
  </>
);

/** a top-to-bottom two-stop gradient, the shape nearly every wall and floor in the prototype's defs takes */
export const VGradient = ({ id, from, to }: { id: string; from: string; to: string }): React.JSX.Element => (
  <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
    <Stop offset="0" stopColor={from} />
    <Stop offset="1" stopColor={to} />
  </LinearGradient>
);

/** the prototype's `isSunset`; DenCtx already has `night`. Morning draws as day. */
export const isSunset = (x: DenCtx): boolean => x.slot === 'sunset';
