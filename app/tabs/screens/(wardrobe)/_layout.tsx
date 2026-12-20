import React from "react";
import { Stack } from "expo-router";
import { useCSSVariable } from "uniwind";

export default function WardrobeGroupLayout() {
  const appBackground = useCSSVariable("--app-background") as string;

  return (
    <Stack screenOptions={{ contentStyle: { backgroundColor: appBackground } }}>
      <Stack.Screen
        name="wardrobe"
        options={{
          headerShown: false,
          freezeOnBlur: true,
          animation: "slide_from_bottom",
        }}
      />
    </Stack>
  );
}
