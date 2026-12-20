// ponytail: every step opens the same way (.agents/thought-reframing.html `head()`): Happi, and the one
// question in her bubble with a plain line under it. The flow runner owns the footer and scrolling.
import React from "react";
import { View } from "react-native";
import { StepHappiTitle } from "@/src/components/exercise/steps/StepHappiTitle";

function StepShell({ children }: { children: React.ReactNode }) {
  return <View className="flex-1">{children}</View>;
}

// `.ask` margin is 16 above and 24 below. Under a "You thought" bubble the 16 collapses into the bubble's own, so only a title
// with nothing above it (`first`) carries the 16; StepHappiTitle brings 20 of the 24 below.
function StepTitle({ title, subtitle, first }: { title: string; subtitle: string; first?: boolean }) {
  return (
    <View className={first ? "mt-4 pb-1" : "pb-1"}>
      <StepHappiTitle title={title} subtitle={subtitle || undefined} />
    </View>
  );
}

export { StepShell, StepTitle };
