// ponytail: the tactile "face sinks into its rim" control shared by buttons, tiles and word orbs (Duolingo / BitePal).
// CSS `box-shadow: 0 Npx 0 rim` + `:active translateY(S)` becomes a rim layer under a face that moves down S on press;
// colour changes ease 200 ms, the sink 120 ms (--open), matching the prototype's transitions.
import React, { useState } from 'react';
import { Pressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import Animated from 'react-native-reanimated';
import { useHatchFlow } from '../../containers/HatchFlowContext';
import { CSS_OPEN } from '../theme/motion';

export interface RimPressableProps extends Omit<PressableProps, 'style' | 'children'> {
  children: React.ReactNode;
  /** rim thickness below the face (4 buttons, 3 tiles) */
  depth: number;
  /** how far the face sinks when pressed (3 buttons, 2 tiles) */
  sink: number;
  radius: number;
  rim: string;
  /** face fill / border / padding: runtime values, colour changes are animated */
  faceStyle?: ViewStyle;
  faceClassName?: string;
  /** no sink on press (disabled controls) */
  frozen?: boolean;
  className?: string;
  style?: StyleProp<ViewStyle>;
}

export function RimPressable({
  children, depth, sink, radius, rim, faceStyle, faceClassName, frozen, className, style, onPressIn, onPressOut, ...rest
}: RimPressableProps): React.JSX.Element {
  const { reducedMotion } = useHatchFlow(); // reduced motion keeps colour transitions only, the face does not travel
  const [down, setDown] = useState(false);
  return (
    <Pressable
      {...rest}
      className={className}
      style={style}
      onPressIn={(e) => { setDown(true); onPressIn?.(e); }}
      onPressOut={(e) => { setDown(false); onPressOut?.(e); }}
    >
      <Animated.View
        pointerEvents="none"
        style={{
          position: 'absolute', left: 0, right: 0, top: depth, bottom: -depth, borderRadius: radius, backgroundColor: rim,
          transitionProperty: 'backgroundColor', transitionDuration: '200ms', transitionTimingFunction: CSS_OPEN,
        }}
      />
      <Animated.View
        className={faceClassName}
        style={[
          { borderRadius: radius },
          faceStyle,
          {
            transform: [{ translateY: down && !frozen ? sink : 0 }],
            transitionProperty: reducedMotion ? ['backgroundColor', 'borderColor'] : ['transform', 'backgroundColor', 'borderColor'],
            transitionDuration: reducedMotion ? ['200ms', '200ms'] : ['120ms', '200ms', '200ms'],
            transitionTimingFunction: CSS_OPEN,
          },
        ]}
      >
        {children}
      </Animated.View>
    </Pressable>
  );
}
