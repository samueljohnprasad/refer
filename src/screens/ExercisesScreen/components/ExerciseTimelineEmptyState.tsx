// ponytail: reusable Duolingo-grade empty state for exercise & thought timelines
import React from "react";
import { View } from "react-native";
import { Text } from "@/src/components/ui/Text";
import { useRouter } from "expo-router";
import { Button } from "@/src/components/ui/Button";
import { Mascot } from "@/src/components/ui/Mascot";
import { ExerciseArt } from "@/src/domains/exercises/ui/presentation/components/ExerciseArt";
import type { ExerciseType } from "@/src/types/exerciseFlow";

interface ExerciseTimelineEmptyStateProps {
  readonly title?: string;
  readonly description?: string;
  readonly buttonLabel?: string;
  /** draw this exercise's art in place of the mascot (My Log) */
  readonly artType?: ExerciseType;
  /** replaces the default "go to Exercises" press */
  readonly onAction?: () => void;
}

export const ExerciseTimelineEmptyState: React.FC<ExerciseTimelineEmptyStateProps> =
  React.memo(
    ({
      title = "A space for your thoughts",
      description = "Your completed reflections and exercises will live here.",
      buttonLabel = "Explore Exercises",
      artType,
      onAction,
    }) => {
      const router = useRouter();

      return (
        <View className="items-center justify-center px-4 py-8">
          {artType ? (
            <View className="mb-4 h-[120px] w-[160px] overflow-hidden rounded-[20px] items-center justify-center bg-hue-catch">
              <ExerciseArt type={artType} />
            </View>
          ) : (
            <View className="mb-4 h-28 w-28 items-center justify-center rounded-[20px] bg-hue-catch">
              <Mascot state="panda-bubble" size={96} />
            </View>
          )}
          {/* ponytail: font matches .agents/exercises.html .empty h1 — Nunito 20pt bold -0.01em */}
          <Text
            style={{
              fontFamily: "NunitoBold",
              fontSize: 20,
              lineHeight: 24,
              letterSpacing: -0.2,
              color: "#142414",
              fontWeight: "700",
              textAlign: "center",
            }}
          >
            {title}
          </Text>
          <Text
            style={{
              fontFamily: "NunitoMedium",
              fontSize: 15,
              lineHeight: 21,
              marginTop: 8,
              marginBottom: 24,
              textAlign: "center",
              color: "#4b4b4b",
            }}
          >
            {description}
          </Text>
          <Button
            label={buttonLabel}
            fullWidth={false}
            onPress={onAction ?? (() => router.push("/tabs/(tabs)/exercises" as never))}
            className="self-center px-6"
          />
        </View>
      );
    },
  );

ExerciseTimelineEmptyState.displayName = "ExerciseTimelineEmptyState";
