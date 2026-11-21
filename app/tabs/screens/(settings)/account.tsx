// ponytail: account screen route matching .agents/home.html .bar — seamless tint header with clean back chevron
import React from "react";
import { Pressable } from "react-native";
import { Stack, useRouter } from "expo-router";
import Svg, { Path } from "react-native-svg";
import { AccountScreen } from "@/src/screens/AccountScreen/AccountScreen";

export default function AccountRoute(): React.JSX.Element {
  const router = useRouter();

  return (
    <>
      <Stack.Screen
        options={{
          title: "Account",
          headerShown: true,
          headerTransparent: false,
          headerShadowVisible: false,
          headerStyle: {
            backgroundColor: "#f2f8ef",
          },
          headerTintColor: "#142414",
          headerTitleStyle: {
            fontSize: 18,
            fontWeight: "700",
            color: "#142414",
          },
          headerTitleAlign: "center",
          headerLeft: () => (
            <Pressable
              hitSlop={12}
              onPress={() => router.back()}
              className="w-10 h-10 items-center justify-center -ml-2"
              accessibilityLabel="Back"
            >
              <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
                <Path
                  d="M15 19l-7-7 7-7"
                  stroke="#142414"
                  strokeWidth={2.4}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </Svg>
            </Pressable>
          ),
        }}
      />
      <AccountScreen />
    </>
  );
}
