import type { ReactNode } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import PrimaryButton from "@/components/PrimaryButton";
import { COLORS } from "@/constants/colors";

type Props = {
  title: string;
  onClose: () => void;
  onSave: () => void;
  children: ReactNode;
};

/**
 * The modal-sheet shell used to re-enter a picker from Settings — title + ✕ + Save,
 * matching video frames 013–021. Unlike onboarding's shell, changes here are staged
 * locally by the screen and only committed to the store when Save is pressed; ✕
 * discards. See onboarding.md §5 for why that distinction matters.
 */
export default function SheetShell({ title, onClose, onSave, children }: Props) {
  const insets = useSafeAreaInsets();

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.bgBase, paddingTop: insets.top }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          paddingHorizontal: 16,
          paddingVertical: 12,
        }}
      >
        <Text style={{ fontSize: 20, fontWeight: "800" }}>{title}</Text>
        <Pressable onPress={onClose} accessibilityLabel="Close" hitSlop={12}>
          <Text style={{ fontSize: 20, color: COLORS.ink500 }}>✕</Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, flexGrow: 1 }}>
        {children}
      </ScrollView>

      <View style={{ padding: 16, paddingBottom: insets.bottom + 16 }}>
        <PrimaryButton label="Save" onPress={onSave} />
      </View>
    </View>
  );
}
