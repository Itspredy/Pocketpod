import { Platform } from "react-native";
import Purchases, { LOG_LEVEL, type CustomerInfo } from "react-native-purchases";

/**
 * Must match the entitlement identifier configured in the RevenueCat dashboard
 * (Entitlements tab) — attached there to whichever products/packages should unlock
 * the app. Not derived from the app name; it's an external system's own id.
 *
 * Products configured on the dashboard side (App Store Connect + RevenueCat, mapped
 * into the default Offering as Packages): Lifetime_1, lifetime, yearly, monthly.
 * The client never references these ids directly — RevenueCatUI's paywall reads
 * whatever the current Offering exposes.
 */
export const ENTITLEMENT_ID = "rewind_pro";

const API_KEY =
  Platform.OS === "ios"
    ? process.env.EXPO_PUBLIC_RC_API_KEY_IOS
    : process.env.EXPO_PUBLIC_RC_API_KEY_ANDROID;

export type PurchaseResult = { success: true } | { success: false; reason: string };

export function hasEntitlement(info: CustomerInfo | null): boolean {
  return !!info?.entitlements.active[ENTITLEMENT_ID];
}

/**
 * Configures the RevenueCat SDK once at app start. No-ops on web — there is no web
 * implementation of `react-native-purchases`, and this app's dev/QA loop leans on
 * the web preview, so purchasesStore treats web as always-entitled instead (see
 * src/store/purchasesStore.ts) rather than hanging the whole app behind a native
 * module that can't run there.
 */
export function configurePurchases() {
  if (Platform.OS === "web") return;
  if (!API_KEY) {
    console.warn(`[purchases] no RevenueCat API key set for ${Platform.OS} — purchases disabled.`);
    return;
  }
  if (__DEV__) Purchases.setLogLevel(LOG_LEVEL.DEBUG);
  Purchases.configure({ apiKey: API_KEY });
}

export async function restorePurchases(): Promise<PurchaseResult> {
  if (Platform.OS === "web") return { success: true };
  try {
    const info = await Purchases.restorePurchases();
    return hasEntitlement(info)
      ? { success: true }
      : { success: false, reason: "No previous purchase found for this account." };
  } catch (err) {
    return { success: false, reason: err instanceof Error ? err.message : "Restore failed." };
  }
}
