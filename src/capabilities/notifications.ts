import { Platform } from "react-native";
import * as Notifications from "expo-notifications";
import type { CustomerInfo } from "react-native-purchases";

import { ENTITLEMENT_ID } from "@/capabilities/purchases";
import { BRANDING } from "@/constants/branding";

/** Fixed so re-scheduling always replaces the same slot instead of stacking duplicates. */
const TRIAL_REMINDER_ID = "trial-ending-reminder";

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

/** No web implementation of local notifications via this API. */
function supported() {
  return Platform.OS !== "web";
}

export async function requestNotificationPermission(): Promise<boolean> {
  if (!supported()) return false;
  const { status } = await Notifications.requestPermissionsAsync();
  return status === "granted";
}

/**
 * Keeps the "trial ends tomorrow" reminder in sync with whatever RevenueCat's
 * customer info currently says. Called on every customer-info update (see
 * purchasesStore.ts), so a trial starting, converting, or being cancelled all
 * schedule/cancel the reminder automatically — nothing about this depends on the
 * trial being any particular length; it always fires 1 day before the entitlement's
 * actual `expirationDate`, whatever that turns out to be.
 */
export async function syncTrialReminder(info: CustomerInfo | null): Promise<void> {
  if (!supported()) return;

  const entitlement = info?.entitlements.active[ENTITLEMENT_ID];
  const inTrial = entitlement?.periodType === "TRIAL" && !!entitlement.expirationDate;

  // Cancelling a non-existent id is a harmless no-op — always clear first so a
  // trial that converts/cancels/re-trials never ends up with a stale reminder.
  await Notifications.cancelScheduledNotificationAsync(TRIAL_REMINDER_ID).catch(() => {});

  if (!inTrial) return;

  const { status } = await Notifications.getPermissionsAsync();
  if (status !== "granted") return;

  const expiresAt = new Date(entitlement!.expirationDate!).getTime();
  const reminderAt = expiresAt - ONE_DAY_MS;
  if (reminderAt <= Date.now()) return; // less than a day left — too late to remind

  await Notifications.scheduleNotificationAsync({
    identifier: TRIAL_REMINDER_ID,
    content: {
      title: "Your trial ends tomorrow",
      body: `Your ${BRANDING.appName} trial wraps up tomorrow. Manage it any time in Settings.`,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: new Date(reminderAt),
    },
  });
}
