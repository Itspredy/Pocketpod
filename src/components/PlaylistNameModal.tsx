import { useEffect, useState } from "react";
import { Modal, Pressable, Text, TextInput, View } from "react-native";

import { COLORS } from "@/constants/colors";

type Props = {
  visible: boolean;
  title: string;
  initialValue?: string;
  confirmLabel?: string;
  onCancel: () => void;
  onSubmit: (name: string) => void;
};

/**
 * Shared by the pod's Playlists screen (create/rename) and Add Songs (create). A
 * plain RN `Modal` rather than a router route — this needs to open from deep inside
 * the pod's inner nav stack, which is not expo-router (see plan.md §2.2), and from a
 * router screen, so it has to work either way.
 */
export default function PlaylistNameModal({
  visible,
  title,
  initialValue = "",
  confirmLabel = "Save",
  onCancel,
  onSubmit,
}: Props) {
  const [value, setValue] = useState(initialValue);

  // Re-seed whenever the modal opens (or targets a different playlist to rename) —
  // otherwise a second open reuses whatever was left typed from the last one.
  useEffect(() => {
    if (visible) setValue(initialValue);
  }, [visible, initialValue]);

  const submit = () => {
    const trimmed = value.trim();
    if (trimmed) onSubmit(trimmed);
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View
        style={{
          flex: 1,
          backgroundColor: "rgba(0,0,0,0.45)",
          alignItems: "center",
          justifyContent: "center",
          padding: 24,
        }}
      >
        <View
          style={{
            width: "100%",
            maxWidth: 340,
            backgroundColor: COLORS.bgBase,
            borderRadius: 16,
            padding: 20,
          }}
        >
          <Text style={{ fontSize: 17, fontWeight: "800", marginBottom: 12 }}>
            {title}
          </Text>
          <TextInput
            value={value}
            onChangeText={setValue}
            placeholder="Playlist name"
            autoFocus
            maxLength={60}
            onSubmitEditing={submit}
            returnKeyType="done"
            style={{
              height: 48,
              borderRadius: 10,
              backgroundColor: COLORS.bgField,
              paddingHorizontal: 14,
              fontSize: 16,
            }}
            accessibilityLabel="Playlist name"
          />
          <View style={{ flexDirection: "row", gap: 10, marginTop: 16 }}>
            <Pressable
              onPress={onCancel}
              accessibilityRole="button"
              accessibilityLabel="Cancel"
              style={{
                flex: 1,
                height: 48,
                borderRadius: 24,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: "rgba(0,0,0,0.06)",
              }}
            >
              <Text style={{ fontSize: 15, fontWeight: "700", color: COLORS.ink700 }}>
                Cancel
              </Text>
            </Pressable>
            <Pressable
              onPress={submit}
              disabled={!value.trim()}
              accessibilityRole="button"
              accessibilityLabel={confirmLabel}
              style={{
                flex: 1,
                height: 48,
                borderRadius: 24,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: value.trim() ? COLORS.ink700 : COLORS.inkDisabled,
              }}
            >
              <Text style={{ fontSize: 15, fontWeight: "700", color: "#FFFFFF" }}>
                {confirmLabel}
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}
