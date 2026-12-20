import React from "react";
import { View, Text, Pressable, Modal } from "react-native";
import { useTranslation } from "react-i18next";
import * as Haptics from "expo-haptics";
import { SmileIcon } from "@hugeicons/core-free-icons";
import { useTone } from "@/src/domains/exercises/ui/containers/useTone";
import { ToneOptions } from "@/src/domains/exercises/ui/presentation/components/ToneOptions";
import { SettingsItem } from "./SettingsItem";

// The Account row for Happi's tone and its picker modal (AD-22/AD-23). Self-contained: the row's own
// open/close state never needs to be read elsewhere, so it isn't lifted to SettingsScreen.
export function ToneSettingsRow(): React.JSX.Element {
  const { t } = useTranslation("home");
  const { tone, setTone } = useTone();
  const [open, setOpen] = React.useState(false);

  return (
    <>
      <SettingsItem
        icon={SmileIcon}
        title={t("tone.accountLabel")}
        subtitle={t(`tone.${tone}`)}
        onPress={() => {
          Haptics.selectionAsync();
          setOpen(true);
        }}
        showArrow={false}
      />

      <Modal visible={open} transparent animationType="slide" onRequestClose={() => setOpen(false)}>
        <View className="flex-1 justify-end bg-black/40">
          <Pressable onPress={() => setOpen(false)} accessible={false} className="absolute inset-0" />
          <View className="rounded-t-3xl bg-happy-bg px-4 pb-8 pt-6">
            <Text accessibilityRole="header" className="text-t-lead font-bold leading-[26px] text-happy-label">
              {t("tone.title")}
            </Text>
            <Text className="mt-2 text-t-body leading-[24px] text-happy-label-2">{t("tone.subtitle")}</Text>
            <View className="mt-4">
              <ToneOptions
                current={tone}
                onPick={(picked) => {
                  setTone(picked);
                  setOpen(false);
                }}
              />
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}
