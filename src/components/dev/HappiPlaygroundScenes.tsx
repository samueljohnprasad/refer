// The Trail and Return Story previews for the 58 fps gate (story 9, criterion 14). Each draws the TrailScene Home draws,
// with the Playground's Items and stage, so the frame readout measures what ships.
import React, { useEffect } from "react";
import { Modal, Text, TouchableOpacity, useWindowDimensions, View } from "react-native";
import { Easing, useSharedValue, withTiming } from "react-native-reanimated";
import { BookOpen, Route } from "lucide-react-native";
import type { GearSlot } from "@/src/components/ui/happy-scene/gearArt";
import { heroHeight, TrailScene, useTrailWalk, WALK_MS, type Region, type TimeSlot } from "@/src/domains/companion";
import { useReducedMotion } from "@/src/hooks/useReducedMotion";

export type SceneKind = "trail" | "story";

interface ScenePreviewProps {
  grow: number;
  gear: Partial<Record<GearSlot, string>>;
  /** the Playground's own Region/light choice (story 7.10 criterion 19), not the device's time of day */
  region: Region;
  slot: TimeSlot;
}

const SCENES = [
  { kind: "trail", label: "Trail", Icon: Route },
  { kind: "story", label: "Return Story", Icon: BookOpen },
] as const;

interface SceneControlsProps {
  active: SceneKind | null;
  onToggle: (kind: SceneKind) => void;
}

export function SceneControls({ active, onToggle }: SceneControlsProps): React.JSX.Element {
  return (
    <View className="flex-row gap-2 mb-3">
      {SCENES.map(({ kind, label, Icon }) => (
        <TouchableOpacity
          key={kind}
          onPress={() => onToggle(kind)}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityState={{ selected: active === kind }}
          className="flex-row items-center gap-1.5 px-3 min-h-[44px] rounded-full bg-[#F3F4F6]"
        >
          <Icon size={14} color="#374151" />
          <Text className="text-xs font-semibold text-[#374151]">{active === kind ? `Stop ${label.toLowerCase()}` : label}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

/** the Away hero's trail at the hero's own size, walking for as long as it is on screen */
export function TrailPreview({ grow, gear, region, slot }: ScenePreviewProps): React.JSX.Element {
  const reducedMotion = useReducedMotion();
  const { width, height: screen } = useWindowDimensions();
  const height = heroHeight(screen);
  const progress = useTrailWalk(!reducedMotion);
  return (
    <View className="overflow-hidden" style={{ width, height }}>
      <TrailScene regionId={region} progress={progress} slot={slot} width={width} height={height} reducedMotion={reducedMotion} grow={grow} gear={gear} />
    </View>
  );
}

interface StoryPreviewProps extends ScenePreviewProps {
  readout: string;
  onClose: () => void;
}

/** the Return Story's 12 s walk, full screen as the story is, with the frame readout over it */
export function StoryPreview({ grow, gear, region, slot, readout, onClose }: StoryPreviewProps): React.JSX.Element {
  const reducedMotion = useReducedMotion();
  const { width, height } = useWindowDimensions();
  const progress = useSharedValue(0);
  useEffect(() => {
    progress.value = withTiming(1, { duration: WALK_MS, easing: Easing.linear });
  }, [progress]);
  return (
    <Modal visible animationType="fade" onRequestClose={onClose}>
      <View className="flex-1 bg-[#F9FAF8]">
        <TrailScene regionId={region} progress={progress} slot={slot} width={width} height={height} reducedMotion={reducedMotion} grow={grow} gear={gear} />
        <View className="absolute inset-x-4 top-14 flex-row items-center justify-between">
          <Text className="text-xs font-semibold text-[#1E1E24] bg-white/90 rounded-full px-3 py-2">{readout}</Text>
          <TouchableOpacity onPress={onClose} activeOpacity={0.7} accessibilityRole="button" className="px-4 min-h-[44px] justify-center rounded-full bg-white/90">
            <Text className="text-xs font-semibold text-[#1E1E24]">Close</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}
