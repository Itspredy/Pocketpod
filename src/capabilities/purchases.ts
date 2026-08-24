/**
 * RevenueCat adapter. No StoreKit/Play Billing environment exists on this machine,
 * so this is a dev stub: `__DEV__` always grants the entitlement so the whole app is
 * exercisable without a store connection (function.md §7). Swap the body of
 * `hasPremium`/`purchaseLifetime` for real `react-native-purchases` calls when a
 * dev build with store credentials exists — the call sites elsewhere never need to
 * change, only this file.
 */
export type PurchaseResult = { success: true } | { success: false; reason: string };

export function hasPremiumEntitlement(): boolean {
  return __DEV__;
}

export async function purchaseLifetime(): Promise<PurchaseResult> {
  if (__DEV__) return { success: true };
  return { success: false, reason: "Purchases are not configured in this build." };
}

export async function restorePurchases(): Promise<PurchaseResult> {
  if (__DEV__) return { success: true };
  return { success: false, reason: "Purchases are not configured in this build." };
}

/** Display-only fallback when the real store product hasn't loaded. */
export const LIFETIME_PRICE_FALLBACK = "Lifetime access";
