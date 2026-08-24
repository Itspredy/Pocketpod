import { router } from "expo-router";
import { Linking, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BRANDING } from "@/constants/branding";
import { COLORS } from "@/constants/colors";
import { usePurchasesStore } from "@/store/purchasesStore";

/**
 * Apple's canonical subscription-management page — only used as a fallback for
 * when RevenueCat hasn't resolved a customer-specific `managementURL` yet (e.g. no
 * network, or no active subscription). `managementURL` is the recommended source
 * (RevenueCat docs) since it points at the exact right destination per platform/
 * customer rather than a hardcoded one.
 */
const FALLBACK_MANAGE_URL = "https://apps.apple.com/account/subscriptions";

export default function ManagePlanSheet() {
  const insets = useSafeAreaInsets();
  const managementURL = usePurchasesStore((s) => s.customerInfo?.managementURL);

  const onCancel = () => {
    Linking.openURL(managementURL ?? FALLBACK_MANAGE_URL);
  };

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
        <Text style={{ fontSize: 20, fontWeight: "800" }}>Manage Plan</Text>
        <Pressable onPress={() => router.back()} accessibilityLabel="Close" hitSlop={12}>
          <Text style={{ fontSize: 20, color: COLORS.ink500 }}>✕</Text>
        </Pressable>
      </View>

      <View style={{ padding: 16 }}>
        <Text style={{ fontSize: 14, color: COLORS.ink500, lineHeight: 20 }}>
          Your {BRANDING.appName} plan and free trial are managed through your Apple ID, not
          directly in the app. Use the button below to view your current plan, switch plans, or
          cancel at any time — changes take effect through Apple, and any active trial or billing
          period is honored until it ends.
        </Text>

        <Pressable
          onPress={onCancel}
          accessibilityRole="button"
          accessibilityLabel="Cancel Subscription"
          style={{
            marginTop: 24,
            borderRadius: 12,
            paddingVertical: 14,
            alignItems: "center",
            backgroundColor: COLORS.bgField,
            borderWidth: 1,
            borderColor: COLORS.hairline,
          }}
        >
          <Text style={{ fontSize: 15, fontWeight: "700", color: "#D40B30" }}>
            Cancel Subscription
          </Text>
        </Pressable>
      </View>
    </View>
  );
}
