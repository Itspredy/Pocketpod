import { Pressable, Text, View } from "react-native";

type Props = {
  onFocus: () => void;
  onAddSongs: () => void;
  onMore: () => void;
};

function Pill({
  label,
  onPress,
  align = "center",
}: {
  label: string;
  onPress: () => void;
  align?: "start" | "center" | "end";
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={{
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 999,
        alignSelf: align === "start" ? "flex-start" : align === "end" ? "flex-end" : "center",
      }}
    >
      <Text style={{ fontSize: 13, fontWeight: "600", color: "#000000" }}>{label}</Text>
    </Pressable>
  );
}

/** The Focus / + Add / ⋯ row under the display — see function.md §3.7. */
export default function PodActionRow({ onFocus, onAddSongs, onMore }: Props) {
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "flex-end",
        paddingHorizontal: 4,
      }}
    >
      {/* Focus Mode hidden for v1.0 launch. To re-enable, see restore.md */}
      {/* <Pill label="Focus" onPress={onFocus} align="start" /> */}
      <View
        style={{
          flexDirection: "row",
          backgroundColor: "#FFFFFF",
          borderRadius: 999,
          padding: 4,
          gap: 4,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.08,
          shadowRadius: 6,
          elevation: 2,
        }}
      >
        <Pill label="+ Add" onPress={onAddSongs} />
        <Pill label="···" onPress={onMore} />
      </View>
    </View>
  );
}
