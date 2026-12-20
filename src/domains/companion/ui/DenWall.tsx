// The Den's portrait box (390x460, bottom-anchored and sliced to the hero) and the vignette over every Den. The Cozy Den's
// own art is dens/cozy.tsx, drawn in the prototype's 560x340 box like the themed Dens.
import React from 'react';
import { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';

export const DEN_W = 390;
export const DEN_H = 460;

export const Vignette = ({ id }: { id: string }): React.JSX.Element => (
  <>
    <Defs>
      <RadialGradient id={id} cx=".5" cy=".62" r=".75">
        <Stop offset=".62" stopColor="#5A3E34" stopOpacity={0} />
        <Stop offset="1" stopColor="#5A3E34" stopOpacity={0.16} />
      </RadialGradient>
    </Defs>
    <Rect x={-20} y={-20} width={DEN_W + 40} height={DEN_H + 40} fill={`url(#${id})`} />
  </>
);
