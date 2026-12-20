// The Trail map, as a native sheet (matching app/tabs/screens/(settings)/name-edit.tsx's modal convention) instead
// of the custom HomeSheet overlay other Home sheets still use.
import { Stack, useRouter } from "expo-router";
import { TrailMap } from "@/src/domains/companion";

export default function TrailMapScreen() {
  const router = useRouter();
  return (
    <>
      <Stack.Screen options={{ headerLeft: () => null }} />
      <Stack.Toolbar placement="left">
        <Stack.Toolbar.Button icon="xmark" onPress={() => router.back()} />
      </Stack.Toolbar>
      <TrailMap />
    </>
  );
}
