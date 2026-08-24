import { ActivityIndicator, Pressable, Text } from "react-native";

import { COLORS } from "@/constants/colors";

type Props = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
};

/** The dark, fully-rounded CTA used on every onboarding step — design.md §5. */
export default function PrimaryButton({ label, onPress, disabled, loading }: Props) {
  const inactive = disabled || loading;
  return (
    <Pressable
      onPress={onPress}
      disabled={inactive}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: inactive }}
      style={{
        height: 56,
        borderRadius: 28,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: inactive ? COLORS.inkDisabled : COLORS.ink700,
      }}
    >
      {loading ? (
        <ActivityIndicator color="#FFFFFF" />
      ) : (
        <Text style={{ fontSize: 17, fontWeight: "700", color: "#FFFFFF" }}>
          {label}
        </Text>
      )}
    </Pressable>
  );
}
