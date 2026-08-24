import { Stack } from "expo-router";

// See design.md §10: Native Tabs were evaluated for this group and deliberately not
// used — a permanently-hidden native tab bar buys nothing here and this project's
// primary test surface is Expo web, where that experimental surface has no payoff.
export default function AppLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
