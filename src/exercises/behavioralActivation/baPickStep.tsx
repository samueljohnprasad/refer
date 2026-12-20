// ponytail: the activity tiles (.agents/behavioral-activation.html `.act`): two columns, an icon each, a
// tick on the ones you picked. Dropping an activity drops its size, plan and "try now" with it.
import React, { useState } from "react";
import { Pressable, Text, View } from "react-native";
import Animated, { useReducedMotion, ZoomIn } from "react-native-reanimated";
import type { BehavioralActivationResponse as R, StepProps } from "@/src/types/exerciseFlow";
import { LineIcon } from "@/src/domains/thoughtCatcher/ui/presentation/components/LineIcon";
import { ACTIVITIES, MAX_ACTIVITIES, SIZES } from "./activities";
import { BaAsk } from "./baAsk";
import { BaIcon } from "./baIcons";
import { buzz } from "./baParts";

const without = <T,>(o: Record<string, T>, key: string): Record<string, T> =>
  Object.fromEntries(Object.entries(o).filter(([k]) => k !== key));

const ROWS = Array.from({ length: ACTIVITIES.length / 2 }, (_, i) => ACTIVITIES.slice(i * 2, i * 2 + 2));
const FULL = `Up to ${MAX_ACTIVITIES}. Tap one to remove it first.`;

/** `flash` is the page's toast (the prototype's `toast()`); the generic runner has none, so the line sits under the tiles instead. */
export function BaPickStep({ response, onUpdate, readOnly, flash }: StepProps<R> & { flash?: (message: string) => void }): React.JSX.Element {
  const [note, setNote] = useState("");
  const [just, setJust] = useState<string | null>(null); // prototype `.just`: only a fresh pick pops its icon
  const still = useReducedMotion();
  const picked = response.activities;
  const full = picked.length >= MAX_ACTIVITIES;

  const toggle = (k: string) => {
    if (picked.includes(k)) {
      buzz(); setJust(k); setNote("");
      onUpdate({
        activities: picked.filter((a) => a !== k),
        sizes: without(response.sizes, k),
        plans: without(response.plans, k),
        tryNow: response.tryNow === k ? "" : response.tryNow,
      });
    } else if (!full) {
      buzz(); setJust(k);
      onUpdate({
        activities: [...picked, k],
        sizes: { ...response.sizes, [k]: SIZES[0] },
        plans: { ...response.plans, [k]: { day: null, time: null } },
      });
    } else if (flash) flash(FULL);
    else setNote(FULL);
  };

  return (
    <View>
      <BaAsk question="What could you do today, even a little?" sub={`Pick up to ${MAX_ACTIVITIES}.`} />
      <View className="gap-3">
        {ROWS.map((row) => (
          <View key={row[0].value} className="flex-row gap-3">
            {row.map((a) => {
              const on = picked.includes(a.value);
              const dim = full && !on;
              return (
                <Pressable
                  key={a.value}
                  accessibilityRole="button"
                  accessibilityState={{ selected: on, disabled: readOnly }}
                  disabled={readOnly}
                  onPress={() => toggle(a.value)}
                  // `.act`: 112 tall, 12 inside, 16 radius; picked = warm fill and a 2px ink ring
                  className="min-h-28 min-w-0 flex-1 items-center justify-center gap-2 rounded-2xl p-3 active:scale-[0.97]"
                  style={{ backgroundColor: on ? "#f2f8ef" : "#f7f7f7", boxShadow: on ? "inset 0 0 0 2px #5f7f58" : undefined }}
                >
                  <Animated.View
                    key={on && just === a.value ? "pop" : "still"}
                    entering={on && just === a.value && !still ? ZoomIn.withInitialValues({ transform: [{ scale: 0.6 }] }).springify().duration(350) : undefined}
                    style={{ opacity: dim ? 0.45 : 1 }}
                  >
                    <BaIcon name={a.value} />
                  </Animated.View>
                  <Text className={`text-center text-t-body font-nunito-semibold leading-[20.4px] ${dim ? "text-happy-label-2" : "text-happy-label"}`}>{a.label}</Text>
                  {on && (
                    <Animated.View entering={ZoomIn.springify()} className="absolute right-3 top-3 size-6 items-center justify-center rounded-full bg-[#29452a]">
                      <LineIcon name="check" size={14} color="#fff" stroke={3.5} />
                    </Animated.View>
                  )}
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>
      {!flash && <Text accessibilityLiveRegion="polite" className="mt-2 min-h-[17.55px] text-t-foot font-nunito-semibold leading-[18.85px] text-happy-label-2">{note}</Text>}
    </View>
  );
}
