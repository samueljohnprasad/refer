// Back Slot art, ported from .agents/happi.js's WARDROBE.back table (straps + pack, drawn behind the figure).
import React from 'react';
import { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
import { INK, rim } from './shared';

/** the two wings, apart: a turning Happi flaps each about its root (.agents/happi.js data-wingL / data-wingR) */
export const WINGS = {
  left: <Path d="M122 176 C95 154 66 158 68 179 C69 189 81 193 90 192 C80 198 81 209 94 209 C106 209 117 198 124 188 Z" fill="#FFFFFF" {...rim} />,
  right: <Path d="M138 176 C165 154 194 158 192 179 C191 189 179 193 170 192 C180 198 179 209 166 209 C154 209 143 198 136 188 Z" fill="#FFFFFF" {...rim} />,
};

export const BACK: Record<string, React.ReactNode> = {
  backpack: (
    <G>
      <Path d="M104 152 C101 172 101 196 104 214" fill="none" stroke="#D96B43" strokeWidth={7.5} strokeLinecap="round" />
      <Path d="M156 152 C159 172 159 196 156 214" fill="none" stroke="#D96B43" strokeWidth={7.5} strokeLinecap="round" />
      <Rect x={89} y={157} width={82} height={56} rx={16} fill="#E07A5F" {...rim} />
      <Rect x={103} y={186} width={54} height={21} rx={7} fill="#C9644A" {...rim} />
      <Rect x={125} y={181} width={10} height={12} rx={3} fill="#F6C453" stroke={INK} strokeWidth={2.4} />
    </G>
  ),
  wings: <G>{WINGS.left}{WINGS.right}</G>,
  cape: (
    <G>
      <Path d="M104 156 Q130 166 156 156" fill="none" stroke="#7A5980" strokeWidth={6} strokeLinecap="round" />
      <Circle cx={130} cy={161} r={5.5} fill="#F6C453" stroke={INK} strokeWidth={2.2} />
      <Path d="M94 156 L77 224 C95 231 112 233 130 233 C148 233 165 231 183 224 L166 156 Z" fill="#7A5980" {...rim} />
      <Circle cx={112} cy={208} r={3} fill="#F6C453" />
      <Circle cx={148} cy={204} r={2.5} fill="#F6C453" />
      <Circle cx={130} cy={190} r={3.5} fill="#F6C453" />
    </G>
  ),
  jetpack: (
    <G>
      <Path d="M103 153 L115 186 H145 L157 153" fill="none" stroke="#CBD5E1" strokeWidth={6.5} strokeLinecap="round" strokeLinejoin="round" />
      <Rect x={122} y={180} width={16} height={11} rx={3} fill="#E07A5F" stroke={INK} strokeWidth={2.2} />
      <Rect x={114} y={170} width={32} height={24} rx={5} fill="#64748B" {...rim} />
      <Rect x={96} y={156} width={24} height={50} rx={11} fill="#E2E8F0" {...rim} />
      <Rect x={140} y={156} width={24} height={50} rx={11} fill="#E2E8F0" {...rim} />
    </G>
  ),
  shell: (
    <G>
      <Path d="M103 156 L157 210 M157 156 L103 210" stroke="#D4A373" strokeWidth={5.5} strokeLinecap="round" />
      <Circle cx={130} cy={183} r={6} fill="#FAEDCD" stroke={INK} strokeWidth={2.2} />
      <Ellipse cx={130} cy={185} rx={42} ry={33} fill="#FAEDCD" {...rim} />
      <Ellipse cx={130} cy={185} rx={36} ry={27} fill="#6B9E78" {...rim} />
    </G>
  ),
  guitar: (
    <G>
      <Path d="M102 154 L158 214" stroke="#8D5B4C" strokeWidth={6.5} strokeLinecap="round" />
      <G transform="rotate(24 130 182)">
        <Rect x={125} y={128} width={10} height={36} rx={3} fill="#7F4F24" {...rim} />
        <Rect x={123} y={120} width={14} height={12} rx={3} fill="#582F0E" {...rim} />
        <Path d="M114 168 C104 168 104 184 114 188 C101 194 102 215 130 215 C158 215 159 194 146 188 C156 184 156 168 146 168 Z" fill="#D4A373" {...rim} />
        <Circle cx={130} cy={189} r={7.5} fill={INK} />
      </G>
    </G>
  ),
};
