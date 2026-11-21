import React, { useRef, useEffect } from "react";
import { View, Pressable, Text } from "react-native";
import { Redirect, router } from "expo-router";
import { useAuth } from "@/src/context/AuthContext";
import { useOnboardingStatus } from "@/hooks/data/useOnboardingStatus";
import BeginButton from "@/src/components/BeginButton";
import SignInBottomSheet from "@/src/components/SignInBottomSheet";
import { BottomSheetModal } from "@gorhom/bottom-sheet";

import * as Haptics from "expo-haptics";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  withSpring,
  Easing,
} from "react-native-reanimated";
import Loading from "@/src/components/Loading";
import WelcomeHeroVisual from "@/src/screens/OnboardingScreen/components/WelcomeHeroVisual";

export default function Home(): React.JSX.Element {
  const { session, loading, ensureAnonymousSession } = useAuth();
  const onboarding = useOnboardingStatus();
  const sheetRef = useRef<BottomSheetModal>(null);

  // Animation values
  const buttonOpacity = useSharedValue(0);
  const buttonTranslateY = useSharedValue(40);
  const buttonScale = useSharedValue(1);

  useEffect(() => {
    // Haptic on mount
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    buttonOpacity.value = withDelay(
      700,
      withTiming(1, { duration: 500, easing: Easing.out(Easing.cubic) }),
    );
    buttonTranslateY.value = withDelay(
      700,
      withSpring(0, { damping: 18, stiffness: 80 }),
    );
  }, [buttonOpacity, buttonTranslateY]);

  const buttonAnimatedStyle = useAnimatedStyle(() => ({
    opacity: buttonOpacity.value,
    transform: [
      { translateY: buttonTranslateY.value },
      { scale: buttonScale.value },
    ],
  }));

  const handleGetStartedPress = async (): Promise<void> => {
    // Light haptic for button press
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    try {
      if (!session) {
        await ensureAnonymousSession();
      }
    } catch (err) {
      // ponytail: if Supabase is unreachable (e.g. firewall/offline), proceed in guest mode
      console.warn("[Home] Anonymous session failed, continuing as guest:", err);
    }

    router.replace("/tabs/screens/onboard-container");
  };

  const handlePressIn = (): void => {
    buttonScale.value = withSpring(0.96, { damping: 15, stiffness: 400 });
  };

  const handlePressOut = (): void => {
    buttonScale.value = withSpring(1, { damping: 15, stiffness: 400 });
  };

  if (loading || onboarding.loading) {
    return (
      <View className="flex-1 w-full h-full bg-white items-center justify-center">
        <Loading />
      </View>
    );
  }

  // ponytail: if onboarding completed, allow user directly into home without login
  if (onboarding.completed) {
    return <Redirect href="/tabs/(tabs)/home" />;
  }

  if (session) {
    return <Redirect href="/tabs/screens/onboard-container" />;
  }

  return (
    <View className="flex-1 bg-white">
      <View className="flex-1 items-center justify-start">
        <WelcomeHeroVisual />
      </View>

      <View
        pointerEvents="box-none"
        className="absolute bottom-16 left-8 right-8"
      >
        <Animated.View className="w-full gap-2" style={buttonAnimatedStyle}>
          <BeginButton
            onPress={handleGetStartedPress}
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
          />
          <Pressable
            hitSlop={8}
            onPress={() => router.replace("/tabs/(tabs)/home")}
            className="items-center py-2"
          >
            <Text className="text-t-foot font-semibold text-happy-label-3">
              Explore without signing in
            </Text>
          </Pressable>
        </Animated.View>
      </View>

      <SignInBottomSheet ref={sheetRef} />
    </View>
  );
}
