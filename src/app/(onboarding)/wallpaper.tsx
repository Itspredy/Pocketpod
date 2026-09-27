import { router } from "expo-router";
import { View } from "react-native";

import OnboardingShell from "@/components/OnboardingShell";
import WallpaperPicker from "@/components/pickers/WallpaperPicker";
import PodDisplay from "@/components/pod/PodDisplay";
import { BRANDING } from "@/constants/branding";
import { useSettingsStore } from "@/store/settingsStore";

export default function WallpaperStep() {
  const wallpaper = useSettingsStore((s) => s.wallpaper);
  const setWallpaper = useSettingsStore((s) => s.setWallpaper);

  return (
    <OnboardingShell
      onBack={() => router.back()}
      title="Make It Yours"
      subtitle={`Choose a wallpaper for your ${BRANDING.appName} screen`}
      // Only the display, not the whole pod — onboarding.md step 3 / IMG_9564.
      hero={
        <View style={{ width: 220, height: 220 * 1.32 }}>
          <PodDisplay bodyWidth={220 / (1 - 0.065 * 2)} wallpaper={wallpaper}>
            <View style={{ padding: 8 }}>
              <View
                style={{
                  height: 24,
                  borderRadius: 999,
                  backgroundColor: "#FFFFFF",
                  marginBottom: 6,
                }}
              />
              <View
                style={{
                  height: 24,
                  borderRadius: 999,
                  backgroundColor: "rgba(255,255,255,0.35)",
                  marginBottom: 6,
                }}
              />
              <View
                style={{
                  height: 24,
                  borderRadius: 999,
                  backgroundColor: "rgba(255,255,255,0.35)",
                }}
              />
            </View>
          </PodDisplay>
        </View>
      }
      control={<WallpaperPicker value={wallpaper} onChange={setWallpaper} />}
      hint="You can change your wallpaper in settings anytime."
      ctaLabel="Continue"
      onCta={() => router.push("/(onboarding)/summary")}
    />
  );
}
