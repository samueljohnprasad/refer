import React from "react";
import { View } from "react-native";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { useToast } from "heroui-native";
import {
  Brain01Icon,
  Notification01Icon,
  StarIcon,
  SparklesIcon,
} from "@hugeicons/core-free-icons";

import { AnimatedSymbolsDemo } from "./AnimatedSymbolsDemo";
import { SettingsSection } from "./SettingsSection";
import { SettingsItem } from "./SettingsItem";

export function SettingsTestComponentsSection() {
  const router = useRouter();
  const { toast } = useToast();

  return (
    <SettingsSection title="Test Components">
      <View className="mb-4 rounded-[28px] border border-sage-100 bg-white px-4 py-5 shadow-sm">
        <AnimatedSymbolsDemo />
      </View>
      {/* ponytail: 2D turnaround rig & state machine lab */}
      <SettingsItem
        icon={SparklesIcon}
        title="Happi Mascot Lab"
        subtitle="2D turnaround & state machine rig"
        onPress={() => {
          Haptics.selectionAsync();
          router.push("/tabs/screens/happi-playground" as any);
        }}
      />
      <SettingsItem
        icon={Brain01Icon}
        title="Course Exercises"
        subtitle="Test the first five Journey exercises"
        onPress={() => {
          router.push("/tabs/screens/course-exercises" as never);
        }}
      />
      <SettingsItem
        icon={StarIcon}
        title="Sprout Stats (Garden & Chart)"
        subtitle="Mindful minutes morphing chart"
        onPress={() => {
          Haptics.selectionAsync();
          router.push("/tabs/screens/sprout-stats" as any);
        }}
      />
      <SettingsItem
        icon={StarIcon}
        title="Test Graph Components"
        subtitle="View mock graph and UI components"
        onPress={() => {
          Haptics.selectionAsync();
          router.push("/tabs/screens/test-charts" as any);
        }}
      />
      <SettingsItem
        icon={StarIcon}
        title="Animated Symbols"
        subtitle="Show native SF Symbol effects"
        onPress={() => {
          Haptics.selectionAsync();
          router.push("/tabs/screens/animated-symbols" as any);
        }}
      />
      <SettingsItem
        icon={Notification01Icon}
        title="Test Toast Notifications"
        subtitle="Trigger a sample toast"
        onPress={() => {
          Haptics.selectionAsync();
          toast.show({
            variant: "success",
            label: "Toast is working!",
            description:
              "If you see this, the toast provider is correctly configured.",
          });
        }}
        showArrow={false}
      />
    </SettingsSection>
  );
}
