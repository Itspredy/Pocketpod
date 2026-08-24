import { Modal, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type RowProps = {
  icon: string;
  label: string;
  onPress?: () => void;
  disabled?: boolean;
  badge?: string;
};

function Row({ icon, label, onPress, disabled, badge }: RowProps) {
  return (
    <Pressable
      onPress={disabled ? undefined : onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      style={{
        flexDirection: "row",
        alignItems: "center",
        height: 56,
        borderRadius: 14,
        paddingHorizontal: 14,
        marginBottom: 10,
        backgroundColor: disabled ? "#3A3A3C" : "#1C1C1E",
        opacity: disabled ? 0.6 : 1,
      }}
    >
      <View
        style={{
          width: 30,
          height: 30,
          borderRadius: 8,
          backgroundColor: "rgba(255,255,255,0.12)",
          alignItems: "center",
          justifyContent: "center",
          marginRight: 12,
        }}
      >
        <Text style={{ fontSize: 15 }}>{icon}</Text>
      </View>
      <Text style={{ flex: 1, fontSize: 15, fontWeight: "700", color: "#FFFFFF" }}>
        {label}
      </Text>
      {badge ? (
        <View
          style={{
            paddingHorizontal: 10,
            paddingVertical: 4,
            borderRadius: 999,
            backgroundColor: "rgba(255,255,255,0.15)",
          }}
        >
          <Text style={{ fontSize: 11, fontWeight: "600", color: "rgba(255,255,255,0.8)" }}>
            {badge}
          </Text>
        </View>
      ) : (
        <Text style={{ fontSize: 16, color: "rgba(255,255,255,0.4)" }}>›</Text>
      )}
    </Pressable>
  );
}

type Props = {
  visible: boolean;
  onClose: () => void;
  onCreatePlaylist: () => void;
  onAddSong: () => void;
};

/** The "+ Add" bottom sheet — create a playlist, add songs, or (later) Spotify. */
export default function AddSheet({ visible, onClose, onCreatePlaylist, onAddSong }: Props) {
  const insets = useSafeAreaInsets();

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable
        style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.4)", justifyContent: "flex-end" }}
        onPress={onClose}
      >
        <Pressable
          onPress={(e) => e.stopPropagation()}
          style={{
            backgroundColor: "#F2F2F2",
            borderTopLeftRadius: 24,
            borderTopRightRadius: 24,
            paddingHorizontal: 16,
            paddingTop: 10,
            paddingBottom: insets.bottom + 16,
          }}
        >
          <View
            style={{
              width: 36,
              height: 4,
              borderRadius: 2,
              backgroundColor: "#D1D1D6",
              alignSelf: "center",
              marginBottom: 14,
            }}
          />
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: 4,
            }}
          >
            <Text style={{ fontSize: 22, fontWeight: "800" }}>Add</Text>
            <Pressable
              onPress={onClose}
              accessibilityLabel="Close"
              hitSlop={12}
              style={{
                width: 28,
                height: 28,
                borderRadius: 14,
                backgroundColor: "rgba(0,0,0,0.06)",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text style={{ fontSize: 14, color: "#5A5A5A" }}>✕</Text>
            </Pressable>
          </View>
          <Text style={{ fontSize: 13, color: "#8E8E93", marginBottom: 16 }}>
            What would you like to add?
          </Text>

          <Row icon="＋" label="Create Playlist" onPress={onCreatePlaylist} />
          <Row icon="🎵" label="Add Song" onPress={onAddSong} />
          <Row icon="≡" label="Connect Spotify" disabled badge="Coming soon" />
        </Pressable>
      </Pressable>
    </Modal>
  );
}
