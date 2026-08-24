import Constants from "expo-constants";
import { router } from "expo-router";
import { Linking, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BRANDING } from "@/constants/branding";
import { COLORS } from "@/constants/colors";

const LINKS: { label: string; url: string }[] = [
  { label: "Terms of Service", url: BRANDING.termsUrl },
  { label: "Privacy Policy", url: BRANDING.privacyUrl },
  { label: "Contact Support", url: `mailto:${BRANDING.supportEmail}` },
];

export default function AboutSheet() {
  const insets = useSafeAreaInsets();
  const version = Constants.expoConfig?.version ?? "1.0.0";

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.bgBase, paddingTop: insets.top }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          paddingHorizontal: 16,
          paddingVertical: 12,
        }}
      >
        <Text style={{ fontSize: 20, fontWeight: "800" }}>About</Text>
        <Pressable onPress={() => router.back()} accessibilityLabel="Close" hitSlop={12}>
          <Text style={{ fontSize: 20, color: COLORS.ink500 }}>✕</Text>
        </Pressable>
      </View>

      <View style={{ padding: 16 }}>
        <Text style={{ fontSize: 22, fontWeight: "800" }}>{BRANDING.appName}</Text>
        <Text style={{ fontSize: 14, color: COLORS.ink500, marginTop: 2 }}>
          Version {version}
        </Text>

        <View style={{ marginTop: 24, borderRadius: 12, overflow: "hidden" }}>
          {LINKS.map((link, i) => (
            <Pressable
              key={link.label}
              onPress={() => Linking.openURL(link.url)}
              accessibilityRole="button"
              accessibilityLabel={link.label}
              style={{
                paddingVertical: 14,
                paddingHorizontal: 16,
                backgroundColor: COLORS.bgField,
                borderTopWidth: i === 0 ? 0 : 1,
                borderTopColor: COLORS.screenDivider,
              }}
            >
              <Text style={{ fontSize: 15, color: COLORS.purple500, fontWeight: "600" }}>
                {link.label}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>
    </View>
  );
}
