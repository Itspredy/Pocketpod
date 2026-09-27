import { router } from "expo-router";
import { useState } from "react";
import { Text, TextInput, View } from "react-native";

import OnboardingShell from "@/components/OnboardingShell";
import { BRANDING } from "@/constants/branding";
import { COLORS } from "@/constants/colors";
import { useSettingsStore } from "@/store/settingsStore";

export default function NameStep() {
  const userName = useSettingsStore((s) => s.userName);
  const setUserName = useSettingsStore((s) => s.setUserName);
  const [text, setText] = useState(userName);

  const canContinue = text.trim().length > 0;

  const onContinue = () => {
    if (!canContinue) return;
    setUserName(text);
    // Focus step bypassed for v1.0 release. To restore, see restore.md
    router.push("/(onboarding)/paywall");
  };

  return (
    <OnboardingShell
      onBack={() => {
        setUserName(text);
        router.back();
      }}
      title="What's your name?"
      subtitle={`Add your name to your ${BRANDING.appName} to make it yours!`}
      hero={
        // A lightweight stand-in for the magnifier illustration in IMG_9560 — the
        // exact glassmorphic lens effect isn't worth a bespoke asset for v1.
        <View
          style={{
            width: 220,
            height: 140,
            borderRadius: 16,
            backgroundColor: COLORS.purple400,
            padding: 16,
          }}
        >
          <View
            style={{
              height: 28,
              borderRadius: 999,
              backgroundColor: "#FFFFFF",
              marginBottom: 8,
              justifyContent: "center",
              paddingHorizontal: 12,
            }}
          >
            <Text style={{ fontSize: 13, fontWeight: "700", color: COLORS.purple600 }}>
              {BRANDING.appName}
            </Text>
          </View>
          <Text style={{ color: "#FFFFFF", fontSize: 13, marginBottom: 4 }}>
            Summer Vibes 🌴
          </Text>
          <Text style={{ color: "rgba(255,255,255,0.8)", fontSize: 13 }}>
            Chill Rap 🎶
          </Text>
        </View>
      }
      control={
        <View>
          <Text style={{ fontSize: 17, color: COLORS.ink900, marginBottom: 8 }}>
            What's your name?
          </Text>
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder="e.g Alex"
            autoFocus
            autoCapitalize="words"
            returnKeyType="done"
            maxLength={24}
            onSubmitEditing={onContinue}
            style={{
              height: 56,
              borderRadius: 12,
              backgroundColor: "#FFFFFF",
              paddingHorizontal: 16,
              fontSize: 17,
            }}
            accessibilityLabel="Your name"
          />
        </View>
      }
      hint={`You can change or customize your ${BRANDING.appName} name in the settings page.`}
      ctaLabel="Save change"
      ctaDisabled={!canContinue}
      onCta={onContinue}
    />
  );
}
