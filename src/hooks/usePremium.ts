import { usePurchasesStore } from "@/store/purchasesStore";

/** Pocketpod is a hard paywall — no free tier. Reactive on RevenueCat's entitlement state. */
export function usePremium() {
  return { isPremium: usePurchasesStore((s) => s.isPro) };
}
