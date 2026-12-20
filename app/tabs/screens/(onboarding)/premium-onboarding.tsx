import React, { useCallback, useRef } from "react";
import { View } from "react-native";
import { useRouter } from "expo-router";
import SignInBottomSheet, { type SignInBottomSheetHandle } from "@/src/components/SignInBottomSheet";
import { useAuth } from "@/src/context/AuthContext";
import { HatchOnboardingContainer, markOnboardingSeen } from "@/src/domains/onboarding";

// ponytail: hatch onboarding has no sign-in step; "I have a backup" on H1 opens the existing sheet for returning users
export default function PremiumOnboardingRoute(): React.JSX.Element {
  const router = useRouter();
  const { user } = useAuth();
  const signInSheetRef = useRef<SignInBottomSheetHandle>(null);
  const hasContinuedRef = useRef<boolean>(false);

  const continueToHome = useCallback((): void => {
    if (hasContinuedRef.current) return;
    hasContinuedRef.current = true;
    router.replace("/tabs/(tabs)/home");
  }, [router]);

  // a returning user skips the flow, so Home's gate needs the local flag set here
  const handleSignedIn = useCallback((): void => {
    void markOnboardingSeen().then(continueToHome);
  }, [continueToHome]);

  return (
    <View className="flex-1 bg-happy-bg">
      <HatchOnboardingContainer
        userId={user?.id}
        onComplete={continueToHome}
        onRequestSignIn={() => signInSheetRef.current?.present()}
      />
      <SignInBottomSheet ref={signInSheetRef} source="onboarding" showSkipButton={false} onSuccess={handleSignedIn} />
    </View>
  );
}
