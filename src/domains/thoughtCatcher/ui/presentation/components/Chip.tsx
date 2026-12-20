// ponytail: happy-ui.css `.qr`. An answer is tactile (white, 2px rim, 3px rim beneath that it sinks into; picked = tint + ink).
// A suggestion that fills a field (`.qr[data-use]`) is flat and only rings when it is the thing in use.
import React from 'react';
import { Pressable, Text } from 'react-native';

export type ChipKind = 'suggestion' | 'answer';

const INK = '#5f7f58';
const TINT = '#f2f8ef';
const SEP = '#e5e5e5';

export interface ChipProps {
  kind: ChipKind;
  label: string;
  on?: boolean;
  onPress: () => void;
  role?: 'button' | 'radio';
  hint?: string;
  /** a cell of a grid row (`.opts .opt`): shares the row, centres its label */
  fill?: boolean;
  /** spoken name when the label is a letter or a number */
  a11y?: string;
}

export function Chip({ kind, label, on = false, onPress, role = 'button', hint, fill, a11y }: ChipProps): React.JSX.Element {
  const [down, setDown] = React.useState(false);
  const answer = kind === 'answer';
  const style = answer
    ? { backgroundColor: on ? TINT : '#fff', borderWidth: 2, borderColor: on ? INK : SEP, boxShadow: `0 ${down ? 1 : 3}px 0 ${on ? INK : SEP}`, transform: [{ translateY: down ? 2 : 0 }] }
    : { backgroundColor: on || down ? TINT : '#f7f7f7', borderWidth: 2, borderColor: 'transparent', boxShadow: on ? `inset 0 0 0 2px ${INK}` : undefined };
  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => setDown(true)}
      onPressOut={() => setDown(false)}
      accessibilityRole={role}
      accessibilityState={{ selected: on }}
      accessibilityHint={hint}
      accessibilityLabel={a11y}
      className={`min-h-11 max-w-full justify-center rounded-pill py-2 ${fill ? 'flex-1 items-center px-1' : 'px-4'}`}
      style={style}
    >
      <Text className={`text-t-sub leading-[19.5px] text-happy-label ${fill ? 'text-center' : ''} ${answer ? 'font-nunito-semibold' : 'font-nunito-medium'}`}>{label}</Text>
    </Pressable>
  );
}
