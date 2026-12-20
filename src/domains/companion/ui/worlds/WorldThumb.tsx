// A region's world as a plain thumbnail: one un-shifted tile, no motes and no Happi. `muted` is the Trail map's "next
// place" look (greyscale at 45 percent, nothing to buy or unlock); the Energy card's trip thumb is full colour.
import React from 'react';
import { View } from 'react-native';
import Svg, { Defs, G } from 'react-native-svg';
import type { Region } from '../../data/catalog';
import type { TimeSlot } from '../../domain/timeSlot';
import { BUILT_WORLDS } from './registry';

export interface WorldThumbProps { region: Region; slot?: TimeSlot; muted?: boolean }

export function WorldThumb({ region, slot = 'day', muted = false }: WorldThumbProps): React.JSX.Element {
  const world = BUILT_WORLDS[region] ?? BUILT_WORLDS.bamboo;
  if (!world) return <View className="h-full w-full bg-happy-sep" />;
  const art = world(slot);
  return (
    <View className="h-full w-full overflow-hidden" pointerEvents="none" style={muted ? { filter: 'grayscale(1)', opacity: 0.45 } : undefined}>
      <Svg width="100%" height="100%" viewBox="-15 120 453 340" preserveAspectRatio="xMidYMax slice">
        {art.defs ? <Defs>{art.defs}</Defs> : null}
        <G transform="translate(-85 120)">
          {art.sky}
          {art.far}
          {art.mid}
          {art.ground}
          {art.canopy}
          {art.floor}
        </G>
      </Svg>
    </View>
  );
}
