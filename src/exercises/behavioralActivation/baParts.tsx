// ponytail: the small pieces the BA prototype repeats — the plan as one sentence (`.me` with its filled `.gap`s, `.line.map` with
// its dashed empty ones) and the ten-cell scale (`.segs` + range, shared tall-thumb slider). Pure presentation.
import React from "react";
import { Text, View } from "react-native";
import Svg, { Line } from "react-native-svg";
import * as Haptics from "expo-haptics";
import { PrototypeSlider } from "@/src/components/exercise/PrototypeSlider";
import type { BehavioralActivationResponse as R } from "@/src/types/exerciseFlow";
import { activityLabel, sizeOf, whenText } from "./activities";

/** `buzz()` */
export const buzz = (): void => { Haptics.selectionAsync().catch(() => {}); };

const B = ({ children }: { children: string }) => <Text className="font-nunito-bold">{children}</Text>;

// `.gap.empty`: min-width 3.5em at its own 13px, a centred word over a 2px dashed rule (Chrome draws a 2px dash as 6 on, 4 off)
function EmptyGap({ name }: { name: string }) {
  return (
    <View style={{ minWidth: 45.5, alignItems: "center" }}>
      <Text className="text-t-foot font-nunito-medium text-happy-label-3" style={{ lineHeight: 18.2 }}>{name}</Text>
      <Svg width="100%" height={2} style={{ position: "absolute", bottom: 0 }} accessibilityElementsHidden>
        <Line x1={0} y1={1} x2="100%" y2={1} stroke="#767676" strokeWidth={2} strokeDasharray="6 4" />
      </Svg>
    </View>
  );
}

const MAP = "text-t-lead font-nunito-medium leading-7 text-happy-label-2"; // `.line.map`: 20 / 500, 1.4, label-2

/** Intro: "I’ll [activity] for [time], [when]." — every part still a gap. */
export function BaOpenLine(): React.JSX.Element {
  return (
    <View className="flex-row flex-wrap items-baseline" accessible accessibilityLabel="I’ll do an activity for some minutes, on a day">
      <Text className={MAP}>I’ll </Text>
      <EmptyGap name="activity" />
      <Text className={MAP}> for </Text>
      <EmptyGap name="time" />
      <Text className={MAP}>, </Text>
      <EmptyGap name="when" />
      <Text className={MAP}>.</Text>
    </View>
  );
}

/** The chosen activity as the user’s own bubble: "I’ll walk outside for 10 min, Tuesday morning." */
export function BaLine({ response, now = false }: { response: R; now?: boolean }): React.JSX.Element | null {
  const k = response.tryNow;
  if (!k) return null;
  const spoken = `I’ll ${activityLabel(k).toLowerCase()} for ${sizeOf(response, k)} min, ${now ? "right now" : whenText(response, k)}.`;
  return (
    <View className="mb-4 items-end" accessible accessibilityLabel={spoken}>
      {/* `.me p`: 17 / 500, 1.35, white on ink; the filled `.gap`s are 700 */}
      <View className="max-w-[85%] rounded-2xl rounded-br-[4px] bg-happy-ink px-4 py-3">
        <Text className="text-t-body font-nunito-medium leading-[22.95px] text-white" numberOfLines={4}>
          I’ll <B>{activityLabel(k).toLowerCase()}</B> for <B>{`${sizeOf(response, k)} min`}</B>, <B>{now ? "right now" : whenText(response, k)}</B>.
        </Text>
      </View>
    </View>
  );
}

interface BaScaleProps {
  value: number;
  onChange: (v: number) => void;
  label: string;
  valueText: string;
  /** earlier answer, marked with a small pointer above its cell */
  was?: number;
  disabled?: boolean;
}

// `.segs i`: an inset ring in --rim, and an inset base in --ink-rim once filled (a shadow, so the rim follows the cell's curve)
const FILLED = { backgroundColor: "#5f7f58", boxShadow: "inset 0 -4px 0 #29452a" };
const EMPTY = { backgroundColor: "#f7f7f7", boxShadow: "inset 0 0 0 2px #cfcfcf" };

export function BaScale({ value, onChange, label, valueText, was, disabled }: BaScaleProps): React.JSX.Element {
  return (
    <PrototypeSlider
      value={value}
      label={label}
      valueText={valueText}
      disabled={disabled}
      onChange={(v) => { buzz(); onChange(v); }}
    >
      {Array.from({ length: 10 }, (_, i) => (
        <View key={i} className="flex-1">
          <View className="flex-1 rounded-lg" style={i < value ? FILLED : EMPTY} />
          {was != null && was > 0 && i === was - 1 && (
            <View className="absolute self-center" style={{ top: -10, borderWidth: 6, borderColor: "transparent", borderTopColor: "#29452a" }} />
          )}
        </View>
      ))}
    </PrototypeSlider>
  );
}
