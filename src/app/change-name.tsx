import { router } from "expo-router";
import { useState } from "react";
import { Text, TextInput, View } from "react-native";

import SheetShell from "@/components/SheetShell";
import { COLORS } from "@/constants/colors";
import { useSettingsStore } from "@/store/settingsStore";

export default function ChangeNameSheet() {
  const userName = useSettingsStore((s) => s.userName);
  const setUserName = useSettingsStore((s) => s.setUserName);
  const [staged, setStaged] = useState(userName);

  return (
    <SheetShell
      title="Change Name"
      onClose={() => router.back()}
      onSave={() => {
        setUserName(staged);
        router.back();
      }}
    >
      <View>
        <Text style={{ fontSize: 15, color: COLORS.ink500, marginBottom: 8 }}>
          What's your name?
        </Text>
        <TextInput
          value={staged}
          onChangeText={setStaged}
          placeholder="e.g Alex"
          autoCapitalize="words"
          maxLength={24}
          style={{
            height: 56,
            borderRadius: 12,
            backgroundColor: "#FFFFFF",
            paddingHorizontal: 16,
            fontSize: 17,
          }}
          accessibilityLabel="Your name"
        />
      </View>
    </SheetShell>
  );
}
