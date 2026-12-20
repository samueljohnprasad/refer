// ponytail: Happi asks one question (.agents/behavioral-activation.html's `head`): mascot + speech bubble,
// the instruction under it as plain text (outside the bubble, unlike Thought Reframing). Happi steps aside once help was opened.
import React, { useEffect } from "react";
import { Text, View } from "react-native";
import { HappiStage } from "@/src/components/ui/happy-scene/HappiStage";
import { useHappiGuideMotion } from "@/src/components/ui/happy-scene/useHappiGuideMotion";
import type { ActingPose } from "@/src/components/ui/happy-scene/happiPoses";
import { useExercisePose } from "@/src/components/exercise/steps/exercisePose";
import { APP_FONT_FAMILIES } from "@/src/theme/typography";
import { useBaCrisis } from "./baHelp";

interface BaAskProps {
  question: string;
  sub?: string;
  pose?: ActingPose;
  /** the `.me` bubble above already carries the 16 of air: in the prototype's block flow it and `.ask`'s own 16 collapse into one */
  flush?: boolean;
}

export function BaAsk({ question, sub, pose, flush }: BaAskProps): React.JSX.Element {
  const solo = useBaCrisis();
  const motion = useHappiGuideMotion();
  const { setPose } = motion;
  const fromFlow = useExercisePose();
  const wanted = pose ?? fromFlow;
  useEffect(() => setPose(wanted), [setPose, wanted]);
  return (
    <View>
      {/* `.ask`: 16 above, 24 below; `.ask + .sub` pulls the line 12 back up under it */}
      <View className={`${flush ? "" : "mt-4"} mb-6 flex-row items-end gap-2`}>
        {!solo && (
          // HappiStage draws `scene` in a square box, so end-align it: her feet land on the bubble's bottom edge, as `.ask .happi`
          <View style={{ width: 84, aspectRatio: 220 / 246, marginBottom: -4, justifyContent: "flex-end" }}>
            <HappiStage motion={motion} size="scene" width={84} />
          </View>
        )}
        <View className="flex-1 self-center rounded-2xl bg-happy-tint px-4 py-3">
          {!solo && (
            <View className="absolute" style={{ left: -8, bottom: 18, borderWidth: 8, borderColor: "transparent", borderRightColor: "#f2f8ef", borderLeftWidth: 0 }} />
          )}
          {/* `.say h1`: Fredoka 600, 24 / 1.15, -.01em */}
          <Text
            accessibilityRole="header"
            className="text-happy-label"
            style={{ fontFamily: APP_FONT_FAMILIES.displaySemiBold, fontSize: 24, lineHeight: 27.6, letterSpacing: -0.24 }}
          >
            {question}
          </Text>
        </View>
      </View>
      {/* `.sub`: 15 / 500, 1.45, label-2 */}
      {sub ? <Text className="-mt-3 mb-4 text-t-sub font-nunito-medium leading-[21.75px] text-happy-label-2">{sub}</Text> : null}
    </View>
  );
}
