import * as ImagePicker from "expo-image-picker";
import { LinearGradient } from "expo-linear-gradient";
import { Image } from "expo-image";
import { Pressable, ScrollView, Text, View } from "react-native";

import { COLORS } from "@/constants/colors";
import { WALLPAPER_PRESETS } from "@/constants/wallpapers";
import type { Wallpaper } from "@/types";

type Props = {
  value: Wallpaper;
  onChange: (w: Wallpaper) => void;
};

/** Preset grid + "Choose from photos" — onboarding.md step 3. */
export default function WallpaperPicker({ value, onChange }: Props) {
  const pickFromPhotos = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) return;

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 0.85,
    });
    if (result.canceled || !result.assets[0]) return;
    onChange({ kind: "photo", uri: result.assets[0].uri });
  };

  return (
    <View>
      <Text style={{ fontSize: 15, color: COLORS.ink500, marginBottom: 8 }}>
        Select Wallpaper
      </Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 10, paddingBottom: 4 }}
      >
        {WALLPAPER_PRESETS.map((preset) => {
          const selected = value.kind === "preset" && value.id === preset.id;
          return (
            <Pressable
              key={preset.id}
              onPress={() => onChange({ kind: "preset", id: preset.id })}
              accessibilityRole="button"
              accessibilityLabel={preset.label}
              style={{ width: 64, height: 64, borderRadius: 12, overflow: "hidden" }}
            >
              <LinearGradient colors={preset.colors} style={{ flex: 1 }} />
              {selected ? (
                <View
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: "rgba(0,0,0,0.15)",
                  }}
                >
                  <View
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: 14,
                      backgroundColor: "#1C1C1E",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Text style={{ color: "#FFFFFF", fontSize: 14 }}>✓</Text>
                  </View>
                </View>
              ) : null}
            </Pressable>
          );
        })}
        {value.kind === "photo" ? (
          <View style={{ width: 64, height: 64, borderRadius: 12, overflow: "hidden" }}>
            <Image source={{ uri: value.uri }} style={{ flex: 1 }} contentFit="cover" />
          </View>
        ) : null}
      </ScrollView>

      <Pressable
        onPress={pickFromPhotos}
        style={{
          height: 56,
          borderRadius: 12,
          borderWidth: 1,
          borderColor: COLORS.hairline,
          alignItems: "center",
          justifyContent: "center",
          marginTop: 12,
          flexDirection: "row",
        }}
      >
        <Text style={{ fontSize: 15, fontWeight: "600", color: COLORS.ink700 }}>
          🖼  Choose wallpaper from photos
        </Text>
      </Pressable>
    </View>
  );
}
