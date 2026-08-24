import { Text, View } from "react-native";

import { COLORS } from "@/constants/colors";

type Props = { text: string };

/** The "✏️ You can change this in settings anytime" pill — design.md §5. */
export default function HintPill({ text }: Props) {
  return (
    <View
      style={{
        minHeight: 64,
        borderRadius: 16,
        backgroundColor: COLORS.bgCard,
        paddingHorizontal: 16,
        paddingVertical: 12,
        flexDirection: "row",
        alignItems: "center",
      }}
    >
      <Text style={{ fontSize: 18, marginRight: 12 }}>✏️</Text>
      <Text style={{ flex: 1, fontSize: 14, color: COLORS.ink400, lineHeight: 19 }}>
        {text}
      </Text>
    </View>
  );
}
