import "../../global.css";

import { Stack } from "expo-router";
import { GestureHandlerRootView } from "react-native-gesture-handler";

import { configurePurchases } from "@/capabilities/purchases";
import { useAudioEngine } from "@/hooks/useAudioEngine";
import { useAudioSession } from "@/hooks/useAudioSession";
import { installDevGlobals } from "@/lib/devGlobals";
import { initPurchasesTracking } from "@/store/purchasesStore";

installDevGlobals();
configurePurchases();
initPurchasesTracking();

export default function RootLayout() {
  useAudioSession();
  useAudioEngine();

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="add-songs" options={{ presentation: "modal" }} />
        <Stack.Screen name="choose-body-color" options={{ presentation: "modal" }} />
        <Stack.Screen name="choose-wheel-color" options={{ presentation: "modal" }} />
        <Stack.Screen name="choose-wallpaper" options={{ presentation: "modal" }} />
        <Stack.Screen name="change-name" options={{ presentation: "modal" }} />
        <Stack.Screen name="about" options={{ presentation: "modal" }} />
        <Stack.Screen name="manage-plan" options={{ presentation: "modal" }} />
        <Stack.Screen name="focus-mode" options={{ presentation: "modal" }} />
      </Stack>
    </GestureHandlerRootView>
  );
}
