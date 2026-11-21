// ponytail: top tab header with exact Sprout Stats physical spring frame loop
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, StyleSheet, View, type ViewStyle } from "react-native";
import Animated, {
  useAnimatedStyle,
  useFrameCallback,
  useReducedMotion,
  useSharedValue,
  type AnimatedStyle,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { scheduleOnUI } from "react-native-worklets";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { Text } from "@/src/components/ui/Text";
import { TouchableGlass } from "@/src/components/touchable-glass";
import { HelpSheetModal } from "@/src/domains/home/ui/containers/HelpRowWithSheet";

export type ExercisesTab = "discover" | "log" | "practice";

interface ExercisesTabHeaderProps {
  activeTab: ExercisesTab;
  completedCount: number;
  tabPillStyle: AnimatedStyle<ViewStyle>;
  onTabChange: (tab: ExercisesTab) => void;
}

export function ExercisesTabHeader({
  activeTab,
  completedCount,
  tabPillStyle,
  onTabChange,
}: ExercisesTabHeaderProps) {
  const { t } = useTranslation("exercises");
  const [helpOpen, setHelpOpen] = useState(false);
  const [trackWidth, setTrackWidth] = useState(0);
  const reduced = useReducedMotion();

  const options = useMemo(
    () => [
      { value: "discover" as const, label: t("tab.lessons") },
      { value: "log" as const, label: t("tab.myLog") },
      { value: "practice" as const, label: t("tab.practice") },
    ],
    [t],
  );

  const selectedIndex = options.findIndex((o) => o.value === activeTab);
  const activeIdx = selectedIndex >= 0 ? selectedIndex : 0;

  const padding = 2;
  const availWidth = Math.max(0, trackWidth - padding * 2);
  const tabWidth = availWidth > 0 ? availWidth / options.length : 0;

  // Exact Sprout Stats physical spring state (stiffness 110, damping ratio 0.85)
  const st = useSharedValue({
    m: activeIdx,
    v: 0,
    target: activeIdx,
  });
  const mVal = useSharedValue(activeIdx);
  const isInitial = useRef(true);

  const setTarget = useCallback(
    (target: number) => {
      "worklet";
      const s = st.get();
      s.target = target;
    },
    [st],
  );

  useEffect(() => {
    if (tabWidth <= 0) return;
    if (isInitial.current) {
      scheduleOnUI((target: number) => {
        "worklet";
        const s = st.get();
        s.m = target;
        s.target = target;
        s.v = 0;
        mVal.set(target);
      }, activeIdx);
      isInitial.current = false;
    } else {
      scheduleOnUI(setTarget, activeIdx);
    }
  }, [activeIdx, tabWidth, setTarget, mVal]);

  // Exact physical spring solver loop from SproutStats.tsx
  useFrameCallback((info) => {
    const dt = Math.min(0.05, (info.timeSincePreviousFrame ?? 16) / 1000);
    const s = st.get();
    if (Math.abs(s.target - s.m) > 0.0005 || Math.abs(s.v) > 0.001) {
      const k = reduced ? 600 : 110;
      const c = 2 * 0.85 * Math.sqrt(k);
      s.v += (k * (s.target - s.m) - c * s.v) * dt;
      s.m += s.v * dt;
      mVal.set(s.m);
    } else if (s.m !== s.target) {
      s.m = s.target;
      s.v = 0;
      mVal.set(s.target);
    }
  });

  const thumbStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: mVal.get() * tabWidth }],
    width: tabWidth,
    opacity: tabWidth > 0 ? 1 : 0,
  }));

  const handleTabPress = (tab: ExercisesTab, idx: number) => {
    if (tab !== activeTab) {
      Haptics.selectionAsync();
      scheduleOnUI(setTarget, idx);
      onTabChange(tab);
    }
  };

  return (
    <View className="bg-white border-b border-happy-sep">
      <SafeAreaView edges={["top"]}>
        <View className="px-4 pb-3 pt-2">
          <View className="mb-2">
            <View className="flex-row items-center justify-between min-h-[44px]">
              <Text className="happy-font-heading text-[28px] leading-[32px] tracking-tight text-happy-label">
                {t("title")}
              </Text>
              <View className="flex-row items-center gap-1">
                {completedCount > 0 ? (
                  <View
                    accessibilityLabel={t("tab.completedCount", { count: completedCount })}
                    className="h-8 items-center justify-center rounded-full px-3 mr-1 bg-[#e5ede1]"
                  >
                    <Text className="happy-font-body-bold text-[13px] text-[#29452a]">
                      {t("tab.doneCount", { count: completedCount })}
                    </Text>
                  </View>
                ) : null}
                <TouchableGlass
                  onPress={() => router.push("/tabs/screens/coping-cards" as never)}
                  accessibilityRole="button"
                  accessibilityLabel={t("tab.copingCards")}
                  hitSlop={8}
                  className="w-11 h-11 rounded-full items-center justify-center"
                >
                  <SymbolView name="bookmark" size={20} tintColor="#44633f" weight="medium" />
                </TouchableGlass>
                <TouchableGlass
                  onPress={() => setHelpOpen(true)}
                  accessibilityRole="button"
                  accessibilityLabel={t("tab.support")}
                  hitSlop={8}
                  className="w-11 h-11 rounded-full items-center justify-center"
                >
                  <SymbolView name="lifepreserver" size={20} tintColor="#44633f" weight="medium" />
                </TouchableGlass>
              </View>
            </View>
          </View>
          <Animated.View style={tabPillStyle} className="w-full">
            <View
              role="tablist"
              accessibilityLabel={t("tab.view")}
              onLayout={(e) => setTrackWidth(e.nativeEvent.layout.width)}
              style={styles.tabTrack}
              className="bg-happy-surface-2"
            >
              <Animated.View style={[styles.tabThumb, thumbStyle]} pointerEvents="none" />
              {options.map((option, idx) => {
                const isSelected = activeTab === option.value;
                return (
                  <Pressable
                    key={option.value}
                    role="tab"
                    accessibilityState={{ selected: isSelected }}
                    accessibilityLabel={option.label}
                    onPress={() => handleTabPress(option.value, idx)}
                    style={styles.tabBtn}
                  >
                    <Text
                      style={[
                        styles.tabText,
                        isSelected ? styles.tabTextActive : styles.tabTextInactive,
                      ]}
                    >
                      {option.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </Animated.View>
        </View>
      </SafeAreaView>
      <HelpSheetModal visible={helpOpen} onClose={() => setHelpOpen(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  tabTrack: {
    flexDirection: "row",
    position: "relative",
    padding: 2,
    borderRadius: 12,
    marginTop: 8,
    minHeight: 40,
    alignItems: "center",
  },
  tabThumb: {
    position: "absolute",
    top: 2,
    left: 2,
    bottom: 2,
    borderRadius: 10,
    backgroundColor: "#FFFFFF",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 1,
  },
  tabBtn: {
    flex: 1,
    minHeight: 36,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1,
    borderRadius: 10,
  },
  tabText: {
    fontSize: 15,
    fontFamily: "NunitoBold",
  },
  tabTextActive: {
    color: "#142414",
    fontWeight: "700",
  },
  tabTextInactive: {
    color: "#5A5A5A",
    fontWeight: "600",
  },
});
