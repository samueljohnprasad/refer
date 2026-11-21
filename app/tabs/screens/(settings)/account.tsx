// ponytail: account screen route wrapping AccountScreen with native toolbar
import React from "react";
import { Stack, useRouter } from "expo-router";
import { AccountScreen } from "@/src/screens/AccountScreen/AccountScreen";
import { SEMANTIC_COLORS } from "@/src/theme/colors";

export default function AccountRoute(): React.JSX.Element {
  const router = useRouter();
  const textColor = String(SEMANTIC_COLORS.text.primary ?? "#243323");

  return (
    <>
      <Stack.Screen
        options={{
          title: "Account",
          headerShown: true,
          headerTransparent: false,
          headerShadowVisible: false,
          headerStyle: {
            backgroundColor: String(SEMANTIC_COLORS.surface.canvas),
          },
          headerTintColor: textColor,
          headerTitleStyle: {
            fontSize: 20,
            fontWeight: "700",
            color: textColor,
          },
          headerTitleAlign: "center",
          headerBackButtonDisplayMode: "minimal",
          headerLeft: () => null,
        }}
      />
      <Stack.Toolbar placement="left">
        <Stack.Toolbar.Button icon="chevron.left" onPress={() => router.back()} />
      </Stack.Toolbar>
      <AccountScreen />
    </>
  );
}
