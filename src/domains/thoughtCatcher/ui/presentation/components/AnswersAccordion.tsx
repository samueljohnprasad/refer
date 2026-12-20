// ponytail: "See your answers" (`.ans`) — the record, folded away until asked for.
import React from 'react';
import { View, Text, Pressable } from 'react-native';

export interface AnswersAccordionProps {
  open: boolean;
  onToggle: () => void;
  /** a string answer is drawn as text; a node (a list with markers) is drawn as given */
  rows: ReadonlyArray<readonly [string, React.ReactNode]>;
  /** the reframing prototype sets the record a weight heavier than the catcher's (800 / 800 / 600 against 700 / 700 / 500) */
  heavy?: boolean;
}

export function AnswersAccordion({ open, onToggle, rows, heavy }: AnswersAccordionProps): React.JSX.Element {
  return (
    <View className="mt-6 rounded-2xl bg-happy-surface-2">
      <Pressable
        onPress={onToggle}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        className="min-h-[52px] flex-row items-center justify-between px-4"
      >
        <Text className={`text-t-body text-happy-label ${heavy ? 'font-nunito-extrabold' : 'font-nunito-bold'}`}>See your answers</Text>
        <View style={{ width: 9, height: 9, borderRightWidth: 2, borderBottomWidth: 2, borderColor: '#142414', transform: [{ rotate: open ? '-135deg' : '45deg' }] }} />
      </Pressable>
      {open && (
        <View className="px-4 pb-2">
          {rows.filter(([, v]) => v).map(([dt, dd]) => (
            <View key={dt} className="border-t border-happy-sep pt-3 pb-3">
              <Text className={`text-t-foot leading-[18.85px] text-happy-label-2 ${heavy ? 'font-nunito-extrabold' : 'font-nunito-bold'}`}>{dt}</Text>
              {typeof dd === 'string'
                ? <Text className={`mt-1 text-t-sub leading-5.25 text-happy-label ${heavy ? 'font-nunito-semibold' : 'font-nunito-medium'}`}>{dd}</Text>
                : <View className="mt-1">{dd}</View>}
            </View>
          ))}
        </View>
      )}
    </View>
  );
}
