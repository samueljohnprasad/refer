// ponytail: the keepsake (`.keep`): the thought as weather, then the words — "caught" shows one sky,
// "fairer" shows Before → Now and the fairer thought above the one it replaces.
import React from 'react';
import { View, Text } from 'react-native';
import Animated, { Keyframe } from 'react-native-reanimated';
import { EXERCISE_EASE } from './ExerciseChrome';
import { WORD } from '../../../domain/scoring';
import { LineIcon } from './LineIcon';
import { Sky } from './Sky';

// `@keyframes pop`: from scale .6 / opacity 0, 0.5s on the page's ease.
export const POP = new Keyframe({
  0: { opacity: 0, transform: [{ scale: 0.6 }] },
  100: { opacity: 1, transform: [{ scale: 1 }], easing: EXERCISE_EASE },
}).duration(500);

function Figure({ label, value }: { label: string; value: number }): React.JSX.Element {
  return (
    <View className="flex-1" accessible accessibilityLabel={`${label}: ${WORD(value)}`}>
      <Sky f={value / 10} />
      <View className="flex-row justify-center items-baseline gap-2 px-1 pt-1" accessibilityElementsHidden>
        <Text className="text-t-foot font-nunito-semibold text-happy-label-2">{label}</Text>
        <Text className="text-t-body font-nunito-semibold text-happy-label">{WORD(value)}</Text>
      </View>
    </View>
  );
}

export type KeepCardProps =
  | { kind: 'caught'; situation: string; thought: string; intensity: number }
  | { kind: 'fairer'; situation: string; thought: string; fairer: string; intensity: number; post: number };

export function KeepCard(props: KeepCardProps): React.JSX.Element {
  return (
    <Animated.View entering={POP} className="rounded-3xl bg-hue-catch px-3 pt-3 pb-6" accessibilityLabel={props.kind === 'caught' ? 'The thought you caught' : 'Your fairer thought'}>
      {props.kind === 'caught' ? (
        <View className="items-center">
          <View className="w-[200px] max-w-full"><Figure label="Believability" value={props.intensity} /></View>
        </View>
      ) : (
        <View className="flex-row items-center gap-1">
          <Figure label="Before" value={props.intensity} />
          <LineIcon name="arrow" size={20} color="#4b4b4b" />
          <Figure label="Now" value={props.post} />
        </View>
      )}
      <Text className="mt-6 mx-2 text-t-sub font-nunito-medium text-happy-label-2">
        {props.situation ? `When ${props.situation}, ` : ''}
        {props.kind === 'caught' ? (props.situation ? 'my mind said' : 'My mind said') : 'I could think'}
      </Text>
      <Text className="mt-1 mx-2 font-display text-t-title leading-[32px] text-happy-label" style={{ letterSpacing: -0.28 }}>
        “{props.kind === 'caught' ? props.thought : props.fairer}”
      </Text>
      {props.kind === 'fairer' && (
        <Text className="mt-3 mx-2 text-t-sub font-nunito-medium text-happy-label-2">Instead of “{props.thought}”</Text>
      )}
    </Animated.View>
  );
}
