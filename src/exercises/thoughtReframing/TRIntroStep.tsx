// ponytail: .agents/thought-reframing.html intro — scene, Happi's one question, then the four stages so the
// ten minutes have a shape before you start (a dashed line runs down through the four glyphs). Happi's pose
// (reframe, with the frame) comes from the flow; the page's 16 gutter and scrolling belong to whoever hosts the step.
import React from "react";
import { Text, View } from "react-native";
import Svg, { Line } from "react-native-svg";
import { StepHappiTitle } from "@/src/components/exercise/steps/StepHappiTitle";
import { TRIntroScene, TRPathGlyph } from "./TRPatternArt";

const PATH = [
  { glyph: "notice", title: "Notice", body: "What happened, and what you told yourself" },
  { glyph: "weigh", title: "Weigh", body: "The facts for it, and against it" },
  { glyph: "reframe", title: "Reframe", body: "A fairer way to put it" },
  { glyph: "check", title: "Check", body: "How true it feels afterwards" },
] as const;

export function TRIntroStep(): React.JSX.Element {
  return (
    <View>
      <Text className="mb-3 text-t-foot font-nunito-bold leading-[18.85px] text-happy-label-2">Thought Reframing · 10 to 15 min · private to you</Text>
      <TRIntroScene />
      <View className="mb-1 mt-4">
        <StepHappiTitle title="A thought got stuck?" subtitle="Let’s write it down, weigh it against the facts, and find a fairer way to say it." />
      </View>
      <View accessibilityLabel="How it goes">
        {/* `.path::before`: left 23, top and bottom 24, a 2px dashed line the white glyph tiles sit over */}
        <View pointerEvents="none" className="absolute" style={{ left: 23, top: 24, bottom: 24, width: 2 }}>
          <Svg width={2} height="100%">
            <Line x1={1} y1={0} x2={1} y2="100%" stroke="#e5e5e5" strokeWidth={2} strokeDasharray="5 4" />
          </Svg>
        </View>
        {PATH.map((p) => (
          <View key={p.title} className="flex-row items-center gap-3 py-2">
            <View className="h-12 w-12 bg-white"><TRPathGlyph name={p.glyph} /></View>
            <View className="flex-1">
              <Text className="text-t-body font-nunito-extrabold leading-[24.65px] text-happy-label">{p.title}</Text>
              <Text className="text-t-sub font-nunito-semibold leading-[19.5px] text-happy-label-2">{p.body}</Text>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}
