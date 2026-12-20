// ponytail: the start screen (.agents/behavioral-activation.html `intro`): what this takes, the picture,
// Happi's question, and the sentence the exercise will build — every part still a gap.
import React, { useEffect } from "react";
import { Text, View } from "react-native";
import { ExerciseArt } from "@/src/domains/exercises/ui/presentation/components/ExerciseArt";
import { BaAsk } from "./baAsk";
import { resetBaCrisis } from "./baHelp";
import { BaOpenLine } from "./baParts";

export function BaIntroStep(): React.JSX.Element {
  useEffect(resetBaCrisis, []); // a new run: Happi may come back
  return (
    <View>
      {/* `.meta`: 13 / 600, label-2, 12 below */}
      <Text className="mb-3 text-t-foot font-nunito-semibold leading-[18.85px] text-happy-label-2">Behavioral Activation · 8 to 10 min · private to you</Text>
      {/* `.scene`: 24 radius, the coral wash, the picture at full width */}
      <View className="overflow-hidden rounded-3xl bg-hue-act" style={{ aspectRatio: 160 / 120 }}>
        <ExerciseArt type="behavioral_activation" />
      </View>
      {/* `.ask` already has 24 under it: the sentence's own 12 margin collapses into it */}
      <BaAsk question="Low on energy today?" />
      <BaOpenLine />
    </View>
  );
}
