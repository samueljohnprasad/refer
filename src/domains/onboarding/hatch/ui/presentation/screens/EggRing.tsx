// ponytail: H2's ring (CSS 130-150, JS 528-541): five eggs on a circle (R 136 around [160,170]) with the picked colour as a big egg
// on a pedestal in the middle. Each egg idles on its own bob phase; picking squashes the picked egg and the big one and pulses the
// pedestal. The pedestal colour cross-fades 300 ms (the prototype tweens `--egg`).
import React, { useState } from 'react';
import { Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import Animated, {
  interpolate, useAnimatedStyle, useSharedValue, withTiming, type SharedValue,
} from 'react-native-reanimated';
import { SvgXml } from 'react-native-svg';
import { HAPPY_COLORS as C } from '@/lib/tokens';
import { EGGS, type EggDef } from '../../../domain/hatch';
import { useHatchFlow } from '../../containers/HatchFlowContext';
import { EggSvg, eggXml } from '../art/eggArt';
import { CHECK } from '../art/icons';
import { SvgIcon } from '../primitives/SvgIcon';
import { useFadeLayers, useLayerFade } from '../primitives/useFadeLayers';
import { eggTints } from '../theme/eggTheme';
import { buzz } from '../theme/haptics';
import { OPEN } from '../theme/motion';
import { SPRING_EASE } from './hatchEase';

const R = 136;
const CENTRE = [160, 170] as const;
/** `top:52%` of the 330 ring */
const MID_Y = 171.6;

const BOB_FRAME = { transform: [{ translateY: 0 }, { rotate: '0deg' }] } as const;
/** `eggbob`: every egg idles on its own phase (the check in the badge too: the prototype's `.eggb svg` rule matches it) */
const bob = (phase: number) => ({
  animationName: { from: BOB_FRAME, '50%': { transform: [{ translateY: -4 }, { rotate: '3deg' }] }, to: BOB_FRAME },
  animationDuration: '3.2s',
  animationIterationCount: 'infinite',
  animationTimingFunction: 'ease-in-out',
  animationDelay: `${-phase * 0.7}s`,
}) as const;

/** CSS drop-shadow(0 y blur): iOS shadowRadius is half the CSS blur */
const dropShadow = (y: number, blur: number, a: number) => ({
  shadowColor: C.label, shadowOffset: { width: 0, height: y }, shadowOpacity: a, shadowRadius: blur / 2,
});

/** transition rows [property, ms]; reduced motion keeps opacity and drops the travel (prototype tail rule) */
const trans = (still: boolean, rows: ReadonlyArray<readonly [string, number]>) => {
  const use = still ? rows.filter(([p]) => p === 'opacity') : rows;
  if (!use.length) return {};
  return {
    transitionProperty: use.map(([p]) => p),
    transitionDuration: use.map(([, ms]) => `${ms}ms`),
    transitionTimingFunction: use.map(([p]) => (p === 'transform' ? SPRING_EASE : 'ease')),
  };
};

const eggPos = (i: number): { left: number; top: number } => {
  const a = ((-90 + i * 72) * Math.PI) / 180;
  return { left: CENTRE[0] + R * Math.cos(a) - 31, top: CENTRE[1] + R * Math.sin(a) - 39 };
};

const discXml = (c: string): string => {
  const t = eggTints(c);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><defs><radialGradient id="p" cx="100" cy="100" r="141.4" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${t.pedestalInner}"/><stop offset=".52" stop-color="${t.pedestalMid}"/><stop offset=".72" stop-color="${t.pedestalMid}" stop-opacity="0"/></radialGradient></defs><rect width="200" height="200" fill="url(#p)"/></svg>`;
};

/** WAAPI `easing` shapes the whole run, not each leg: one eased progress 0 -> 1, keyframes at these offsets (linear between) */
const SQUASH_AT = [0, 0.25, 0.55, 1];
const SQUASH_X = [1, 1.2, 0.9, 1];
const SQUASH_Y = [1, 0.8, 1.14, 1];
const PULSE_AT = [0, 0.35, 1];
const PULSE_S = [1, 1.14, 1];

interface DiscLayerProps { id: number; color: string; instant: boolean; onOpaque: (id: number) => void }

function DiscLayer({ id, color, instant, onOpaque }: DiscLayerProps): React.JSX.Element {
  const style = useLayerFade(id, instant, onOpaque);
  return <Animated.View style={[StyleSheet.absoluteFill, style]}><SvgXml xml={discXml(color)} width={200} height={200} /></Animated.View>;
}

function Pedestal({ c, pulse }: { c: string; pulse: SharedValue<number> }): React.JSX.Element {
  const { layers, dropBelow } = useFadeLayers(c);
  const scale = useAnimatedStyle(() => ({ transform: [{ scale: interpolate(pulse.value, PULSE_AT, PULSE_S) }] }));
  return (
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: 60, top: MID_Y - 100, width: 200, height: 200 }, scale]}>
      <View style={[StyleSheet.absoluteFill, { borderRadius: 100, overflow: 'hidden' }]}>
        {layers.map((l) => <DiscLayer key={l.id} id={l.id} color={l.color} instant={l.id === 0} onOpaque={dropBelow} />)}
      </View>
    </Animated.View>
  );
}

/** `t`: squash progress of the picked egg (and the centre egg), 1 at rest */
interface Squash { pick: SharedValue<number>; t: SharedValue<number> }

