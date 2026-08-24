import { router } from "expo-router";
import { useState } from "react";
import { View } from "react-native";

import PodDisplay from "@/components/pod/PodDisplay";
import WallpaperPicker from "@/components/pickers/WallpaperPicker";
import SheetShell from "@/components/SheetShell";
import { useSettingsStore } from "@/store/settingsStore";
import type { Wallpaper } from "@/types";

export default function ChooseWallpaperSheet() {
  const wallpaper = useSettingsStore((s) => s.wallpaper);
  const setWallpaper = useSettingsStore((s) => s.setWallpaper);
  const [staged, setStaged] = useState<Wallpaper>(wallpaper);

  return (
    <SheetShell
      title="Choose Wallpaper"
      onClose={() => router.back()}
      onSave={() => {
        setWallpaper(staged);
        router.back();
      }}
    >
      <View style={{ alignItems: "center", marginBottom: 16 }}>
        <View style={{ width: 200, height: 200 * 1.32 }}>
          <PodDisplay bodyWidth={200 / (1 - 0.065 * 2)} wallpaper={staged} />
        </View>
      </View>
      <WallpaperPicker value={staged} onChange={setStaged} />
    </SheetShell>
  );
}
