// ponytail: prototype `#app` wash: `linear-gradient(180deg, egg-soft 0, #fff 58%)`; picking an egg cross-fades it over 300 ms --open
// (stacked fading layers, see useFadeLayers).
import React from 'react';
import { StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated from 'react-native-reanimated';
import { useFadeLayers, useLayerFade } from '../primitives/useFadeLayers';

const FILL = StyleSheet.absoluteFill;

interface FadeLayerProps { id: number; color: string; instant: boolean; onOpaque: (id: number) => void }

function FadeLayer({ id, color, instant, onOpaque }: FadeLayerProps): React.JSX.Element {
  const style = useLayerFade(id, instant, onOpaque);
  return (
    <Animated.View style={[FILL, style]} pointerEvents="none">
      <LinearGradient colors={[color, '#ffffff']} locations={[0, 0.58]} style={FILL} />
    </Animated.View>
  );
}

export function HatchBackground({ color }: { color: string }): React.JSX.Element {
  const { layers, dropBelow } = useFadeLayers(color);
  return (
    <>
      {layers.map((l) => <FadeLayer key={l.id} id={l.id} color={l.color} instant={l.id === 0} onOpaque={dropBelow} />)}
    </>
  );
}
