// ponytail: prototype `.tile` (H6 focus, H11 times): white, 2px sep border, 3px rim beneath; picked = sage tint + ink border/rim.
// `role="radio"` for single-choice groups (H11), "button" when a tap advances (H6). Buzzes on tap unless `haptic` is false
// (H6 locks after the first pick and the prototype returns before buzzing on later taps).
// Tiles fill their parent: lay them out with HatchGrid.
import React from 'react';
import { View } from 'react-native';
import Animated from 'react-native-reanimated';
import { HAPPY_COLORS as C } from '@/lib/tokens';
import { buzz } from '../theme/haptics';
import { CSS_OPEN } from '../theme/motion';
import { RimPressable } from './RimPressable';

export interface HatchTileProps {
  label: string;
  /** icon art (a 28 pt SvgIcon), shown in a 44 pt rounded wash */
  icon?: React.ReactNode;
  /** `--g`: the icon wash, default surface-2 */
  tint?: string;
  selected?: boolean;
  onPress?: () => void;
  role?: 'button' | 'radio';
  layout?: 'row' | 'column';
  haptic?: boolean;
}

export function HatchTile({
  label, icon, tint, selected = false, onPress, role = 'button', layout = 'row', haptic = true,
}: HatchTileProps): React.JSX.Element {
  const column = layout === 'column';
  return (
    <RimPressable
      className="w-full"
      depth={3}
      sink={2}
      radius={20}
      rim={selected ? C.ink : C.sep}
      faceStyle={{ backgroundColor: selected ? C.tint : C.surface, borderColor: selected ? C.ink : C.sep, borderWidth: 2 }}
      faceClassName={`min-h-[64px] items-center ${column ? 'justify-center gap-1.5 px-1 py-3' : 'flex-row gap-3 py-2 pl-2 pr-3'}`}
      onPress={() => { if (haptic) buzz(); onPress?.(); }}
      accessibilityRole={role === 'radio' ? 'radio' : 'button'}
      accessibilityState={role === 'radio' ? { checked: selected } : { selected }}
      accessibilityLabel={label}
    >
      {icon ? (
        <View className="w-11 h-11 rounded-[14px] items-center justify-center" style={{ backgroundColor: tint ?? C.surface2 }}>
          {icon}
        </View>
      ) : null}
      <Animated.Text
        className={`font-body text-t-sub font-extrabold ${column ? 'text-center' : 'shrink'}`}
        style={{ color: selected ? C.accent : C.label, lineHeight: 18, transitionProperty: 'color', transitionDuration: '200ms', transitionTimingFunction: CSS_OPEN }}
      >
        {label}
      </Animated.Text>
    </RimPressable>
  );
}

/** `.grid2` / `.times`: equal columns with an 8 gap. Cells carry 4 padding and the row -4 margin, so the rim under a tile has room. */
export function HatchGrid({ columns, children, className }: {
  columns: 2 | 3; children: React.ReactNode; className?: string;
}): React.JSX.Element {
  return (
    <View className={className}>
      <View className="flex-row flex-wrap -m-1">
        {React.Children.toArray(children).map((child, i) => (
          <View key={i} className="p-1" style={{ width: `${100 / columns}%` }}>{child}</View>
        ))}
      </View>
    </View>
  );
}
