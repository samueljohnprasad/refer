// ponytail: the crisis path (.agents/behavioral-activation.html's openHelp): there is no free text here, so
// no phrase check — the header's "Get help" and a link where mood is very low open the same sheet, and Happi steps
// aside for the rest of the run. The flag is module-level so every step's Happi hears it; the intro resets it.
import React, { useState, useSyncExternalStore } from "react";
import { Pressable, Text } from "react-native";
import { CrisisSheet } from "@/src/domains/thoughtCatcher/ui/presentation/components/CrisisSheet";

let crisis = false;
const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => (listeners.add(fn), () => void listeners.delete(fn));
const setCrisis = (v: boolean) => { crisis = v; listeners.forEach((fn) => fn()); };

export const resetBaCrisis = (): void => setCrisis(false);
export const markBaCrisis = (): void => setCrisis(true);
export const useBaCrisis = (): boolean => useSyncExternalStore(subscribe, () => crisis);

/** The prototype's help sheet; its last button returns to the exercise. */
export const BaHelpSheet = ({ visible, onClose }: { visible: boolean; onClose: () => void }): React.JSX.Element => (
  <CrisisSheet visible={visible} onClose={onClose} dismissLabel="Back to the exercise" />
);

export function BaHelpLink({ text }: { text: string }): React.JSX.Element {
  const [open, setOpen] = useState(false);
  return (
    <>
      {/* `.link`: 15 / 600, accent, underlined, 44 tall, 8 below */}
      <Pressable
        accessibilityRole="button"
        onPress={() => { markBaCrisis(); setOpen(true); }}
        className="mt-2 min-h-11 justify-center"
      >
        <Text className="text-t-sub font-nunito-semibold leading-[21.75px] text-happy-accent underline">{text}</Text>
      </Pressable>
      <BaHelpSheet visible={open} onClose={() => setOpen(false)} />
    </>
  );
}
