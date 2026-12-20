// ponytail: prototype `.today` card (H10): "{user}'s today" (no user: "Today"), three rows, the cub perched on the card's top edge.
// Row 1 "Check in" is already done: a sage chip whose tick draws itself (.4 s, 450 ms after the card lands). Source: todayCard() + .trow CSS.
import React, { useEffect } from 'react';
import { Text, View } from 'react-native';
import Animated, { Easing, useAnimatedProps, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { HAPPY_COLORS as C } from '@/lib/tokens';
import { ActingPose } from '@/src/components/ui/happy-scene/happiPoses';
import { todayRows, type FocusDef, type TodayRow } from '../../../domain/hatch';
import { ART, BOLT } from '../art/icons';
import { HatchHappi } from '../primitives/HatchHappi';
import { SvgIcon } from '../primitives/SvgIcon';
import { LIFT } from '../theme/eggTheme';
import { useHatchFlow } from '../../containers/HatchFlowContext';

const AnimatedPath = Animated.createAnimatedComponent(Path);
const CHECK_LEN = 20; // `.trow.done .ic path{stroke-dasharray:20}`

/** the done tick: the stroke is hidden, then draws in 400 ms ease-out after a 450 ms delay (prototype `draw`) */
function DrawnCheck(): React.JSX.Element {
  const { reducedMotion } = useHatchFlow();
  const offset = useSharedValue(reducedMotion ? 0 : CHECK_LEN);
  useEffect(() => {
    if (reducedMotion) { offset.value = 0; return; }
    offset.value = withDelay(450, withTiming(0, { duration: 400, easing: Easing.bezier(0, 0, 0.58, 1) }));
  }, [reducedMotion, offset]);
  const props = useAnimatedProps(() => ({ strokeDashoffset: offset.value }));
  return (
    <Svg width={26} height={26} viewBox="0 0 24 24">
      <AnimatedPath
        d="M6 12.5l4 4 8-9"
        fill="none"
        stroke="#ffffff"
        strokeWidth={3.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={[CHECK_LEN, CHECK_LEN]}
        animatedProps={props}
      />
    </Svg>
  );
}

function Row({ row }: { row: TodayRow }): React.JSX.Element {
  return (
    <View
      accessible
      className="min-h-[60px] flex-row items-center gap-3 py-2 pl-2 pr-3 rounded-[18px]"
      style={{ backgroundColor: row.done ? C.tint : C.surface2 }}
    >
      <View className="w-[42px] h-[42px] rounded-[13px] items-center justify-center" style={{ backgroundColor: row.done ? C.ink : row.g ?? '#ffffff' }}>
        {row.done ? <DrawnCheck /> : row.ic ? <SvgIcon xml={ART[row.ic]} size={26} /> : null}
      </View>
      <Text className="font-body flex-1 text-t-body font-extrabold" style={{ color: row.done ? C.accent : C.label }}>{row.t}</Text>
      <View className="flex-row items-center gap-[3px] py-1 pl-1.5 pr-2.5 rounded-pill" style={{ backgroundColor: '#fff4d8' }}>
        <SvgIcon xml={BOLT} size={14} />
        <Text className="font-body text-t-foot font-extrabold" style={{ color: '#8a5a00' }}>+{row.e}</Text>
      </View>
    </View>
  );
}

export function TodayCard({ user, focus }: { user: string; focus: FocusDef }): React.JSX.Element {
  return (
    <View className="p-4 rounded-[28px]" style={[{ backgroundColor: C.surface }, LIFT]}>
      {/* the cub sits on the card edge: 92 wide, its feet ~6 px into the card */}
      <View style={{ position: 'absolute', right: 14, top: -112, width: 92 }}>
        <HatchHappi pose={ActingPose.Content} width={92} />
      </View>
      <Text accessibilityRole="header" className="font-display font-semibold text-t-h text-happy-label pr-[110px]" style={{ lineHeight: 28 }}>
        {user ? `${user}'s today` : 'Today'}
      </Text>
      <View className="mt-3 gap-2">
        {todayRows(focus).map((row) => <Row key={row.t} row={row} />)}
      </View>
    </View>
  );
}
