import React, { useEffect, useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { router } from "expo-router";
import Svg, { Circle, G, Path, Rect } from "react-native-svg";
import { useTranslation } from "react-i18next";
import { Text } from "@/src/components/ui/Text";
import { HelpRowWithSheet } from "@/src/domains/home/ui/containers/HelpRowWithSheet";
import { HappiStage } from "@/src/domains/onboarding/ui/presentation/components/HappiStage";
import { useHappiGuideMotion } from "@/src/domains/onboarding/ui/containers/useHappiGuideMotion";
import { ActingPose } from "@/src/domains/onboarding/ui/containers/happiPoses";

const GOAL = 3;
const POT_X = [50, 140, 230];
const LEAF = "M0 0C-10-2-14-10-12-14-4-14 2-8 0 0Z";
const PETALS = [0, 1, 2, 3, 4, 5].map((k) => ({
  dx: 9 * Math.cos((k * Math.PI) / 3),
  dy: 9 * Math.sin((k * Math.PI) / 3),
}));

function Pot({ x, waiting }: { x: number; waiting?: boolean }) {
  if (waiting) {
    return (
      <G>
        <Rect
          x={x - 19}
          y={66}
          width={38}
          height={8}
          rx={3}
          fill="none"
          stroke="#a9bfa0"
          strokeWidth={2}
          strokeDasharray={[3, 4]}
        />
        <Path
          d={`M${x - 15} 74h30l-4 22h-22z`}
          fill="none"
          stroke="#a9bfa0"
          strokeWidth={2}
          strokeDasharray={[3, 4]}
        />
      </G>
    );
  }
  return (
    <G>
      <Rect x={x - 19} y={66} width={38} height={8} rx={3} fill="#e89a73" />
      <Path d={`M${x - 15} 74h30l-4 22h-22z`} fill="#d9825b" />
    </G>
  );
}

function Grown({ x }: { x: number }) {
  return (
    <G>
      <Path
        d={`M${x} 68C${x - 6} 54 ${x + 6} 44 ${x} 30`}
        stroke="#5f7f58"
        strokeWidth={5}
        strokeLinecap="round"
        fill="none"
      />
      <G transform={`translate(${x - 1}, 56)`}>
        <Path d={LEAF} fill="#7fa876" />
      </G>
      <G transform={`translate(${x + 1}, 48) scale(-1, 1)`}>
        <Path d={LEAF} fill="#7fa876" />
      </G>
      {PETALS.map((p, i) => (
        <Circle key={i} cx={x + p.dx} cy={30 + p.dy} r={6.5} fill="#f5b942" />
      ))}
      <Circle cx={x} cy={30} r={5} fill="#fff7d6" />
    </G>
  );
}

function Sprout({ x }: { x: number }) {
  return (
    <G>
      <Path d={`M${x} 68V58`} stroke="#5f7f58" strokeWidth={5} strokeLinecap="round" fill="none" />
      <G transform={`translate(${x}, 59) scale(0.6, 0.6)`}>
        <Path d={LEAF} fill="#7fa876" />
      </G>
      <G transform={`translate(${x}, 59) scale(-0.6, 0.6)`}>
        <Path d={LEAF} fill="#7fa876" />
      </G>
    </G>
  );
}

// ponytail: direct declarative SVG matching .agents/exercises.html lines 580-595
function Garden({ done }: { done: number }) {
  const [layoutWidth, setLayoutWidth] = useState(0);
  return (
    <View
      onLayout={(e) => setLayoutWidth(e.nativeEvent.layout.width)}
      style={{ width: "100%", height: 112, marginTop: 8 }}
    >
      <Svg
        width={layoutWidth > 0 ? layoutWidth : "100%"}
        height={112}
        viewBox="0 0 280 104"
        preserveAspectRatio="xMidYMid meet"
        accessibilityLabel={`${done} of ${GOAL} exercises done`}
      >
        <Path d="M12 97H268" stroke="#e4eee0" strokeWidth={6} strokeLinecap="round" />
        {POT_X.map((x, i) => (
          <G key={x}>
            {i <= done ? (i < done ? <Grown x={x} /> : <Sprout x={x} />) : null}
            <Pot x={x} waiting={i > done} />
          </G>
        ))}
      </Svg>
    </View>
  );
}

type PracticeEmptyStateProps = {
  completedCount: number;
  /** pots the last visit showed; undefined on a first visit */
  seenCount?: number;
  onChooseExercise: () => void;
};

export function PracticeEmptyState({ completedCount, onChooseExercise }: PracticeEmptyStateProps) {
  const { t } = useTranslation("common");
  const done = Math.min(completedCount, GOAL - 1);
  const left = GOAL - done;
  const more = ["", "One more", "Two more", "Three"][left];
  const chooseLabel = t("timelineAnalytics.practice.chooseNext", {
    defaultValue: `Choose your ${done ? "next" : "first"} exercise`,
  });
  const motion = useHappiGuideMotion();
  const { setPose } = motion;
  useEffect(() => {
    setPose(ActingPose.Act);
  }, [setPose]);

  return (
    <ScrollView
      className="flex-1 bg-white"
      contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 16, paddingTop: 16, paddingBottom: 40 }}
      showsVerticalScrollIndicator={false}
    >
      <View className="items-center">
        <HappiStage motion={motion} size="scene" width={112} />
        {/* ponytail: font matches .agents/exercises.html .empty.lock h1 — Nunito 24pt bold -0.02em */}
        <Text
          style={{
            fontFamily: "NunitoBold",
            fontSize: 24,
            lineHeight: 28,
            letterSpacing: -0.24,
            color: "#142414",
            fontWeight: "700",
            textAlign: "center",
            marginTop: 12,
            maxWidth: 320,
          }}
        >
          {t("timelineAnalytics.practice.bloomHeadline", {
            defaultValue: `${more} ${left === 1 ? "exercise" : "exercises"} and your patterns bloom`,
          })}
        </Text>
      </View>

      <View className="mt-4 rounded-[24px] bg-happy-tint px-4 pb-4 pt-3">
        <View className="flex-row items-baseline">
          {/* ponytail: font matches .agents/exercises.html .ghost .n b — Nunito 34pt extra bold -0.02em */}
          <Text
            style={{
              fontFamily: "NunitoExtraBold",
              fontSize: 34,
              lineHeight: 36,
              letterSpacing: -0.68,
              color: "#142414",
              fontWeight: "800",
              marginRight: 6,
            }}
          >
            {done}
          </Text>
          <Text
            style={{
              fontFamily: "NunitoBold",
              fontSize: 15,
              lineHeight: 20,
              color: "#4B4B4B",
              fontWeight: "700",
            }}
          >
            of {GOAL} done
          </Text>
        </View>
        <Garden done={done} />
      </View>

      <Pressable
        onPress={onChooseExercise}
        accessibilityRole="button"
        accessibilityLabel={chooseLabel}
        className="w-full min-h-[56px] bg-happy-ink rounded-pill items-center justify-center border-b-4 border-sage-700 active:translate-y-[2px] active:border-b-2 mt-4"
      >
        <Text style={{ fontFamily: "NunitoBold", fontSize: 17, color: "#ffffff", fontWeight: "700" }}>
          {chooseLabel}
        </Text>
      </Pressable>
      <Pressable
        onPress={() => router.push("/tabs/screens/sprout-stats" as never)}
        accessibilityRole="button"
        accessibilityLabel="View Sprout Stats Demo"
        className="mt-4 py-2 items-center justify-center self-center"
      >
        <Text style={{ fontFamily: "NunitoBold", fontSize: 13, color: "#44633f", fontWeight: "700" }}>
          🌱 View Sprout Stats Demo →
        </Text>
      </Pressable>
      <HelpRowWithSheet className="mt-auto pt-6" />
    </ScrollView>
  );
}
