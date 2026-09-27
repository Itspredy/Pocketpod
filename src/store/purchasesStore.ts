import { Platform } from "react-native";
import { create } from "zustand";
import Purchases, { type CustomerInfo } from "react-native-purchases";

import { hasEntitlement } from "@/capabilities/purchases";
import { syncTrialReminder } from "@/capabilities/notifications";

type PurchasesState = {
  /** False until the first customer-info read (cached or network) resolves. The
   * root gate holds on a splash until this is true, same idea as settingsStore's
   * `hydrated`. */
  loaded: boolean;
  customerInfo: CustomerInfo | null;
  isPro: boolean;
};

export const usePurchasesStore = create<PurchasesState>(() => ({
  loaded: false,
  customerInfo: null,
  isPro: false,
}));

function applyCustomerInfo(info: CustomerInfo) {
  usePurchasesStore.setState({ customerInfo: info, isPro: hasEntitlement(info), loaded: true });
  // Keeps the trial-ending reminder in sync with reality on every update — a trial
  // starting, converting to paid, or being cancelled all reschedule/cancel it here,
  // not just at the one onboarding moment permission was first requested.
  syncTrialReminder(info).catch((err) => console.warn("[notifications] sync failed", err));
}

let started = false;

/** Refresh explicitly after the native paywall closes, even if no listener fired. */
export async function refreshPurchases(): Promise<void> {
  if (Platform.OS === "web") {
    usePurchasesStore.setState({ loaded: true, isPro: true });
    return;
  }
  applyCustomerInfo(await Purchases.getCustomerInfo());
}

/**
 * Attaches the CustomerInfo listener so entitlement state stays live across the
 * app (a purchase, restore, refund, or a subscription lapsing all flow through
 * this one path) instead of every call site re-checking the SDK by hand. Call once
 * after `configurePurchases()`.
 */
export function initPurchasesTracking() {
  if (started) return;
  started = true;

  // No native module on web — this project's dev/QA loop runs there, so treat web
  // as always-entitled rather than hanging the app behind a platform that can't
  // run react-native-purchases at all. Real gating only applies on iOS/Android.
  if (Platform.OS === "web") {
    usePurchasesStore.setState({ loaded: true, isPro: true });
    return;
  }

  Purchases.addCustomerInfoUpdateListener(applyCustomerInfo);
  Purchases.getCustomerInfo()
    .then(applyCustomerInfo)
    .catch((err) => {
      console.warn("[purchases] initial getCustomerInfo failed", err);
      usePurchasesStore.setState({ loaded: true });
    });
}