function EggButton({ egg, i, selected, onPick, squash, still }: {
  egg: EggDef; i: number; selected: boolean; onPick: () => void; squash: Squash; still: boolean;
}): React.JSX.Element {
  const [down, setDown] = useState(false);
  const mine = useAnimatedStyle(() => ({
    transform: [
      { scaleX: squash.pick.value === i ? interpolate(squash.t.value, SQUASH_AT, SQUASH_X) : 1 },
      { scaleY: squash.pick.value === i ? interpolate(squash.t.value, SQUASH_AT, SQUASH_Y) : 1 },
    ],
  }));
  const body = {
    transform: selected ? [{ translateY: -8 }, { scale: 1.08 }] : [{ translateY: 0 }, { scale: down ? 0.94 : 1 }],
    ...trans(still, [['transform', 300]]),
  };
  return (
    <Pressable
      onPress={() => { buzz(); onPick(); }}
      onPressIn={() => setDown(true)}
      onPressOut={() => setDown(false)}
      accessibilityRole="radio"
      accessibilityLabel={`${egg.name} egg`}
      accessibilityState={{ checked: selected }}
      style={{ position: 'absolute', width: 62, height: 78, ...eggPos(i) }}
    >
      <Animated.View style={[StyleSheet.absoluteFill, body]}>
        <Animated.View
          pointerEvents="none"
          style={[{ position: 'absolute', top: -11, left: -12, right: -12, bottom: -9, borderWidth: 3, borderColor: C.ink,
            borderTopLeftRadius: '50%', borderTopRightRadius: '50%', borderBottomLeftRadius: '46%', borderBottomRightRadius: '46%', opacity: selected ? 1 : 0, transform: [{ scale: selected ? 1 : 0.9 }], ...trans(still, [['opacity', 200], ['transform', 300]]) }]}
        />
        <Animated.View
          pointerEvents="none"
          style={[{ position: 'absolute', left: '12%', right: '12%', bottom: -8, height: 8, borderRadius: 4, backgroundColor: 'rgba(20,36,20,0.08)',
            opacity: selected ? 0.6 : 1, transform: [{ translateY: selected ? 8 : 0 }, { scale: selected ? 0.8 : 1 }] },
            trans(still, [['opacity', 300], ['transform', 300]])]}
        />
        <Animated.View pointerEvents="none" style={[{ flex: 1, transformOrigin: '50% 100%' }, still ? null : bob(i)]}>
          <Animated.View style={[{ flex: 1, transformOrigin: '50% 100%' }, dropShadow(6, 6, 0.12), mine]}>
            <SvgXml xml={eggXml(egg.c)} width={62} height={78} />
          </Animated.View>
        </Animated.View>
        <Animated.View
          pointerEvents="none"
          style={[{ position: 'absolute', right: -10, bottom: -4, width: 24, height: 24, borderRadius: 12, backgroundColor: C.ink,
            opacity: selected ? 1 : 0, transform: [{ scale: selected ? 1 : 0.85 }], ...trans(still, [['opacity', 150], ['transform', 300]]) }]}
        >
          <Animated.View style={[{ transformOrigin: '50% 100%' }, still ? null : bob(i)]}><SvgIcon xml={CHECK} size={24} /></Animated.View>
        </Animated.View>
      </Animated.View>
    </Pressable>
  );
}

export function EggRing(): React.JSX.Element {
  const { state: { egg }, setEgg, reducedMotion } = useHatchFlow();
  const pick = useSharedValue(-1);
  const t = useSharedValue(1);
  const pulse = useSharedValue(1);
  const squash: Squash = { pick, t };
  const centre = useAnimatedStyle(() => ({
    transform: [{ scaleX: interpolate(t.value, SQUASH_AT, SQUASH_X) }, { scaleY: interpolate(t.value, SQUASH_AT, SQUASH_Y) }],
  }));
  // screens <= 360 wide get the prototype's `zoom:.86`; a transform does not shrink the layout box, so the margins give the slack back
  const { width } = useWindowDimensions();
  const zoom = width <= 360 ? 0.86 : 1;
  const trim = (330 * (1 - zoom)) / 2;

  // 480 ms squash-and-stretch (1 -> 1.2x.8 @25% -> .9x1.14 @55% -> 1) and a 520 ms pedestal pulse (@35%), both eased --open end to end
  const play = (i: number): void => {
    if (reducedMotion) return;
    pick.value = i;
    t.value = 0;
    t.value = withTiming(1, { duration: 480, easing: OPEN });
    pulse.value = 0;
    pulse.value = withTiming(1, { duration: 520, easing: OPEN });
  };

  return (
    <View accessibilityRole="radiogroup" accessibilityLabel="Egg colour" style={{ width: 320, height: 330, alignSelf: 'center', marginTop: 48 - trim, marginBottom: -trim, transform: [{ scale: zoom }] }}>
      <Pedestal c={egg.c} pulse={pulse} />
      <Animated.View
        pointerEvents="none"
        accessible={false}
        style={[{ position: 'absolute', left: 114, top: MID_Y - 57, width: 92 }, reducedMotion ? null : bob(0)]}
      >
        <Animated.View style={[dropShadow(8, 8, 0.14), centre]}><EggSvg c={egg.c} width={92} /></Animated.View>
      </Animated.View>
      {EGGS.map((e, i) => (
        <EggButton key={e.id} egg={e} i={i} selected={e.id === egg.id} still={reducedMotion} squash={squash} onPick={() => { setEgg(e); play(i); }} />
      ))}
    </View>
  );
}
