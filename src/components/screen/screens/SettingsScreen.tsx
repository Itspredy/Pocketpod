import ScreenList, { type ScreenListItem } from "@/components/screen/ScreenList";

export const SETTINGS_ITEMS: { key: string; label: string }[] = [
  { key: "wallpaper", label: "Wallpaper" },
  { key: "bodyColor", label: "Change Background Color" },
  { key: "wheelColor", label: "Change Wheel Color" },
  { key: "haptics", label: "Haptics" },
  { key: "name", label: "Change Name" },
  { key: "restore", label: "Restore Purchases" },
  { key: "manageSubscription", label: "Manage Subscription" },
  { key: "managePlan", label: "Manage Plan" },
  { key: "about", label: "About" },
];

type Props = {
  selectedIndex: number;
  onSelect: (index: number) => void;
  onActivate: (index: number) => void;
  hapticsEnabled: boolean;
};

export default function SettingsScreen({
  selectedIndex,
  onSelect,
  onActivate,
  hapticsEnabled,
}: Props) {
  const items: ScreenListItem[] = SETTINGS_ITEMS.map((s) => ({
    key: s.key,
    label: s.label,
    detail: s.key === "haptics" ? (hapticsEnabled ? "On" : "Off") : undefined,
  }));

  return (
    <ScreenList
      items={items}
      selectedIndex={selectedIndex}
      onSelect={onSelect}
      onActivate={onActivate}
    />
  );
}
