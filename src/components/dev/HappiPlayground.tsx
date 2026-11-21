// ponytail: interactive laboratory for Happi Rive 2D turnaround and state machine
import React, { useCallback, useRef, useState } from "react";
import { View, Text, TouchableOpacity, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import * as Haptics from "expo-haptics";
import Rive, { type RiveRef } from "rive-react-native";
import { ChevronLeft, RotateCw, Sparkles, Hand, Eye } from "lucide-react-native";

export type HappiViewAngle = 0 | 1 | 2; // 0=Front, 1=Side, 2=Back

export function HappiPlayground(): React.JSX.Element {
  const router = useRouter();
  const riveRef = useRef<RiveRef>(null);

  const [currentView, setCurrentView] = useState<HappiViewAngle>(0);
  const [lastAction, setLastAction] = useState<string>("Idle Breathing");

  const handleSelectView = useCallback((angle: HappiViewAngle) => {
    Haptics.selectionAsync().catch(() => {});
    setCurrentView(angle);
    setLastAction(angle === 0 ? "Front View" : angle === 1 ? "Side Profile" : "Back View");
    riveRef.current?.setInputState("Happi Rig", "view", angle);
  }, []);

  const handleTurnNext = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    const next = ((currentView + 1) % 3) as HappiViewAngle;
    setCurrentView(next);
    setLastAction(`Turned to ${next === 0 ? "Front" : next === 1 ? "Side" : "Back"}`);
    riveRef.current?.fireState("Happi Rig", "turn");
  }, [currentView]);

  const handleDance = useCallback(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    setLastAction("Celebration Dance 🎉");
    riveRef.current?.fireState("Happi Rig", "dance");
  }, []);

  const handleWave = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    setLastAction("Friendly Paw Wave 👋");
    riveRef.current?.fireState("Happi Rig", "wave");
  }, []);

  const handleBack = useCallback(() => {
    Haptics.selectionAsync().catch(() => {});
    if (router.canGoBack()) {
      router.back();
    }
  }, [router]);

  return (
    <SafeAreaView className="flex-1 bg-[#F9FAF8]">
      {/* Top Header */}
      <View className="flex-row items-center justify-between px-5 py-3 border-b border-[#E5E7EB]">
        <TouchableOpacity
          onPress={handleBack}
          activeOpacity={0.7}
          className="w-10 h-10 rounded-full bg-white items-center justify-center border border-[#E5E7EB]"
        >
          <ChevronLeft size={22} color="#1E1E24" />
        </TouchableOpacity>
        <View className="items-center">
          <Text className="text-base font-bold text-[#1E1E24]">Happi Lab</Text>
          <Text className="text-xs text-[#6B7280]">2D Multi-View &amp; State Machine</Text>
        </View>
        <View className="w-10" />
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
        {/* Hero Mascot Canvas */}
        <View className="items-center justify-center pt-6 pb-2">
          <View className="w-72 h-72 rounded-3xl bg-white items-center justify-center border border-[#E5E7EB] shadow-sm relative overflow-hidden">
            <Rive
              ref={riveRef}
              source={require("@/assets/rive/happi.riv")}
              stateMachineName="Happi Rig"
              autoplay
              style={{ width: 260, height: 260 }}
              onStateChanged={(_sm, stateName) => {
                if (stateName.includes("Dance")) setLastAction("Dancing 🎉");
                else if (stateName.includes("Wave")) setLastAction("Waving 👋");
              }}
            />
          </View>
          <Text className="text-xs text-[#9CA3AF] mt-3">
            💡 Tap mascot directly on stage to trigger celebration
          </Text>
        </View>

        {/* Status Badge */}
        <View className="mx-5 my-3 px-4 py-3 rounded-2xl bg-[#EAF5E9] border border-[#C8E6C9] flex-row items-center justify-between">
          <View className="flex-row items-center gap-2">
            <View className="w-2.5 h-2.5 rounded-full bg-[#10B981]" />
            <Text className="text-xs font-semibold text-[#065F46]">Active Angle:</Text>
            <Text className="text-xs font-bold text-[#065F46]">
              {currentView === 0 ? "Front (0°)" : currentView === 1 ? "Side (90°)" : "Back (180°)"}
            </Text>
          </View>
          <Text className="text-xs text-[#047857] italic">{lastAction}</Text>
        </View>

        {/* 2D Turnaround Angle Controls */}
        <View className="mx-5 mt-4 p-4 rounded-2xl bg-white border border-[#E5E7EB]">
          <View className="flex-row items-center justify-between mb-3">
            <View className="flex-row items-center gap-2">
              <Eye size={18} color="#1E1E24" />
              <Text className="text-sm font-bold text-[#1E1E24]">2D View Angle</Text>
            </View>
            <TouchableOpacity
              onPress={handleTurnNext}
              activeOpacity={0.7}
              className="flex-row items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F3F4F6]"
            >
              <RotateCw size={14} color="#374151" />
              <Text className="text-xs font-semibold text-[#374151]">Turn 90°</Text>
            </TouchableOpacity>
          </View>

          {/* Segmented View Selector */}
          <View className="flex-row rounded-xl bg-[#F3F4F6] p-1 gap-1">
            <TouchableOpacity
              onPress={() => handleSelectView(0)}
              activeOpacity={0.8}
              className={`flex-1 py-2.5 rounded-lg items-center justify-center ${
                currentView === 0 ? "bg-white shadow-sm" : "bg-transparent"
              }`}
            >
              <Text className={`text-xs font-bold ${currentView === 0 ? "text-[#10B981]" : "text-[#6B7280]"}`}>
                Front
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => handleSelectView(1)}
              activeOpacity={0.8}
              className={`flex-1 py-2.5 rounded-lg items-center justify-center ${
                currentView === 1 ? "bg-white shadow-sm" : "bg-transparent"
              }`}
            >
              <Text className={`text-xs font-bold ${currentView === 1 ? "text-[#10B981]" : "text-[#6B7280]"}`}>
                Side
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => handleSelectView(2)}
              activeOpacity={0.8}
              className={`flex-1 py-2.5 rounded-lg items-center justify-center ${
                currentView === 2 ? "bg-white shadow-sm" : "bg-transparent"
              }`}
            >
              <Text className={`text-xs font-bold ${currentView === 2 ? "text-[#10B981]" : "text-[#6B7280]"}`}>
                Back
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Action Triggers */}
        <View className="mx-5 mt-4 p-4 rounded-2xl bg-white border border-[#E5E7EB]">
          <Text className="text-sm font-bold text-[#1E1E24] mb-3">State Machine Triggers</Text>
          <View className="flex-row gap-3">
            <TouchableOpacity
              onPress={handleDance}
              activeOpacity={0.8}
              className="flex-1 py-3 px-4 rounded-xl bg-[#10B981] flex-row items-center justify-center gap-2"
            >
              <Sparkles size={18} color="#FFFFFF" />
              <Text className="text-sm font-bold text-white">Dance</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleWave}
              activeOpacity={0.8}
              className="flex-1 py-3 px-4 rounded-xl bg-[#F3F4F6] border border-[#E5E7EB] flex-row items-center justify-center gap-2"
            >
              <Hand size={18} color="#1E1E24" />
              <Text className="text-sm font-bold text-[#1E1E24]">Wave</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Rig Specifications Card */}
        <View className="mx-5 mt-4 p-4 rounded-2xl bg-white border border-[#E5E7EB]">
          <Text className="text-xs font-bold text-[#6B7280] uppercase tracking-wider mb-2">Rig Architecture</Text>
          <View className="gap-1.5">
            <View className="flex-row justify-between">
              <Text className="text-xs text-[#6B7280]">State Machine</Text>
              <Text className="text-xs font-semibold text-[#1E1E24]">Happi Rig (id 0:7)</Text>
            </View>
            <View className="flex-row justify-between">
              <Text className="text-xs text-[#6B7280]">Motion Layer</Text>
              <Text className="text-xs font-semibold text-[#1E1E24]">Idle-Breathe · Wave · Dance</Text>
            </View>
            <View className="flex-row justify-between">
              <Text className="text-xs text-[#6B7280]">View Layer</Text>
              <Text className="text-xs font-semibold text-[#1E1E24]">Front (0) · Side (1) · Back (2)</Text>
            </View>
            <View className="flex-row justify-between">
              <Text className="text-xs text-[#6B7280]">Artboard Specs</Text>
              <Text className="text-xs font-semibold text-[#1E1E24]">260 × 260 · 60fps Vector</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

export default React.memo(HappiPlayground);
