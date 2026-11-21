import React from "react";
import { ActivityIndicator } from "react-native";
import { useOnboardingStatus } from "@/hooks/data/useOnboardingStatus";
import { Box } from "@/components/ui/box";
import { useAuth } from "@/src/context/AuthContext";
import { Redirect } from "expo-router";

const OnboardContainer = () => {
  const onboarding = useOnboardingStatus();
  const { loading } = useAuth();

  if (onboarding.loading || loading) {
    return (
      <Box className="flex-1 w-full h-full items-center justify-center">
        <ActivityIndicator size="large" />
      </Box>
    );
  }

  // ponytail: user can enter home without login if onboarding completed
  if (onboarding.completed) {
    return <Redirect href="/tabs/(tabs)/home" />;
  }

  return <Redirect href="/tabs/screens/premium-onboarding" />;
};

export default OnboardContainer;
