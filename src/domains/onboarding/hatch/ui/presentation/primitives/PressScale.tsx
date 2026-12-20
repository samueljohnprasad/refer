// ponytail: prototype `.pill:active` / `.link:active`: scale .97 (and optional dim) over 160 ms --open.
// The visible element is the inner Animated.View; the Pressable only carries the hit area.
import React, { useState } from 'react';
import { Pressable, type HostInstance, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import Animated from 'react-native-reanimated';
import { useHatchFlow } from '../../containers/HatchFlowContext';
import { CSS_OPEN } from '../theme/motion';

export interface PressScaleProps extends Omit<PressableProps, 'style' | 'children'> {
  children: React.ReactNode;
  /** classes of the visible element */
  className?: string;
  style?: StyleProp<ViewStyle>;
  /** layout of the hit area (alignSelf, margins) */
  outerStyle?: StyleProp<ViewStyle>;
  scale?: number;
  /** opacity while pressed */
  dim?: number;
  /** the focusable node, for moving screen-reader focus onto it */
  pressableRef?: React.Ref<HostInstance>;
}

export function PressScale({
  children, className, style, outerStyle, scale = 0.97, dim, pressableRef, onPressIn, onPressOut, ...rest
}: PressScaleProps): React.JSX.Element {
  const { reducedMotion } = useHatchFlow(); // reduced motion keeps opacity/colour transitions only, no travel
  const [down, setDown] = useState(false);
  return (
    <Pressable
      {...rest}
      ref={pressableRef}
      style={outerStyle}
      onPressIn={(e) => { setDown(true); onPressIn?.(e); }}
      onPressOut={(e) => { setDown(false); onPressOut?.(e); }}
    >
      <Animated.View
        className={className}
        style={[
          style,
          {
            transform: [{ scale: down ? scale : 1 }],
            opacity: rest.disabled ? 0.5 : down && dim !== undefined ? dim : 1,
            transitionProperty: reducedMotion ? 'opacity' : ['transform', 'opacity'],
            transitionDuration: '160ms',
            transitionTimingFunction: CSS_OPEN,
          },
        ]}
      >
        {children}
      </Animated.View>
    </Pressable>
  );
}
