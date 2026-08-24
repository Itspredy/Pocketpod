import { hasPremiumEntitlement } from "@/capabilities/purchases";
import { useLibraryStore } from "@/store/libraryStore";
import { FREE_SONG_LIMIT } from "@/constants/branding";

/**
 * Whether the free-tier song cap has been reached. A soft gate, not a hard block —
 * see function.md §7: free tier caps at 20 songs; premium removes the cap.
 */
export function usePremium() {
  const songCount = useLibraryStore((s) => s.songs.length);
  const isPremium = hasPremiumEntitlement();

  return {
    isPremium,
    remainingFreeSongs: isPremium
      ? Infinity
      : Math.max(0, FREE_SONG_LIMIT - songCount),
    hasReachedFreeLimit: !isPremium && songCount >= FREE_SONG_LIMIT,
  };
}
