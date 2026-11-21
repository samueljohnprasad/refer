// ponytail: the one finding, drawn — matches .agents/exercises.html's `.win`: before and after as two
// bars you can compare at a glance. Pure presentation; the shift comes from useInsightsOverview.
import React from "react";
import { View } from "react-native";
import { Text } from "@/src/components/ui/Text";
import { moveTone, MoveTone } from "@/src/domains/exercises/domain/timelineEntry";
import type { ReframeWin } from "@/src/hooks/insights/useInsightsOverview";

const AFTER_COLOR: Record<MoveTone, string> = {
  [MoveTone.Helped]: "#5f7f58",
  [MoveTone.Flat]: "#8a918a",
  [MoveTone.Against]: "#c9852f",
};

const round1 = (n: number) => Math.round(n * 10) / 10;

function headline(before: number, after: number): string {
  const diff = round1(before - after);
  if (diff >= 0.5) return `Your feelings eased by ${diff} points on average.`;
  if (diff <= -0.5) return `Your ratings rose by ${Math.abs(diff)} points on average.`;
  return "Your ratings stayed about the same.";
}

function Bar({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <View className="flex-row items-center gap-2">
      <Text style={{ fontFamily: "NunitoBold", fontSize: 13, color: "#4b4b4b", width: 52 }}>
        {label}
      </Text>
      <View className="flex-1 h-3.5 rounded-[7px] bg-white overflow-hidden">
        <View style={{ width: `${Math.min(10, Math.max(0, value)) * 10}%`, backgroundColor: color }} className="h-full rounded-[7px]" />
      </View>
      {/* ponytail: font matches .agents/exercises.html .ba b — Nunito 20pt bold */}
      <Text style={{ fontFamily: "NunitoBold", fontSize: 20, color: "#142414", width: 28, textAlign: "right", fontWeight: "700" }}>
        {round1(value)}
      </Text>
    </View>
  );
}

export function PracticeWinCard({ win }: { win: ReframeWin }): React.JSX.Element {
  const tone = moveTone("distress", win.before, win.after);
  return (
    <View className="p-4 rounded-[20px] bg-happy-tint">
      <Text style={{ fontFamily: "NunitoBold", fontSize: 13, color: "#44633f", fontWeight: "700" }}>
        Thought Reframing · {win.sessions} {win.sessions === 1 ? "session" : "sessions"}
      </Text>
      {/* ponytail: font matches .agents/exercises.html .win .big — Nunito 24pt bold -0.01em */}
      <Text
        style={{
          fontFamily: "NunitoBold",
          fontSize: 24,
          lineHeight: 28,
          letterSpacing: -0.24,
          color: "#142414",
          fontWeight: "700",
          marginTop: 8,
        }}
      >
        {headline(win.before, win.after)}
      </Text>
      <View className="gap-2 mt-4">
        <Bar label="Before" value={win.before} color="#a9bfa0" />
        <Bar label="After" value={win.after} color={AFTER_COLOR[tone]} />
      </View>
      <Text style={{ fontFamily: "NunitoMedium", fontSize: 12, lineHeight: 16, color: "#767676", marginTop: 12 }}>
        From your own ratings, out of 10. {win.sessions < 5 ? "Three sessions is an early read, not a clinical assessment." : "Not a clinical assessment."}
      </Text>
    </View>
  );
}
