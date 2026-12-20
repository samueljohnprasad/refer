// ponytail: H7 mood words (prototype `.words` / `.word`): five tactile orbs; the picked one grows to 1.16 on the spring and the
// card turns sage. The orb is the CSS radial-gradient(circle at 35% 30%, #fff, c 45%, c darkened 12%) drawn as an SVG gradient.
import React from 'react';
import { View } from 'react-native';
import Animated from 'react-native-reanimated';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';
import { HAPPY_COLORS as C } from '@/lib/tokens';
import { WORDS } from '../../../domain/hatch';
import { RimPressable } from '../primitives/RimPressable';
import { mix } from '../theme/eggTheme';
import { buzz } from '../theme/haptics';
import { CSS_OPEN, CSS_SPRING } from '../theme/motion';

const ORB = 34;

function Orb({ id, colour, selected }: { id: string; colour: string; selected: boolean }): React.JSX.Element {
  return (
    <Animated.View
      style={{
        width: ORB, height: ORB, transform: [{ scale: selected ? 1.16 : 1 }],
        transitionProperty: 'transform', transitionDuration: '350ms', transitionTimingFunction: CSS_SPRING,
      }}
    >
      <Svg width={ORB} height={ORB} viewBox={`0 0 ${ORB} ${ORB}`}>
        <Defs>
          {/* r = distance from (35%, 30%) to the far corner, as a share of the box */}
          <RadialGradient id={id} cx="0.35" cy="0.3" r="0.956">
            <Stop offset="0" stopColor="#ffffff" />
            <Stop offset="0.45" stopColor={colour} />
            <Stop offset="1" stopColor={mix(colour, '#142414', 0.88)} />
          </RadialGradient>
        </Defs>
        <Circle cx={ORB / 2} cy={ORB / 2} r={ORB / 2} fill={`url(#${id})`} />
      </Svg>
    </Animated.View>
  );
}

export interface WordOrbsProps { value: string | null; onPick: (word: string, index: number) => void }

export function WordOrbs({ value, onPick }: WordOrbsProps): React.JSX.Element {
  return (
    <View className="flex-row gap-1.5 mt-4" accessibilityRole="radiogroup" accessibilityLabel="How it feels right now">
      {WORDS.map(([word, colour], i) => {
        const selected = value === word;
        return (
          <RimPressable
            key={word}
            className="flex-1"
            depth={3}
            sink={2}
            radius={18}
            rim={selected ? C.ink : C.sep}
            faceStyle={{ backgroundColor: selected ? C.tint : C.surface, borderColor: selected ? C.ink : C.sep, borderWidth: 2 }}
            faceClassName="items-center gap-1.5 pt-2.5 pb-2"
            onPress={() => { buzz(); onPick(word, i); }}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected }}
            accessibilityLabel={word}
          >
            <Orb id={`orb-${i}`} colour={colour} selected={selected} />
            <Animated.Text
              className="font-body text-t-foot font-extrabold"
              style={{ color: selected ? C.accent : C.label2, transitionProperty: 'color', transitionDuration: '200ms', transitionTimingFunction: CSS_OPEN }}
            >
              {word}
            </Animated.Text>
          </RimPressable>
        );
      })}
    </View>
  );
}
