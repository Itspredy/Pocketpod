import { router } from "expo-router";
import { useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import DeviceScreen from "@/components/DeviceScreen";
import { restorePurchases } from "@/capabilities/purchases";
import { useDeviceNavStore } from "@/store/deviceNavStore";

const BODY_WIDTH = 300;

// Focus Mode and the "..." overflow are stubbed until a real sheet exists for them.
// Add Songs and every Settings row are wired to real screens/actions.
export default function PodScreen() {
  const resetToRoot = useDeviceNavStore((s) => s.resetToRoot);
  const [banner, setBanner] = useState<string | null>(null);
  const [restoring, setRestoring] = useState(false);

  const flash = (msg: string) => {
    setBanner(msg);
    setTimeout(() => setBanner(null), 1500);
  };

  const settingsRoutes: Record<string, string> = {
    wallpaper: "/choose-wallpaper",
    bodyColor: "/choose-body-color",
    wheelColor: "/choose-wheel-color",
    name: "/change-name",
    about: "/about",
  };

  const onRestore = async () => {
    if (restoring) return;
    setRestoring(true);
    const result = await restorePurchases();
    setRestoring(false);
    flash(result.success ? "Purchases restored" : result.reason);
  };

  return (
    <View style={{ flex: 1, width: "100%", height: "100%" }}>
      <DeviceScreen
        fullScreen
        onOpenFocus={() => router.push("/focus-mode")}
        onOpenAddSongs={() => router.push("/add-songs")}
        onOpenMore={resetToRoot}
        onOpenSettingsAction={(key) => {
          if (key === "restore") {
            onRestore();
            return;
          }
          const route = settingsRoutes[key];
          if (route) router.push(route as never);
          else flash(`Settings: ${key}`);
        }}
      />

      {banner ? (
        <View
          style={{
            position: "absolute",
            bottom: 40,
            alignSelf: "center",
            paddingHorizontal: 16,
            paddingVertical: 10,
            borderRadius: 999,
            backgroundColor: "#1C1C1E",
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.25,
            shadowRadius: 10,
            elevation: 8,
          }}
        >
          <Text style={{ color: "#FFFFFF", fontSize: 13, fontWeight: "600" }}>{banner}</Text>
        </View>
      ) : null}
    </View>
  );
}
