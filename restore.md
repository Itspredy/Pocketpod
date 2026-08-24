# 🔄 Restoring Focus Mode in V1

This document provides step-by-step instructions for restoring the **Focus Mode** feature in **V1** after Apple approves your `FamilyControls` (Screen Time API) entitlement.

---

## 📌 Background

For the **v1.0** App Store release, Focus Mode UI buttons and onboarding steps were hidden to avoid App Store Connect build rejections due to unapproved Apple FamilyControls entitlements. 

All underlying Focus Mode source code, capability adapters, types, and modal screens remain **100% preserved in the repository**:
- [`src/capabilities/focus.ts`](file:///d:/Music%20app/V1/src/capabilities/focus.ts)
- [`src/app/focus-mode.tsx`](file:///d:/Music%20app/V1/src/app/focus-mode.tsx)
- [`src/app/(onboarding)/focus.tsx`](file:///d:/Music%20app/V1/src/app/%28onboarding%29/focus.tsx)

---

## 🛠️ Step-by-Step Restoration Guide

### Step 1: Re-enable Focus Button under the iPod Display

In [`src/components/PodActionRow.tsx`](file:///d:/Music%20app/V1/src/components/PodActionRow.tsx):

1. Change `justifyContent: "flex-end"` back to `justifyContent: "space-between"`.
2. Uncomment the `<Pill label="Focus" ... />` component.

```tsx
export default function PodActionRow({ onFocus, onAddSongs, onMore }: Props) {
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 4,
      }}
    >
      <Pill label="Focus" onPress={onFocus} align="start" />
      <View style={{ flexDirection: "row", gap: 8 }}>
        <Pill label="+ Add" onPress={onAddSongs} />
        <Pill label="···" onPress={onMore} />
      </View>
    </View>
  );
}
```

---

### Step 2: Re-enable Focus Step in Onboarding

In [`src/app/(onboarding)/name.tsx`](file:///d:/Music%20app/V1/src/app/%28onboarding%29/name.tsx#L19):

Change line 19 back to route to the `focus` step instead of `paywall`:

```diff
  const onContinue = () => {
    if (!canContinue) return;
    setUserName(text);
-   router.push("/(onboarding)/paywall");
+   router.push("/(onboarding)/focus");
  };
```

---

### Step 3: Connect Native Screen Time Adapter (When Entitled)

When building with native device entitlements on macOS:

1. Update [`src/capabilities/focus.ts`](file:///d:/Music%20app/V1/src/capabilities/focus.ts):
   - Set `isFocusModeAvailable()` to return `Platform.OS === "ios"`.
   - Call native `AuthorizationCenter.shared.requestAuthorization` in `requestFocusAuthorization()`.
