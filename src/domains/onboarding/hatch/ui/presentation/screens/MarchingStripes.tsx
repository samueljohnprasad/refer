// ponytail: the energy bar's diagonal stripes (prototype `.bar i::before`): -45deg 7/7 stripes on a 19.8 px tile that slide one tile
// period per 1.1 s on a linear loop, so the loop never seams. The slide is a transform (UI thread); reduced motion shows it still.
import React, { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import Animated, { Easing, cancelAnimation, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { SvgXml } from 'react-native-svg';
import { useHatchFlow } from '../../containers/HatchFlowContext';

const TILE = 19.8;
const WIDTH = 400; // wider than any bar; the fill clips it
const HEIGHT = 16;
const XML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}">
  <defs><pattern id="s" width="${TILE}" height="${TILE}" patternUnits="userSpaceOnUse">
    <polygon points="0,0 9.9,0 0,9.9" fill="#fff" fill-opacity=".22"/>
    <polygon points="${TILE},0 ${TILE},9.9 9.9,${TILE} 0,${TILE}" fill="#fff" fill-opacity=".22"/>
  </pattern></defs>
  <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#s)"/></svg>`;

export function MarchingStripes(): React.JSX.Element {
  const { reducedMotion } = useHatchFlow();
  const x = useSharedValue(0);
  useEffect(() => {
    if (reducedMotion) return;
    x.value = withRepeat(withTiming(TILE, { duration: 1100, easing: Easing.linear }), -1, false);
    return () => cancelAnimation(x);
  }, [reducedMotion, x]);
  const style = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
  return (
    <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { left: -20, right: undefined, width: WIDTH }, style]}>
      <SvgXml xml={XML} width={WIDTH} height={HEIGHT} />
    </Animated.View>
  );
}
