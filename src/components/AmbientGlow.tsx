import { View } from "react-native";

import { COLORS } from "@/constants/colors";

/** The soft lilac wash behind onboarding heroes — design.md §5. */
export default function AmbientGlow() {
  return (
    <View
      pointerEvents="none"
      style={{
        position: "absolute",
        top: "20%",
        left: "50%",
        width: 520,
        height: 520,
        marginLeft: -260,
        marginTop: -260,
        borderRadius: 260,
        backgroundColor: COLORS.purple200,
        opacity: 0.45,
      }}
    />
  );
}
