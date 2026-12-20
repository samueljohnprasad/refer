// A row of pick-one labels, shared by HappiPlayground's stage/angle picker and its Region/light picker
// (HappiPlaygroundScenes.tsx, story 7.10 criterion 19) — moved out of HappiPlayground.tsx so both can use it.
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";

export interface ChipsProps {
  labels: readonly string[];
  active?: string;
  onSelect: (label: string) => void;
}

export function Chips({ labels, active, onSelect }: ChipsProps): React.JSX.Element {
  return (
    <View className="flex-row flex-wrap gap-2">
      {labels.map((label) => (
        <TouchableOpacity
          key={label}
          onPress={() => onSelect(label)}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityState={{ selected: label === active }}
          className={`px-3.5 min-h-[44px] justify-center rounded-full border ${
            label === active ? "bg-[#10B981] border-[#10B981]" : "bg-[#F3F4F6] border-[#E5E7EB]"
          }`}
        >
          <Text className={`text-xs font-bold ${label === active ? "text-white" : "text-[#374151]"}`}>{label}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}
