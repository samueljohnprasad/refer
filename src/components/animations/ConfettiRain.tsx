// Falling paper for earned-milestone moments only (reward moments): one ~2.4 s pass, ease-out, no flashing (soul F11).
// `ConfettiExplosion` next door is an 80 pt radial puff; this one crosses the whole screen. Reduce Motion draws nothing.
import React, { useEffect, useMemo } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { cancelAnimation, Easing, interpolate, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import { useReducedMotion } from '@/src/hooks/useReducedMotion';

const COLORS = ['#f5b942', '#8fbf7a', '#8f84c4', '#e8553e', '#5B9FED', '#d3cdeb'];
const FALL_MS = 2400;

interface Piece { x: number; delay: number; w: number; h: number; spin: number; drift: number; color: string }

const piecesFor = (count: number, width: number): Piece[] =>
  Array.from({ length: count }, (_, i) => ({
    x: Math.random() * width,
    delay: Math.random() * 600,
    w: 6 + Math.random() * 4,
    h: 10 + Math.random() * 6,
    spin: (Math.random() < 0.5 ? -1 : 1) * (180 + Math.random() * 360),
    drift: (Math.random() - 0.5) * 60,
    color: COLORS[i % COLORS.length],
  }));

function Paper({ piece, height }: { piece: Piece; height: number }): React.JSX.Element {
  const t = useSharedValue(0);
  useEffect(() => {
    t.value = withDelay(piece.delay, withTiming(1, { duration: FALL_MS, easing: Easing.out(Easing.quad) }));
    return () => cancelAnimation(t);
  }, [piece.delay, t]);
  const style = useAnimatedStyle(() => ({
    opacity: interpolate(t.value, [0, 0.85, 1], [1, 1, 0]),
    transform: [
      { translateX: piece.drift * t.value },
      { translateY: -40 + (height + 80) * t.value },
      { rotate: `${piece.spin * t.value}deg` },
    ],
  }));
  return <Animated.View style={[styles.piece, { left: piece.x, width: piece.w, height: piece.h, backgroundColor: piece.color }, style]} />;
}

export function ConfettiRain({ count = 36 }: { count?: number }): React.JSX.Element | null {
  const reduced = useReducedMotion();
  const { width, height } = useWindowDimensions();
  const pieces = useMemo(() => piecesFor(count, width), [count, width]);
  if (reduced) return null;
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {pieces.map((p, i) => <Paper key={i} piece={p} height={height} />)}
    </View>
  );
}

const styles = StyleSheet.create({ piece: { position: 'absolute', top: 0, borderRadius: 2 } });
