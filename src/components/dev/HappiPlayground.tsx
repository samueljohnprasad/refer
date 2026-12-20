// ponytail: perf-gate harness for AD-C21 — drives the real svg HappiRig (continuous yaw, 6 gear slots)
// instead of the old Rive asset, so the 60 fps / 6-gear / full-spin check on iPhone 11 is measured against
// what actually ships (story 2, AC13). rive-react-native is no longer used anywhere in this file.
import React, { useCallback, useState } from "react";
import { View, Text, TouchableOpacity, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import * as Haptics from "expo-haptics";
import { cancelAnimation, withRepeat, withTiming } from "react-native-reanimated";
import { ChevronLeft, Footprints, RotateCw } from "lucide-react-native";
import { ActingPose } from "@/src/components/ui/happy-scene/happiPoses";
import { useHappiGuideMotion } from "@/src/components/ui/happy-scene/useHappiGuideMotion";
import { HappiStage } from "@/src/components/ui/happy-scene/HappiStage";
import { GEAR_ART, GEAR_SLOTS, type GearSlot } from "@/src/components/ui/happy-scene/gearArt";
import { SNAP_ANGLES, useWardrobeTurn } from "@/src/components/ui/happy-scene/useWardrobeTurn";
import { REGIONS, REGION_NAME, type Region, type TimeSlot } from "@/src/domains/companion";
import { STAGE_GROW } from "@/src/domains/companion/data/stageGrow";
import type { Stage } from "@/src/domains/companion/data/source";
import { Chips } from "./Chips";
import { HappiExpressControls } from "./HappiExpressControls";
import { SceneControls, StoryPreview, TrailPreview, type SceneKind } from "./HappiPlaygroundScenes";
import { useFrameReadout } from "./useFrameReadout";

const SLOT_LABEL: Record<GearSlot, string> = { hat: "Hat", glasses: "Face", neck: "Neck", outfit: "Outfit", back: "Back", shoes: "Shoes" };
const STAGES = Object.keys(STAGE_GROW) as Stage[];
const ANGLE_LABELS = SNAP_ANGLES.map((deg) => `${deg}°`);
const LIGHTS: readonly TimeSlot[] = ["morning", "day", "sunset", "night"];
const REGION_IDS: readonly Region[] = REGIONS.map((r) => r.id);
const REGION_LABEL = (id: Region): string => REGION_NAME[id];

export function HappiPlayground(): React.JSX.Element {
  const router = useRouter();
  const [stage, setStage] = useState<Stage>("grown");
  const [scene, setScene] = useState<SceneKind | null>(null);
  // a preview is the only Happi that animates, so its readout measures it alone
  const motion = useHappiGuideMotion({ pose: ActingPose.Content, grow: STAGE_GROW[stage], frozen: scene !== null });
  const turn = useWardrobeTurn(0);
  const frames = useFrameReadout();
  const [gear, setGear] = useState<Partial<Record<GearSlot, string>>>({});
  const [spinning, setSpinning] = useState(false);
  // Home, onboarding and the exercises draw her front-on (no yaw): the toggle checks that path against the turning one
  const [frontOn, setFrontOn] = useState(false);
  const [walking, setWalking] = useState(false);
  // the Trail and Return Story previews measure one Region at one light, not the device's own time of day (criterion 19)
  const [region, setRegion] = useState<Region>("bamboo");
  const [light, setLight] = useState<TimeSlot>("day");

  const handleBack = useCallback(() => {
    Haptics.selectionAsync().catch(() => {});
    if (router.canGoBack()) router.back();
  }, [router]);

  const pickGear = useCallback((slot: GearSlot, id: string) => {
    Haptics.selectionAsync().catch(() => {});
    setGear((g) => ({ ...g, [slot]: g[slot] === id ? undefined : id }));
  }, []);

  const wearAllSix = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    setGear(Object.fromEntries(GEAR_SLOTS.map((slot) => [slot, Object.keys(GEAR_ART[slot])[0]])));
  }, []);

  const clearGear = useCallback(() => setGear({}), []);

  const pickStage = useCallback((label: string) => setStage(label as Stage), []);
  const pickRegion = useCallback((label: string) => setRegion(REGION_IDS.find((id) => REGION_LABEL(id) === label) ?? "bamboo"), []);
  const pickLight = useCallback((label: string) => setLight(label as TimeSlot), []);
  // turning to an angle replaces a running spin's animation, so the spin is over
  const faceAngle = useCallback((label: string) => {
    setSpinning(false);
    turn.turnTo(parseInt(label, 10));
  }, [turn.turnTo]);

  const stopSpin = useCallback(() => {
    cancelAnimation(turn.yaw);
    setSpinning(false);
  }, [turn.yaw]);
  const stopWalk = useCallback(() => {
    motion.setPose(ActingPose.Content);
    setWalking(false);
  }, [motion.setPose]);

  // Walk is held, in place, at whatever angle she is turned to; a second tap (or any other pose) settles her to standing.
  // Spin and Walk never run together, so the frame readout always measures one thing.
  const toggleWalk = useCallback(() => {
    Haptics.selectionAsync().catch(() => {});
    if (walking) return stopWalk();
    if (spinning) stopSpin();
    setScene(null);
    frames.reset();
    motion.setPose(ActingPose.Walk);
    setWalking(true);
  }, [walking, spinning, stopWalk, stopSpin, motion.setPose, frames.reset]);

  // the Trail and Return Story previews: the same one-thing-at-a-time rule as Walk and Spin
  const toggleScene = useCallback((kind: SceneKind) => {
    Haptics.selectionAsync().catch(() => {});
    if (walking) stopWalk();
    if (spinning) stopSpin();
    frames.reset();
    setScene((current) => (current === kind ? null : kind));
  }, [walking, spinning, stopWalk, stopSpin, frames.reset]);

  // the perf gate's "full spin": a continuous 360° turn, left running while a profiler watches frame times
  const toggleSpin = useCallback(() => {
    if (spinning) return stopSpin();
    if (walking) stopWalk();
    setScene(null);
    setSpinning(true);
    frames.reset();
    turn.yaw.value = withRepeat(withTiming(turn.yaw.value + 360, { duration: 2400 }), -1, false);
  }, [spinning, walking, stopSpin, stopWalk, turn.yaw, frames.reset]);

  return (
    <SafeAreaView className="flex-1 bg-[#F9FAF8]">
      <View className="flex-row items-center justify-between px-5 py-3 border-b border-[#E5E7EB]">
        <TouchableOpacity onPress={handleBack} activeOpacity={0.7} className="w-10 h-10 rounded-full bg-white items-center justify-center border border-[#E5E7EB]">
          <ChevronLeft size={22} color="#1E1E24" />
        </TouchableOpacity>
        <View className="items-center">
          <Text className="text-base font-bold text-[#1E1E24]">Happi Lab</Text>
          <Text className="text-xs text-[#6B7280]">Real rig · continuous yaw · 6 gear slots</Text>
        </View>
        <View className="w-10" />
      </View>

      <ScrollView contentContainerClassName="pb-10" showsVerticalScrollIndicator={false}>
        <View className="items-center justify-center pt-6 pb-2">
          {scene === "trail" ? (
            <TrailPreview grow={STAGE_GROW[stage]} gear={gear} region={region} slot={light} />
          ) : (
            <View className="w-72 h-72 rounded-3xl bg-white items-center justify-center border border-[#E5E7EB] shadow-sm relative overflow-hidden">
              <View
                className="absolute inset-0 items-center justify-center"
                onTouchStart={turn.touch.onTouchStart}
                onTouchMove={turn.touch.onTouchMove}
                onTouchEnd={turn.touch.onTouchEnd}
                onTouchCancel={turn.touch.onTouchCancel}
              >
                <HappiStage motion={motion} size="scene" width={260} cloud={false} yaw={frontOn ? undefined : turn.yaw} gear={gear} halo="#FFFFFF" />
              </View>
            </View>
          )}
          {scene !== "trail" && <Text className="text-xs text-[#9CA3AF] mt-3">{turn.angleLabel} · drag to turn</Text>}
        </View>

        <View className="mx-5 my-3 px-4 py-3 rounded-2xl bg-[#EAF5E9] border border-[#C8E6C9] flex-row items-center justify-between">
          <View className="flex-row items-center gap-2">
            <View className={`w-2.5 h-2.5 rounded-full ${spinning || walking ? "bg-[#10B981]" : "bg-[#9CA3AF]"}`} />
            <Text className="text-xs font-semibold text-[#065F46]">{spinning ? "Full spin running" : walking ? "Walking" : "Idle"}</Text>
          </View>
          <Text className="text-xs text-[#047857]">{Object.keys(gear).length}/6 gear worn</Text>
        </View>

        <View className="mx-5 mb-1 px-4 py-3 rounded-2xl bg-white border border-[#E5E7EB] flex-row items-center justify-between">
          <View>
            <Text className="text-xs font-bold text-[#6B7280] uppercase tracking-wider">UI-thread frames</Text>
            <Text className="text-sm font-semibold text-[#1E1E24] mt-0.5">{frames.text}</Text>
          </View>
          <TouchableOpacity onPress={frames.reset} activeOpacity={0.7} className="px-3 min-h-[44px] justify-center rounded-full bg-[#F3F4F6]">
            <Text className="text-xs font-semibold text-[#374151]">Reset</Text>
          </TouchableOpacity>
        </View>

        <View className="mx-5 mt-4 p-4 rounded-2xl bg-white border border-[#E5E7EB] gap-3">
          <Text className="text-sm font-bold text-[#1E1E24]">Stage and angle</Text>
          <Chips labels={STAGES} active={stage} onSelect={pickStage} />
          <Chips labels={ANGLE_LABELS} onSelect={faceAngle} />
          <Chips labels={["turning", "front-on"]} active={frontOn ? "front-on" : "turning"} onSelect={(label) => setFrontOn(label === "front-on")} />
        </View>

        <HappiExpressControls motion={motion} />

        <View className="mx-5 mt-4 p-4 rounded-2xl bg-white border border-[#E5E7EB]">
          <View className="flex-row items-center justify-between mb-3">
            <Text className="text-sm font-bold text-[#1E1E24]">Perf-gate controls</Text>
            <View className="flex-row gap-2">
              <TouchableOpacity onPress={toggleWalk} activeOpacity={0.7} accessibilityRole="button" accessibilityState={{ selected: walking }} className="flex-row items-center gap-1.5 px-3 min-h-[44px] rounded-full bg-[#F3F4F6]">
                <Footprints size={14} color="#374151" />
                <Text className="text-xs font-semibold text-[#374151]">{walking ? "Stop walk" : "Walk"}</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={toggleSpin} activeOpacity={0.7} className="flex-row items-center gap-1.5 px-3 min-h-[44px] rounded-full bg-[#F3F4F6]">
                <RotateCw size={14} color="#374151" />
                <Text className="text-xs font-semibold text-[#374151]">{spinning ? "Stop spin" : "Full spin"}</Text>
              </TouchableOpacity>
            </View>
          </View>
          <SceneControls active={scene} onToggle={toggleScene} />
          {scene && (
            <View className="mb-3 gap-2">
              <Chips labels={REGION_IDS.map(REGION_LABEL)} active={REGION_LABEL(region)} onSelect={pickRegion} />
              <Chips labels={LIGHTS} active={light} onSelect={pickLight} />
            </View>
          )}
          <View className="flex-row gap-3">
            <TouchableOpacity onPress={wearAllSix} activeOpacity={0.8} className="flex-1 py-3 px-4 rounded-xl bg-[#10B981] items-center justify-center">
              <Text className="text-sm font-bold text-white">Wear all 6</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={clearGear} activeOpacity={0.8} className="flex-1 py-3 px-4 rounded-xl bg-[#F3F4F6] border border-[#E5E7EB] items-center justify-center">
              <Text className="text-sm font-bold text-[#1E1E24]">Bare</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View className="mx-5 mt-4 p-4 rounded-2xl bg-white border border-[#E5E7EB] gap-3">
          <Text className="text-sm font-bold text-[#1E1E24]">Gear, by Slot</Text>
          {GEAR_SLOTS.map((slot) => (
            <View key={slot} className="gap-1.5">
              <Text className="text-xs font-bold text-[#6B7280] uppercase tracking-wider">{SLOT_LABEL[slot]}</Text>
              <Chips labels={Object.keys(GEAR_ART[slot])} active={gear[slot]} onSelect={(id) => pickGear(slot, id)} />
            </View>
          ))}
        </View>

        <View className="mx-5 mt-4 p-4 rounded-2xl bg-white border border-[#E5E7EB]">
          <Text className="text-xs font-bold text-[#6B7280] uppercase tracking-wider mb-2">Rig Architecture</Text>
          <View className="gap-1.5">
            <View className="flex-row justify-between">
              <Text className="text-xs text-[#6B7280]">Renderer</Text>
              <Text className="text-xs font-semibold text-[#1E1E24]">HappiRig (svg + Reanimated, AD-C21)</Text>
            </View>
            <View className="flex-row justify-between">
              <Text className="text-xs text-[#6B7280]">Turn</Text>
              <Text className="text-xs font-semibold text-[#1E1E24]">Continuous yaw, drag + full-spin repeat</Text>
            </View>
            <View className="flex-row justify-between">
              <Text className="text-xs text-[#6B7280]">Gate</Text>
              <Text className="text-xs font-semibold text-[#1E1E24]">60 fps · 6 gear worn · full spin · iPhone 11</Text>
            </View>
          </View>
        </View>
      </ScrollView>
      {scene === "story" && (
        <StoryPreview grow={STAGE_GROW[stage]} gear={gear} region={region} slot={light} readout={frames.text} onClose={() => setScene(null)} />
      )}
    </SafeAreaView>
  );
}

export default React.memo(HappiPlayground);
