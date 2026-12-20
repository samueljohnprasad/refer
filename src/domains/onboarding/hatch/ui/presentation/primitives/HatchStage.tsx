// ponytail: prototype `.stage`: a rounded scene behind Happi tinted by the egg: gradient, bamboo vista, soft glow, lawn, contact shadow.
// Flat on the page: no card drop shadow.
// Children are laid out like the prototype's flex box (bottom-centre); a HatchHappi inside inherits `hostWidth` and sits 14 above the floor.
// While a field is focused the glow and the floor shadow drop out (Happi hides itself).
import React, { createContext, useContext, useMemo } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated from 'react-native-reanimated';
import { SvgXml } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useHatchFlow } from '../../containers/HatchFlowContext';
import { FLOOR_XML, GLOW_XML, turfXml, vistaTallXml, vistaXml } from '../art/stageArt';
import { eggTints } from '../theme/eggTheme';
import { CSS_OPEN } from '../theme/motion';

/** present only inside a HatchStage: lets HatchHappi default its width and sit on the turf */
const StageHostContext = createContext<{ width: number } | null>(null);
export const useStageHost = (): { width: number } | null => useContext(StageHostContext);

export interface HatchStageProps {
  /** `--h` (default 236) */
  height?: number;
  /** `--hw`: width of the Happi host (default 170) */
  hostWidth?: number;
  /** edge to edge from the top of the screen (a HatchScaffold `hero`/`backdrop`): square corners, no rim, the tall grove.
   *  With a height, that height starts below the status bar; without one it fills its parent (flex 1) */
  bleed?: boolean;
  style?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
}

const FILL = StyleSheet.absoluteFill;

export function HatchStage({ height, hostWidth = 170, bleed = false, style, children }: HatchStageProps): React.JSX.Element {
  const { state: { egg }, typing, reducedMotion } = useHatchFlow();
  const { top } = useSafeAreaInsets();
  const box: ViewStyle = !bleed ? { height: height ?? 236, borderRadius: 32 } : height ? { height: height + top } : { flex: 1 };
  const t = useMemo(() => eggTints(egg.c), [egg.c]);
  const vista = useMemo(() => (bleed ? vistaTallXml : vistaXml)(egg.c), [egg.c, bleed]);
  const turf = useMemo(() => turfXml(egg.c), [egg.c]);
  return (
    <View style={[box, style]}>
      <View className={`flex-1 overflow-hidden items-center justify-end ${bleed ? '' : 'rounded-4xl'}`}>
        <LinearGradient colors={[t.stageTop, '#ffffff']} locations={[0, 0.78]} style={FILL} />
        <View style={FILL} pointerEvents="none">
          <SvgXml xml={vista} width="100%" height="100%" preserveAspectRatio="xMidYMax slice" />
        </View>
        <Animated.View
          pointerEvents="none"
          style={{
            position: 'absolute', left: '50%', top: '48%', width: 320, height: 320, marginLeft: -160, marginTop: -160,
            opacity: typing ? 0 : 1, transform: [{ scale: typing ? 0.96 : 1 }],
            transitionProperty: reducedMotion ? 'opacity' : ['opacity', 'transform'], transitionDuration: '200ms', transitionTimingFunction: CSS_OPEN,
          }}
        >
          <SvgXml xml={GLOW_XML} width={320} height={320} />
        </Animated.View>
        <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 64 }}>
          <SvgXml xml={turf} width="100%" height="100%" preserveAspectRatio="xMidYMax slice" />
        </View>
        {children ? (
          <View pointerEvents="none" style={{ position: 'absolute', left: '32%', width: '36%', bottom: 13, height: 14, opacity: typing ? 0 : 1 }}>
            <SvgXml xml={FLOOR_XML} width="100%" height="100%" preserveAspectRatio="none" />
          </View>
        ) : null}
        <StageHostContext.Provider value={{ width: hostWidth }}>{children}</StageHostContext.Provider>
      </View>
      {!bleed && <View pointerEvents="none" style={[FILL, { borderRadius: 32, borderWidth: 1, borderColor: 'rgba(255,255,255,0.7)' }]} />}
    </View>
  );
}
