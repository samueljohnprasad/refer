// ponytail: every exercise step opens the way the prototypes do (.agents/thought-reframing.html `head()`):
// Happi, and the one question in her speech bubble with a plain line under it. One shared piece so the
// shared step layout and reframing's own steps don't each carry a copy.
import React, { useEffect } from "react";
import { View } from "react-native";
import { Text } from "@/src/components/ui/Text";
import { HappiStage } from "@/src/components/ui/happy-scene/HappiStage";
import { useHappiGuideMotion } from "@/src/components/ui/happy-scene/useHappiGuideMotion";
import type { ActingPose } from "@/src/components/ui/happy-scene/happiPoses";
import { APP_FONT_FAMILIES } from "@/src/theme/typography";
import { useExercisePose } from "./exercisePose";

interface StepHappiTitleProps {
  title: string;
  subtitle?: string;
  pose?: ActingPose;
}

export const StepHappiTitle: React.FC<StepHappiTitleProps> = React.memo(
  ({ title, subtitle, pose: poseOverride }) => {
    const exercisePose = useExercisePose();
    const pose = poseOverride ?? exercisePose;
    const motion = useHappiGuideMotion();
    const { setPose } = motion;
    useEffect(() => setPose(pose), [setPose, pose]);

    return (
      <View className="mb-5 flex-row items-end gap-2">
        {/* HappiStage draws `scene` in a square box, so end-align it: her feet land on the bubble's bottom edge, as `.ask .happi` */}
        <View style={{ width: 84, aspectRatio: 220 / 246, marginBottom: -4, justifyContent: "flex-end" }}>
          <HappiStage motion={motion} size="scene" width={84} />
        </View>
        <View className="flex-1 self-center rounded-2xl bg-happy-tint px-4 py-3">
          <View
            className="absolute"
            style={{ left: -8, bottom: 18, borderWidth: 8, borderColor: "transparent", borderRightColor: "#f2f8ef", borderLeftWidth: 0 }}
          />
          {/* `.say h1`: Fredoka 600, 24 / 1.15, -.01em. Set inline: the wrapper's variant classes would win over a size or family class */}
          <Text
            variant="h1"
            accessibilityRole="header"
            style={{ fontFamily: APP_FONT_FAMILIES.displaySemiBold, fontSize: 24, lineHeight: 27.6, letterSpacing: -0.24 }}
          >
            {title}
          </Text>
          {subtitle ? (
            // `.say p`: 15 / 600, 1.4, label-2
            <Text className="mt-1" style={{ fontFamily: APP_FONT_FAMILIES.semiBold, fontSize: 15, lineHeight: 21, color: "#4b4b4b" }}>
              {subtitle}
            </Text>
          ) : null}
        </View>
      </View>
    );
  },
);

StepHappiTitle.displayName = "StepHappiTitle";
