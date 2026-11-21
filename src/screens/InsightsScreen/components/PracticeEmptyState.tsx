import React, { useEffect } from "react";
import { ScrollView, View } from "react-native";
import Svg, { Circle, G, Path, Rect } from "react-native-svg";
import { useTranslation } from "react-i18next";
import { Text } from "@/src/components/ui/Text";
import { Button } from "@/src/components/ui/Button";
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
  const dash = waiting ? { fill: "none", stroke: "#a9bfa0", strokeWidth: 2, strokeDasharray: "3 4" } : null;
  return (
    <>
      <Rect x={x - 19} y={66} width={38} height={8} rx={3} {...(dash ?? { fill: "#e89a73" })} />
      <Path d={`M${x - 15} 74h30l-4 22h-22z`} {...(dash ?? { fill: "#d9825b" })} />
    </>
  );
}

function Grown({ x }: { x: number }) {
  return (
    <G>
      <Path d={`M${x} 68C${x - 6} 54 ${x + 6} 44 ${x} 30`} stroke="#142414" strokeWidth={5} strokeLinecap="round" fill="none" />
      <Path transform={`translate(${x - 1} 56)`} d={LEAF} fill="#7fa876" />
      <Path transform={`translate(${x + 1} 48) scale(-1 1)`} d={LEAF} fill="#7fa876" />
      {PETALS.map((p, i) => <Circle key={i} cx={x + p.dx} cy={30 + p.dy} r={6.5} fill="#f5b942" />)}
      <Circle cx={x} cy={30} r={5} fill="#fff7d6" />
    </G>
  );
}

function Sprout({ x }: { x: number }) {
  return (
    <G>
      <Path d={`M${x} 68V58`} stroke="#142414" strokeWidth={5} strokeLinecap="round" fill="none" />
      <Path transform={`translate(${x} 59) scale(.6)`} d={LEAF} fill="#7fa876" />
      <Path transform={`translate(${x} 59) scale(-.6 .6)`} d={LEAF} fill="#7fa876" />
    </G>
  );
}

// ponytail: direct declarative SVG matching .agents/exercises.html lines 580-595
function Garden({ done }: { done: number }) {
  return (
    <View style={{ width: "100%", aspectRatio: 280 / 104, marginTop: 8 }}>
      <Svg width="100%" height="100%" viewBox="0 0 280 104" accessibilityLabel={`${done} of ${GOAL} exercises done`}>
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
        <Text className="happy-font-heading text-[28px] leading-[32px] tracking-tight text-happy-label text-center mt-3 max-w-[320px]">
          {t("timelineAnalytics.practice.bloomHeadline", {
            defaultValue: `${more} ${left === 1 ? "exercise" : "exercises"} and your patterns bloom`,
          })}
        </Text>
      </View>

      <View className="mt-4 rounded-[24px] bg-happy-tint px-4 pb-4 pt-3">
        <View className="flex-row items-baseline gap-1.5">
          <Text className="happy-font-heading text-[34px] leading-none tracking-tight text-happy-label">{done}</Text>
          <Text color="soft" className="text-[15px] happy-font-body-bold">of {GOAL} done</Text>
        </View>
        <Garden done={done} />
      </View>

      <Button
        size="lg"
        fullWidth
        label={chooseLabel}
        onPress={onChooseExercise}
        accessibilityLabel={chooseLabel}
        className="mt-4"
      />
      <HelpRowWithSheet className="mt-auto pt-6" />
    </ScrollView>
  );
}
