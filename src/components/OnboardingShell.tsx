import type { ReactNode } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import AmbientGlow from "@/components/AmbientGlow";
import HintPill from "@/components/HintPill";
import PrimaryButton from "@/components/PrimaryButton";
import { COLORS } from "@/constants/colors";

type Props = {
  title: string;
  subtitle: string;
  hero: ReactNode;
  /** Rendered between the hero and the hint — pickers, inputs, swatch rows. */
  control?: ReactNode;
  hint?: string;
  ctaLabel: string;
  onCta: () => void;
  onBack?: () => void;
  ctaDisabled?: boolean;
  ctaLoading?: boolean;
  showGlow?: boolean;
};

/**
 * Shared shell for onboarding steps 1–6 — title/subtitle/hero/control/hint/CTA, per
 * onboarding.md §2. Step 7 (paywall) has its own layout and does not use this.
 */
export default function OnboardingShell({
  title,
  subtitle,
  hero,
  control,
  hint,
  ctaLabel,
  onCta,
  onBack,
  ctaDisabled,
  ctaLoading,
  showGlow = true,
}: Props) {
  const insets = useSafeAreaInsets();

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: COLORS.bgBase }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      {onBack ? (
        <View style={{ paddingTop: insets.top + 8, paddingHorizontal: 16 }}>
          <Pressable
            onPress={onBack}
            accessibilityRole="button"
            accessibilityLabel="Go back to previous onboarding step"
            hitSlop={8}
            style={({ pressed }) => ({
              alignSelf: "flex-start",
              minHeight: 44,
              minWidth: 44,
              flexDirection: "row",
              alignItems: "center",
              gap: 6,
              paddingHorizontal: 8,
              opacity: pressed ? 0.5 : 1,
            })}
          >
            <Text style={{ fontSize: 30, lineHeight: 34, color: COLORS.ink900 }}>
              {"‹"}
            </Text>
            <Text style={{ fontSize: 17, color: COLORS.ink900 }}>Back</Text>
          </Pressable>
        </View>
      ) : null}
      {/*
        flex:1 alone is not enough on web: a flex item's default min-height is
        `auto`, meaning CSS still lets it grow past its allocated space to fit tall
        content instead of clipping/scrolling internally — the classic nested-
        flex-scroll-area gotcha. minHeight:0 is what actually allows the ScrollView
        to be confined to the space above the fixed hint+CTA footer. Without it, tall
        content (like the HSV picker, hero pod preview, etc.) renders past its own
        bounds and paints UNDER the footer, which — despite being visually behind —
        still sits on top for hit-testing purposes and silently swallows every tap
        meant for whatever is underneath it. Confirmed by hit-testing: taps on the
        picker were resolving to the HintPill until this was added.
      */}
      <ScrollView
        style={{ flex: 1, minHeight: 0 }}
        contentContainerStyle={{ flexGrow: 1, paddingTop: onBack ? 8 : insets.top + 8 }}
        keyboardShouldPersistTaps="handled"
      >
        <View style={{ paddingHorizontal: 24 }}>
          <Text
            style={{
              fontSize: 34,
              fontWeight: "800",
              color: COLORS.ink900,
              textAlign: "center",
              letterSpacing: -0.5,
            }}
          >
            {title}
          </Text>
          <Text
            style={{
              marginTop: 8,
              fontSize: 17,
              color: COLORS.ink500,
              textAlign: "center",
              lineHeight: 22,
            }}
          >
            {subtitle}
          </Text>
        </View>

        {/*
          No flex:1 here — this View lives inside a ScrollView's *content*, where
          "grow to fill remaining space" is not a coherent instruction (there is no
          bounded remaining space to fill, only however much the scrollable content
          totals). The combination of that with an oversized hero was exactly what
          produced the picker rendering outside the ScrollView's own clipped box
          while measuring correctly under getBoundingClientRect() — see the
          `minHeight:0` note on the ScrollView above for the sibling half of this.
        */}
        <View
          style={{
            marginTop: 32,
            alignItems: "center",
            justifyContent: "center",
            minHeight: 240,
          }}
        >
          {showGlow ? <AmbientGlow /> : null}
          {hero}
        </View>

        {control ? <View style={{ paddingHorizontal: 24 }}>{control}</View> : null}
      </ScrollView>

      <View
        style={{
          paddingHorizontal: 24,
          paddingBottom: insets.bottom + 16,
          paddingTop: 16,
          gap: 12,
        }}
      >
        {hint ? <HintPill text={hint} /> : null}
        <PrimaryButton
          label={ctaLabel}
          onPress={onCta}
          disabled={ctaDisabled}
          loading={ctaLoading}
        />
      </View>
    </KeyboardAvoidingView>
  );
}
