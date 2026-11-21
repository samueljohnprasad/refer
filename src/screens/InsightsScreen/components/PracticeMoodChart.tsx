// ponytail: Sprout garden mood chart on windowsill — no tabs, pure garden, scrubbable days
import React, { useCallback, useMemo, useState } from "react";
import { StyleSheet, View } from "react-native";
import {
  Canvas,
  createPicture,
  Picture,
  useFont,
} from "@shopify/react-native-skia";
import {
  useAnimatedReaction,
  useDerivedValue,
  useFrameCallback,
  useReducedMotion,
  useSharedValue,
} from "react-native-reanimated";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import * as Haptics from "expo-haptics";
import { scheduleOnRN } from "react-native-worklets";
import { Text } from "@/src/components/ui/Text";
import type { MoodWeek } from "../domain/moodWeek";
import {
  drawGarden,
  type DayDatum,
  type Geo,
  type Out,
} from "./practiceMoodGardenDraw";

export interface PracticeMoodChartProps {
  week: MoodWeek;
  title: string;
  caption?: string;
}

export function PracticeMoodChart({ week, title }: PracticeMoodChartProps): React.JSX.Element {
  const reduced = useReducedMotion();
  const [layoutWidth, setLayoutWidth] = useState(0);
  const font = useFont(require("@/src/blocks/charts/sprout-stats/assets/fonts/Nunito-ExtraBold.ttf"), 12);
  const numFont = useFont(require("@/src/blocks/charts/sprout-stats/assets/fonts/Nunito-ExtraBold.ttf"), 13);
  const { days, peak } = week;
  const maxV = useMemo(() => {
    const vals = days.map((d) => d.value ?? 0);
    const m = Math.max(5, ...vals);
    return m > 5 ? 10 : 5;
  }, [days]);

  const dayData: DayDatum[] = useMemo(() => {
    return days.slice(0, 7).map((d) => ({
      label: d.letter,
      val: d.value ?? 0,
      hasVal: d.value !== null,
      ahead: d.isAhead,
      practiced: d.practiced,
      today: d.isToday,
    }));
  }, [days]);

  const W = layoutWidth > 0 ? layoutWidth : 340;
  const g: Geo = useMemo(() => ({
    x0: 22,
    step: (W - 44) / 6,
    base: 158,
    hmax: 105,
  }), [W]);

  const st = useSharedValue({
    scrub: -1,
    lastDay: -1,
  });
  const clock = useSharedValue(0);
  const out = useSharedValue<Out>({ scrub: -1, t: 0 });
  const [activeDayIdx, setActiveDayIdx] = useState(-1);

  const tick = useCallback(() => {
    Haptics.selectionAsync();
  }, []);

  useFrameCallback((info) => {
    const now = (info.timeSinceFirstFrame ?? 0) / 1000;
    clock.set(now);
    const s = st.get();
    const d = s.scrub >= 0 ? Math.round(s.scrub) : -1;
    if (d !== s.lastDay) {
      s.lastDay = d;
      if (d >= 0) scheduleOnRN(tick);
    }
    out.set({ scrub: s.scrub, t: now });
  });

  useAnimatedReaction(
    () => (out.get().scrub >= 0 ? Math.round(out.get().scrub) : -1),
    (v, prev) => {
      if (v !== prev) scheduleOnRN(setActiveDayIdx, v);
    },
  );

  const pan = Gesture.Pan()
    .activeOffsetX([-8, 8])
    .onStart((e) => {
      const s = st.get();
      s.scrub = Math.max(0, Math.min(6, (e.x - (g.x0 - 16)) / g.step));
    })
    .onUpdate((e) => {
      const s = st.get();
      s.scrub = Math.max(0, Math.min(6, (e.x - (g.x0 - 16)) / g.step));
    })
    .onFinalize(() => {
      const s = st.get();
      s.scrub = -1;
    });

  // ponytail: Reanimated on native captures worklet closures; no dependency array needed
  const picture = useDerivedValue(() =>
    createPicture((cv) => drawGarden(cv, g, out.get(), dayData, maxV, font, numFont, reduced)),
  );

  const activeDay = activeDayIdx >= 0 && activeDayIdx < days.length ? days[activeDayIdx] : null;
  const subtitle = activeDay
    ? `${activeDay.short} · ${activeDay.value !== null ? `${activeDay.value} of ${maxV}` : activeDay.isAhead ? "upcoming" : "not logged"}${activeDay.practiced ? " · Practised 🌿" : ""}`
    : peak
    ? `Brightest so far: ${peak.short}, ${peak.value} of ${maxV}.`
    : "Nothing logged this week yet.";

  return (
    <View className="w-full">
      <View className="mb-2">
        {/* ponytail: font matches .agents/exercises.html h2.sec — Nunito 20pt bold -0.01em */}
        <Text style={{ fontFamily: "NunitoBold", fontSize: 20, lineHeight: 24, letterSpacing: -0.2, color: "#142414", fontWeight: "700" }}>
          {title}
        </Text>
        {/* ponytail: font matches .agents/exercises.html .sub — Nunito 15pt semi-bold */}
        <Text style={{ fontFamily: "NunitoSemiBold", fontSize: 15, lineHeight: 20, color: "#4B4B4B", marginTop: 2, fontWeight: "600" }}>
          {subtitle}
        </Text>
      </View>

      <View
        onLayout={(e) => setLayoutWidth(e.nativeEvent.layout.width)}
        style={{ width: "100%", height: 192 }}
      >
        <Canvas style={StyleSheet.absoluteFill} pointerEvents="none">
          <Picture picture={picture} />
        </Canvas>
        <GestureDetector gesture={pan}>
          <View style={StyleSheet.absoluteFill} />
        </GestureDetector>
      </View>
    </View>
  );
}
