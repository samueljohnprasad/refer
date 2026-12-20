import React from "react";
import { Pressable, Text } from "react-native";
import Animated from "react-native-reanimated";
import type { EmotionOption } from "../data/emotions";
import { triggerSelectionHaptic } from "@/src/components/exercise/selectionHaptics";
import { useExerciseCopy } from "@/src/hooks/useExerciseCopy";
import { EmotionFace } from "@/src/domains/exercises/ui/presentation/components/ReframingArt";
import { LineIcon } from "@/src/domains/thoughtCatcher/ui/presentation/components/LineIcon";
import { usePopOnSelect } from "@/src/exercises/thoughtReframing/usePopOnSelect";

interface EmotionChipProps {
  emotion: EmotionOption;
  isSelected: boolean;
  onToggle: () => void;
  /** Optional intensity slider value (0–10) */
  intensity?: number;
  /** Called when intensity changes */
  onIntensityChange?: (value: number) => void;
  /** the limit is reached: the tile dims but stays tappable, and a tap asks `onBlocked` to say why */
  disabled?: boolean;
  onBlocked?: () => void;
  locked?: boolean;
}

// ponytail: .emo tile from .agents/thought-reframing.html — a drawn face, warm when picked, tick badge (24 disc, 14 check at 3.5).
export const EmotionChip: React.FC<EmotionChipProps> = React.memo(
  ({ emotion, isSelected, onToggle, disabled = false, onBlocked, locked = false }) => {
    const translateCopy = useExerciseCopy();
    const emotionLabel = translateCopy(emotion.label);
    const dim = locked || (disabled && !isSelected);
    const pop = usePopOnSelect(isSelected, 350);
    const tickPop = usePopOnSelect(isSelected, 300);

    return (
      <Pressable
        onPress={() => {
          if (locked) return;
          if (dim) { onBlocked?.(); return; }
          triggerSelectionHaptic();
          onToggle();
        }}
        disabled={locked}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: isSelected, disabled: dim }}
        accessibilityLabel={`${emotionLabel} ${translateCopy("emotion")}`}
        className="w-full min-h-[112px] items-center justify-center gap-2 p-3 rounded-2xl active:scale-[0.97]"
        style={{
          backgroundColor: isSelected ? "#eef3ea" : "#f7f7f7",
          borderWidth: 2,
          borderColor: isSelected ? "#5f7f58" : "transparent",
        }}
      >
        <Animated.View style={[{ opacity: dim ? 0.45 : 1 }, isSelected ? pop : null]}>
          <EmotionFace name={emotion.name} on={isSelected} />
        </Animated.View>
        <Text
          className="text-t-body font-nunito-bold leading-[24.65px]"
          style={{ color: dim ? "#4b4b4b" : "#142414" }}
          numberOfLines={1}
        >
          {emotionLabel}
        </Text>
        {isSelected ? (
          <Animated.View className="absolute top-3 right-3 w-6 h-6 rounded-full items-center justify-center bg-[#29452a]" style={tickPop}>
            <LineIcon name="check" size={14} color="#fff" stroke={3.5} />
          </Animated.View>
        ) : null}
      </Pressable>
    );
  },
);

EmotionChip.displayName = "EmotionChip";
