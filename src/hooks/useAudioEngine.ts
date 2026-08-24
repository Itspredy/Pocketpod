import { useAudioPlayer, useAudioPlayerStatus } from "expo-audio";
import { useEffect, useMemo, useRef } from "react";

import { useLibraryStore } from "@/store/libraryStore";
import { usePlayerStore, selectCurrentSongId } from "@/store/playerStore";

/**
 * Bridges `playerStore` (what should be playing) to a live `expo-audio` player
 * (what is actually making sound). One direction of truth: the store decides, this
 * hook makes it so, and status flowing back from the player updates the store.
 *
 * Mounted once near the root — see plan.md's audio session note in function.md §2.3.
 */
export function useAudioEngine() {
  const currentSongId = usePlayerStore(selectCurrentSongId);
  const song = useLibraryStore((s) => s.songs.find((x) => x.id === currentSongId));
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const pendingSeekMs = usePlayerStore((s) => s.pendingSeekMs);

  // Memoized on the URI, not recreated as a fresh object every render — expo-audio
  // treats a new source object as a new track to load, so an unmemoized literal
  // here would reload (and restart) the audio on every unrelated re-render.
  const fileUri = song?.fileUri ?? null;
  const source = useMemo(() => (fileUri ? { uri: fileUri } : null), [fileUri]);
  const player = useAudioPlayer(source);
  const status = useAudioPlayerStatus(player);

  // Avoid re-issuing play()/pause() every render — only act when the *intent*
  // (isPlaying) actually changes, or expo-audio logs a warning storm on some
  // platforms for redundant calls.
  const lastIntent = useRef<boolean | null>(null);
  useEffect(() => {
    if (!source) return;
    if (lastIntent.current === isPlaying) return;
    lastIntent.current = isPlaying;
    if (isPlaying) player.play();
    else player.pause();
  }, [isPlaying, source, player]);

  // A seek is a one-shot request from the store (⏮ restart, scrub, track-end reset).
  // Consuming it immediately prevents re-seeking on every unrelated render.
  useEffect(() => {
    if (pendingSeekMs === null || !source) return;
    player.seekTo(pendingSeekMs / 1000);
    usePlayerStore.getState().consumeSeek();
  }, [pendingSeekMs, source, player]);

  // Reset the "have we issued play() yet" guard whenever the track itself changes,
  // otherwise a same-intent (isPlaying already true) skip would leave the new
  // source paused.
  const sourceKey = song?.fileUri ?? null;
  const lastSourceKey = useRef<string | null>(null);
  useEffect(() => {
    if (sourceKey !== lastSourceKey.current) {
      lastSourceKey.current = sourceKey;
      lastIntent.current = null;
    }
  }, [sourceKey]);

  // Lock-screen / Control Center metadata is not automatic in expo-audio (SDK 57) —
  // it only shows up once a player is explicitly marked active with metadata. Guarded
  // by a feature check since react-native-web's expo-audio shim doesn't implement it.
  useEffect(() => {
    if (typeof player.setActiveForLockScreen !== "function") return;
    if (!song) {
      player.setActiveForLockScreen(false);
      return;
    }
    player.setActiveForLockScreen(true, {
      title: song.title,
      artist: song.artist,
      ...(song.album ? { albumTitle: song.album } : {}),
      ...(song.artworkUri ? { artworkUrl: song.artworkUri } : {}),
    });
  }, [song, player]);

  // Status flows back to the store: position for the progress bar, duration once
  // known (a song imported before its metadata finished probing may have 0), and
  // end-of-track advances the queue.
  useEffect(() => {
    if (!status) return;
    usePlayerStore.getState().setPosition(status.currentTime * 1000);
    if (status.duration > 0) {
      usePlayerStore.getState().setDuration(status.duration * 1000);
    }
    if (status.didJustFinish) {
      usePlayerStore.getState().handleTrackEnd();
    }
  }, [status]);
}
