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
  // Downloading first makes native playback deterministic for picker-provided
  // local files. In particular, iOS no longer has to begin playback while the
  // AVPlayer item is still resolving the copied Documents URI.
  const player = useAudioPlayer(source, { downloadFirst: true, updateInterval: 250 });
  const status = useAudioPlayerStatus(player);
  const lastIntent = useRef<boolean | null>(null);

  // Reset the intent guard before the play/pause effect runs for a new track.
  // Previously this effect came afterwards, so changing tracks while already
  // playing could leave lastIntent=true and silently skip player.play().
  const sourceKey = song?.fileUri ?? null;
  const lastSourceKey = useRef<string | null>(null);
  useEffect(() => {
    if (sourceKey !== lastSourceKey.current) {
      lastSourceKey.current = sourceKey;
      lastIntent.current = null;
      usePlayerStore.getState().setPosition(0);
    }
  }, [sourceKey]);

  // Avoid re-issuing play()/pause() every render — only act when the *intent*
  // (isPlaying) actually changes. On native, wait for the copied file to finish
  // loading first; issuing play against an unresolved AVPlayer item can otherwise
  // leave Now Playing permanently at 0:00.
  useEffect(() => {
    if (!source) return;
    if (!status?.isLoaded) return;
    if (lastIntent.current === isPlaying) return;
    lastIntent.current = isPlaying;
    if (isPlaying) player.play();
    else player.pause();
  }, [isPlaying, source, player, status?.isLoaded]);

  // A seek is a one-shot request from the store (⏮ restart, scrub, track-end reset).
  // Consuming it immediately prevents re-seeking on every unrelated render.
  useEffect(() => {
    if (pendingSeekMs === null || !source) return;
    player.seekTo(pendingSeekMs / 1000);
    usePlayerStore.getState().consumeSeek();
  }, [pendingSeekMs, source, player]);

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
