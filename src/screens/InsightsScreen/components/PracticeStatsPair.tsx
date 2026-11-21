// ponytail: matches .agents/exercises.html's `.stats` — two quiet numbers, no streaks.
import React from "react";
import { View } from "react-native";
import { Text } from "@/src/components/ui/Text";
import { Feather } from "@expo/vector-icons";

type Stat = { icon: React.ComponentProps<typeof Feather>["name"]; value: string; label: string };

export function PracticeStatsPair({ stats }: { stats: readonly [Stat, Stat] }): React.JSX.Element {
  return (
    <View className="flex-row gap-2">
      {stats.map((s) => {
        const parts = s.value.split(" of ");
        return (
          <View key={s.label} className="flex-1 p-4 rounded-2xl bg-happy-surface-2">
            <Feather name={s.icon} size={22} color="#44633f" />
            <View className="flex-row items-baseline mt-2">
              {/* ponytail: font matches .agents/exercises.html .st b — Nunito 28pt bold */}
              <Text style={{ fontFamily: "NunitoBold", fontSize: 28, lineHeight: 32, letterSpacing: -0.28, color: "#142414", fontWeight: "700" }}>
                {parts[0]}
              </Text>
              {parts.length > 1 && (
                <Text style={{ fontFamily: "NunitoSemiBold", fontSize: 20, lineHeight: 24, color: "#142414", fontWeight: "600" }}>
                  {` of ${parts[1]}`}
                </Text>
              )}
            </View>
            <Text style={{ fontFamily: "NunitoMedium", fontSize: 13, lineHeight: 18, color: "#4b4b4b", marginTop: 4 }}>
              {s.label}
            </Text>
          </View>
        );
      })}
    </View>
  );
}
