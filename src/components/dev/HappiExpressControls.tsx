// The Happi Lab's v12 "Rive Expression & Personality" controls (happi-360.html's #expressPosesGrid and expression lab):
// the 12 expressive poses, the whole-eye and mouth looks, the face modifiers and the head pitch, all driven through the
// same HappiGuideMotion the real screens use (setPose / express / nudge).
import React, { useCallback, useState } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import * as Haptics from "expo-haptics";
import { ActingPose, type EyeStyle, type MouthStyle } from "@/src/components/ui/happy-scene/happiPoses";
import type { Expression, HappiGuideMotion } from "@/src/components/ui/happy-scene/useHappiGuideMotion";
import { Chips } from "./Chips";

const POSES: readonly ActingPose[] = [
  ActingPose.Analyzing, ActingPose.Cheerleader, ActingPose.GentleKind, ActingPose.StraightTalk, ActingPose.Mindful, ActingPose.Confused,
  ActingPose.SleepBall, ActingPose.JoyJump, ActingPose.SurfRide, ActingPose.HydrateFloat, ActingPose.Peekaboo, ActingPose.WinkBlep,
];
const EYES: readonly (EyeStyle | "pose")[] = ["pose", "star", "kawaii", "laugh", "sleep", "shockL"];
const MOUTHS: readonly (MouthStyle | "smile" | "pose")[] = ["pose", "smile", "grin", "laugh", "smirk", "hmph", "uhh", "pucker", "blep"];
const MODIFIERS = [["winkL", "Wink L"], ["skeptic", "Skeptical"], ["fierce", "Determined"], ["droop", "Droop ears"], ["fluff", "Fluff cheeks"]] as const;
type Modifier = (typeof MODIFIERS)[number][0];
const PITCH = [["Up", -1], ["Level", 0], ["Down", 1]] as const;

export function HappiExpressControls({ motion }: { motion: HappiGuideMotion }): React.JSX.Element {
  const [pose, setPose] = useState<ActingPose | null>(null);
  const [eye, setEye] = useState<string>("pose");
  const [mouth, setMouth] = useState<string>("pose");
  const [on, setOn] = useState<Partial<Record<Modifier, boolean>>>({});
  const [pitch, setPitch] = useState("Level");

  const tap = useCallback(() => { Haptics.selectionAsync().catch(() => {}); }, []);
  const pickPose = useCallback((label: string) => {
    tap();
    setPose(label as ActingPose);
    motion.setPose(label as ActingPose);
  }, [motion.setPose, tap]);
  const pickEye = useCallback((label: string) => {
    tap();
    setEye(label);
    motion.express({ eyeStyle: label === "pose" ? "" : (label as EyeStyle) });
  }, [motion.express, tap]);
  const pickMouth = useCallback((label: string) => {
    tap();
    setMouth(label);
    motion.express({ mouthStyle: label === "pose" ? "" : label === "smile" ? "w" : (label as MouthStyle) });
  }, [motion.express, tap]);
  const toggle = useCallback((key: Modifier) => {
    tap();
    const next = !on[key];
    setOn((current) => ({ ...current, [key]: next }));
    motion.express({ [key]: next } as Expression);
  }, [motion.express, on, tap]);
  const pickPitch = useCallback((label: string) => {
    tap();
    setPitch(label);
    motion.nudge("pitch", PITCH.find(([name]) => name === label)?.[1] ?? 0, 300);
  }, [motion.nudge, tap]);
  const reset = useCallback(() => {
    tap();
    setEye("pose"); setMouth("pose"); setOn({}); setPitch("Level");
    motion.express(null);
    motion.nudge("pitch", 0, 300);
  }, [motion.express, motion.nudge, tap]);

  return (
    <View className="mx-5 mt-4 p-4 rounded-2xl bg-white border border-[#E5E7EB] gap-3">
      <View className="flex-row items-center justify-between">
        <Text className="text-sm font-bold text-[#1E1E24]">Expressive poses (v12)</Text>
        <TouchableOpacity onPress={reset} activeOpacity={0.7} className="px-3 min-h-[44px] justify-center rounded-full bg-[#F3F4F6]">
          <Text className="text-xs font-semibold text-[#374151]">Reset face</Text>
        </TouchableOpacity>
      </View>
      <Chips labels={POSES} active={pose ?? undefined} onSelect={pickPose} />
      <Text className="text-xs font-bold text-[#6B7280] uppercase tracking-wider">Eye style</Text>
      <Chips labels={EYES} active={eye} onSelect={pickEye} />
      <Text className="text-xs font-bold text-[#6B7280] uppercase tracking-wider">Mouth</Text>
      <Chips labels={MOUTHS} active={mouth} onSelect={pickMouth} />
      <Text className="text-xs font-bold text-[#6B7280] uppercase tracking-wider">Face modifiers</Text>
      <View className="flex-row flex-wrap gap-2">
        {MODIFIERS.map(([key, label]) => (
          <TouchableOpacity
            key={key} onPress={() => toggle(key)} activeOpacity={0.8} accessibilityRole="button" accessibilityState={{ selected: !!on[key] }}
            className={`px-3.5 min-h-[44px] justify-center rounded-full border ${on[key] ? "bg-[#10B981] border-[#10B981]" : "bg-[#F3F4F6] border-[#E5E7EB]"}`}
          >
            <Text className={`text-xs font-bold ${on[key] ? "text-white" : "text-[#374151]"}`}>{label}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <Text className="text-xs font-bold text-[#6B7280] uppercase tracking-wider">Head pitch</Text>
      <Chips labels={PITCH.map(([name]) => name)} active={pitch} onSelect={pickPitch} />
    </View>
  );
}
