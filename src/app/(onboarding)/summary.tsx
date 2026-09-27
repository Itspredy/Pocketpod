import { router } from "expo-router";

import OnboardingShell from "@/components/OnboardingShell";
import PodPreview from "@/components/pod/PodPreview";
import { BRANDING } from "@/constants/branding";
import { useSettingsStore } from "@/store/settingsStore";

export default function SummaryStep() {
  const bodyColor = useSettingsStore((s) => s.bodyColor);
  const wheelColor = useSettingsStore((s) => s.wheelColor);
  const wallpaper = useSettingsStore((s) => s.wallpaper);

  return (
    <OnboardingShell
      onBack={() => router.back()}
      title="Looking Good!"
      subtitle={`Here's your personalized ${BRANDING.appName}`}
      showGlow={false}
      hero={
        <PodPreview
          bodyColor={bodyColor}
          wheelColor={wheelColor}
          wallpaper={wallpaper}
          width={230}
          showRows
        />
      }
      hint="You can change any of these settings anytime."
      ctaLabel="Continue"
      onCta={() => router.push("/(onboarding)/name")}
    />
  );
}
