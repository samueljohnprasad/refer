// ponytail: the finish screen (.agents/behavioral-activation.html `summary`): the verdict, the mood before
// and now as weather, what comes next, and the week's plan — then the answers, folded away. The page's
// footer owns "Save and finish" / "Edit answers".
import React, { useState } from "react";
import { Text, View, useWindowDimensions } from "react-native";
import type { BehavioralActivationResponse as R, StepProps } from "@/src/types/exerciseFlow";
import { HappiStage } from "@/src/components/ui/happy-scene/HappiStage";
import { useHappiGuideMotion } from "@/src/components/ui/happy-scene/useHappiGuideMotion";
import { ActingPose } from "@/src/components/ui/happy-scene/happiPoses";
import { AnswersAccordion } from "@/src/domains/thoughtCatcher/ui/presentation/components/AnswersAccordion";
import { LineIcon } from "@/src/domains/thoughtCatcher/ui/presentation/components/LineIcon";
import { APP_FONT_FAMILIES } from "@/src/theme/typography";
import { DAYS, FEEL_WORD, MOOD_WORD, activityLabel, isPlanned, sizeOf, whenText } from "./activities";
import { RATES, feelComparison, heat, mondayFirstToday, moodVerdict, nextUp } from "./baDomain";
import { BaHelpLink, useBaCrisis } from "./baHelp";
import { BaIcon } from "./baIcons";
import { BaSky } from "./baSky";

// `.wx figure`: the sky at the figure's full width, then "Before  Okay" centred under it (13 / 600 and 17 / 600)
function Figure({ label, value, width }: { label: string; value: number; width: number }) {
  return (
    <View className="flex-1" accessible accessibilityLabel={`${label}: ${MOOD_WORD(value)}`}>
      <BaSky heat={heat(value)} width={width} />
      <View className="flex-row items-baseline justify-center gap-2 px-1 pt-1">
        <Text className="text-t-foot font-nunito-semibold leading-[18.85px] text-happy-label-2">{label}</Text>
        <Text className="text-t-body font-nunito-semibold leading-[24.65px] text-happy-label">{MOOD_WORD(value)}</Text>
      </View>
    </View>
  );
}

function Week({ response }: { response: R }) {
  const planned = response.activities.filter((k) => isPlanned(response, k));
  const spoken = `Your week: ${planned.map((k) => `${whenText(response, k)}, ${activityLabel(k).toLowerCase()}${k === response.tryNow ? ", done now" : ""}`).join(". ")}`;
  return (
    <View className="mt-4 flex-row gap-1" accessible accessibilityLabel={spoken}>
      {DAYS.map(([letter], d) => {
        const here = planned.filter((k) => response.plans[k]!.day === d);
        return (
          <View key={d} className={`min-h-21 flex-1 items-center gap-2 rounded-pill pb-3 pt-2 ${here.length ? "bg-happy-tint" : ""}`}>
            <Text className="text-t-foot font-nunito-semibold leading-[18.85px] text-happy-label-2">{letter}</Text>
            {here.length ? here.map((k) => {
              const done = k === response.tryNow;
              return (
                <View key={k} className={`size-7 items-center justify-center rounded-full ${done ? "bg-happy-ink" : "bg-happy-surface"}`}>
                  <BaIcon name={k} size={16} color={done ? "#ffffff" : "#44633f"} />
                </View>
              );
            }) : <View className="size-2 rounded-full bg-happy-label-3" />}
          </View>
        );
      })}
    </View>
  );
}

export function BASummaryStep({ response }: StepProps<R>): React.JSX.Element {
  const solo = useBaCrisis();
  const motion = useHappiGuideMotion();
  const [open, setOpen] = useState(false);
  const { width: screen } = useWindowDimensions();
  const verdict = moodVerdict(response.mood, response.moodAfter);
  const lift = response.moodAfter - response.mood;
  const veryLow = response.moodAfter <= 1;
  const wantsHelp = veryLow || (lift < 0 && response.moodAfter <= 2);
  const planned = response.activities.filter((k) => isPlanned(response, k));
  const up = nextUp(response, mondayFirstToday());
  const { setPose } = motion;
  React.useEffect(() => setPose(lift >= 0 && !veryLow ? ActingPose.Proud : ActingPose.Act), [setPose, lift, veryLow]);
  // `.keep` is 12 inside the 16 gutters; `.wx` splits what is left between two figures, a 20 arrow and two 4 gaps
  const figure = (screen - 32 - 24 - 20 - 8) / 2;
  const rows: [string, string][] = [
    ["Mood", `${MOOD_WORD(response.mood)}, then ${MOOD_WORD(response.moodAfter).toLowerCase()}.`],
    ["You did", `${activityLabel(response.tryNow)}, ${sizeOf(response, response.tryNow)} min`],
    ...RATES.map((r): [string, string] => [r.label, `You guessed ${FEEL_WORD(response[r.exp]).toLowerCase()}. It was ${FEEL_WORD(response[r.got]).toLowerCase()}.`]),
    ["Your plan", planned.map((k) => `${activityLabel(k)}, ${whenText(response, k)}`).join("\n")],
  ];

  return (
    <View>
      {/* `.verdict`: Happi 72 beside an h1 (Nunito 24 / 700, 1.2) and the plain line under it */}
      <View className="mb-4 flex-row items-center gap-3">
        {!solo && (
          <View style={{ width: 72, aspectRatio: 220 / 246, justifyContent: "flex-end" }}>
            <HappiStage motion={motion} size="scene" width={72} />
          </View>
        )}
        <View className="flex-1">
          <Text accessibilityRole="header" className="text-t-h font-nunito-bold leading-[28.8px] text-happy-label" style={{ letterSpacing: -0.24 }}>{verdict.title}</Text>
          <Text className="mt-1 text-t-sub font-nunito-medium leading-[21.75px] text-happy-label-2">{verdict.sub}</Text>
          {wantsHelp && <BaHelpLink text="If it feels like too much, you can get help now." />}
        </View>
      </View>
      {/* `.keep`: 24 radius on the coral wash, 12 / 12 / 24 inside */}
      <View className="rounded-3xl bg-hue-act px-3 pb-6 pt-3" accessibilityLabel="Your next step">
        <View className="flex-row items-center gap-1">
          <Figure label="Before" value={response.mood} width={figure} />
          <LineIcon name="arrow" size={20} color="#4b4b4b" />
          <Figure label="Now" value={response.moodAfter} width={figure} />
        </View>
        <Text className="mx-2 mt-6 text-t-sub font-nunito-medium leading-[21.75px] text-happy-label-2">{up ? "Next up" : "Next"}</Text>
        {/* `.rf`: Fredoka 600, 28 / 1.15, -.01em */}
        <Text
          className="mx-2 mt-1 text-t-title leading-[32.2px] text-happy-label"
          style={{ fontFamily: APP_FONT_FAMILIES.displaySemiBold, letterSpacing: -0.28 }}
        >
          {up ? `${activityLabel(up)}, ${whenText(response, up)}` : "Plan your next small activity."}
        </Text>
        <Text className="mx-2 mt-3 text-t-sub font-nunito-medium leading-[21.75px] text-happy-label-2">{feelComparison(response)}</Text>
        <Week response={response} />
      </View>
      <AnswersAccordion open={open} onToggle={() => setOpen((v) => !v)} rows={rows} />
      <Text className="mt-6 text-center text-t-foot font-nunito-semibold leading-[18.85px] text-happy-label-2">Saving keeps this in your exercise history.</Text>
    </View>
  );
}
