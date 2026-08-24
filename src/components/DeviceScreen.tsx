import { useCallback, useMemo, useState } from "react";
import { Alert, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BRANDING } from "@/constants/branding";
import ClickWheel from "@/components/pod/ClickWheel";
import PodBody from "@/components/pod/PodBody";
import PodDisplay, { displayMetrics } from "@/components/pod/PodDisplay";
import AddSheet from "@/components/AddSheet";
import MiniPlayerBar from "@/components/MiniPlayerBar";
import PlaylistNameModal from "@/components/PlaylistNameModal";
import PodActionRow from "@/components/PodActionRow";
import ScreenChrome from "@/components/screen/ScreenChrome";
import MenuScreen, { MENU_ITEMS } from "@/components/screen/screens/MenuScreen";
import NowPlayingScreen from "@/components/screen/screens/NowPlayingScreen";
import PlaylistDetailScreen from "@/components/screen/screens/PlaylistDetailScreen";
import PlaylistsScreen from "@/components/screen/screens/PlaylistsScreen";
import SettingsScreen, { SETTINGS_ITEMS } from "@/components/screen/screens/SettingsScreen";
import SongsScreen from "@/components/screen/screens/SongsScreen";
import { tick as hapticTick } from "@/capabilities/haptics";
import {
  resolvePlaylistSongs,
  selectPlayableSongIds,
  useLibraryStore,
} from "@/store/libraryStore";
import { useDeviceNavStore, selectTopRoute } from "@/store/deviceNavStore";
import { usePlayerStore, selectCurrentSongId } from "@/store/playerStore";
import { useSettingsStore } from "@/store/settingsStore";
import type { ScreenName, WheelZone } from "@/types";

type NameModalState =
  | { mode: "create" }
  | { mode: "rename"; playlistId: string; initialValue: string }
  | { mode: "renameSong"; songId: string; initialValue: string };

type Props = {
  bodyWidth?: number;
  fullScreen?: boolean;
  onOpenFocus: () => void;
  onOpenAddSongs: () => void;
  onOpenMore: () => void;
  onOpenSettingsAction: (key: string) => void;
};

/**
 * The whole pod. Owns nothing itself — it reads the nav/library/player/settings
 * stores and routes wheel input to whichever screen is on top of the inner stack.
 * See plan.md §2.2 for why this stack is not expo-router.
 */
export default function DeviceScreen({
  bodyWidth = 300,
  fullScreen = false,
  onOpenFocus,
  onOpenAddSongs,
  onOpenMore,
  onOpenSettingsAction,
}: Props) {
  const windowDim = useWindowDimensions();
  const insets = useSafeAreaInsets();

  const width = fullScreen ? windowDim.width : bodyWidth;
  const bodyColor = useSettingsStore((s) => s.bodyColor);
  const wheelColor = useSettingsStore((s) => s.wheelColor);
  const wallpaper = useSettingsStore((s) => s.wallpaper);
  const hapticsEnabled = useSettingsStore((s) => s.hapticsEnabled);

  const songs = useLibraryStore((s) => s.songs);
  const playlists = useLibraryStore((s) => s.playlists);

  const route = useDeviceNavStore(selectTopRoute);
  const push = useDeviceNavStore((s) => s.push);
  const pop = useDeviceNavStore((s) => s.pop);
  const resetToRoot = useDeviceNavStore((s) => s.resetToRoot);
  const setSelection = useDeviceNavStore((s) => s.setSelection);

  const playFrom = usePlayerStore((s) => s.playFrom);
  const togglePlayPause = usePlayerStore((s) => s.togglePlayPause);
  const next = usePlayerStore((s) => s.next);
  const prev = usePlayerStore((s) => s.prev);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const repeat = usePlayerStore((s) => s.repeat);
  const shuffle = usePlayerStore((s) => s.shuffle);
  const positionMs = usePlayerStore((s) => s.positionMs);
  const durationMs = usePlayerStore((s) => s.durationMs);
  const cycleRepeat = usePlayerStore((s) => s.cycleRepeat);
  const toggleShuffle = usePlayerStore((s) => s.toggleShuffle);
  const seekTo = usePlayerStore((s) => s.seekTo);
  const currentSongId = usePlayerStore(selectCurrentSongId);
  const currentSong = songs.find((s) => s.id === currentSongId);

  const d = displayMetrics(width);
  const screenName: ScreenName = route.name;
  const selectionKey: string =
    route.name === "playlistDetail" ? `playlistDetail:${route.playlistId}` : route.name;
  // Reactive on purpose: reading through the store's `getSelection()` helper (a
  // stable function reference) does not subscribe to `state.selection` at all, so a
  // wheel-driven selection change would update the store but never repaint the
  // highlighted row. Selecting the value itself is what makes it reactive.
  const selection = useDeviceNavStore((s) => s.selection[selectionKey] ?? 0);

  const currentPlaylist =
    route.name === "playlistDetail"
      ? playlists.find((p) => p.id === route.playlistId)
      : undefined;
  const playlistSongs = useMemo(
    () => resolvePlaylistSongs(currentPlaylist, songs),
    [currentPlaylist, songs]
  );

  const [nameModal, setNameModal] = useState<NameModalState | null>(null);
  const [addSheetOpen, setAddSheetOpen] = useState(false);

  const listLengthFor = useCallback(
    (name: ScreenName): number => {
      switch (name) {
        case "menu":
          return MENU_ITEMS.length;
        // +1 for the synthetic "+ New Playlist" row always at index 0.
        case "playlists":
          return playlists.length + 1;
        case "playlistDetail":
          return playlistSongs.length;
        case "songs":
          return songs.length;
        case "settings":
          return SETTINGS_ITEMS.length;
        default:
          return 0;
      }
    },
    [playlists.length, playlistSongs.length, songs.length]
  );

  const activate = useCallback(
    (name: ScreenName, index: number) => {
      switch (name) {
        case "menu": {
          const key = MENU_ITEMS[index]?.key;
          if (key === "shuffleAll") {
            const ids = selectPlayableSongIds(useLibraryStore.getState());
            if (ids.length > 0) {
              if (!usePlayerStore.getState().shuffle) toggleShuffle();
              playFrom(ids, null, { kind: "all" });
              push({ name: "nowPlaying" });
            }
          } else if (key === "playlists") {
            push({ name: "playlists" });
          } else if (key === "songs") {
            push({ name: "songs" });
          } else if (key === "nowPlaying") {
            push({ name: "nowPlaying" });
          } else if (key === "settings") {
            push({ name: "settings" });
          }
          return;
        }
        case "playlists": {
          if (index === 0) {
            setNameModal({ mode: "create" });
            return;
          }
          const p = playlists[index - 1];
          if (p) push({ name: "playlistDetail", playlistId: p.id });
          return;
        }
        case "playlistDetail": {
          const song = playlistSongs[index];
          if (song && currentPlaylist) {
            playFrom(
              currentPlaylist.songIds,
              song.id,
              { kind: "playlist", id: currentPlaylist.id }
            );
            push({ name: "nowPlaying" });
          }
          return;
        }
        case "songs": {
          const song = songs[index];
          if (song) {
            playFrom(
              songs.filter((s) => !s.missing).map((s) => s.id),
              song.id,
              { kind: "all" }
            );
            push({ name: "nowPlaying" });
          }
          return;
        }
        case "settings": {
          const key = SETTINGS_ITEMS[index]?.key;
          if (key === "haptics") {
            const current = useSettingsStore.getState().hapticsEnabled;
            useSettingsStore.getState().setHapticsEnabled(!current);
            return;
          }
          if (key) onOpenSettingsAction(key);
          return;
        }
        default:
          return;
      }
    },
    [
      playlists,
      playlistSongs,
      currentPlaylist,
      songs,
      playFrom,
      push,
      toggleShuffle,
      onOpenSettingsAction,
    ]
  );

  // Hold a playlist row to rename or delete it. Index 0 is the synthetic
  // "+ New Playlist" row and has no action.
  const onLongPressPlaylist = useCallback(
    (index: number) => {
      if (index === 0) return;
      const p = playlists[index - 1];
      if (!p) return;
      Alert.alert(p.name, undefined, [
        {
          text: "Rename",
          onPress: () =>
            setNameModal({ mode: "rename", playlistId: p.id, initialValue: p.name }),
        },
        {
          text: "Delete Playlist",
          style: "destructive",
          onPress: () => useLibraryStore.getState().removePlaylist(p.id),
        },
        { text: "Cancel", style: "cancel" },
      ]);
    },
    [playlists]
  );

  // Hold a song inside a playlist to take it out of that playlist. This never
  // touches the library — see libraryStore.removeSongFromPlaylist's comment on why
  // removal here is by position, not id.
  const onLongPressPlaylistSong = useCallback(
    (index: number) => {
      if (!currentPlaylist) return;
      const song = playlistSongs[index];
      if (!song) return;
      Alert.alert(song.title, "Remove from this playlist?", [
        {
          text: "Remove",
          style: "destructive",
          onPress: () =>
            useLibraryStore.getState().removeSongFromPlaylist(currentPlaylist.id, index),
        },
        { text: "Cancel", style: "cancel" },
      ]);
    },
    [currentPlaylist, playlistSongs]
  );

  // Hold a cover in the Songs screen to delete that song from the library entirely
  // (it also disappears from every playlist — libraryStore.removeSong's job). The
  // player queue is a separate snapshot and does not know the song is gone, so it
  // must be told explicitly or a deleted track can keep sitting in the queue (and
  // even come back around under repeat-all) after playback moves past it.
  const onLongPressSong = useCallback((index: number) => {
    const song = useLibraryStore.getState().songs[index];
    if (!song) return;
    Alert.alert(song.title, undefined, [
      {
        text: "Rename",
        onPress: () =>
          setNameModal({ mode: "renameSong", songId: song.id, initialValue: song.title }),
      },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => {
          useLibraryStore.getState().removeSong(song.id);
          const remaining = new Set(useLibraryStore.getState().songs.map((s) => s.id));
          usePlayerStore.getState().syncQueue(remaining);
        },
      },
      { text: "Cancel", style: "cancel" },
    ]);
  }, []);

  // Header "⋯" while viewing a playlist: rename or delete THIS playlist. Delete
  // pops back to the Playlists list — staying on a now-nonexistent playlist's
  // detail screen would strand the user looking at a ghost screen.
  const onPlaylistDetailOptions = useCallback(() => {
    if (!currentPlaylist) return;
    const playlist = currentPlaylist;
    Alert.alert(playlist.name, undefined, [
      {
        text: "Rename",
        onPress: () =>
          setNameModal({ mode: "rename", playlistId: playlist.id, initialValue: playlist.name }),
      },
      {
        text: "Delete Playlist",
        style: "destructive",
        onPress: () => {
          useLibraryStore.getState().removePlaylist(playlist.id);
          pop();
        },
      },
      { text: "Cancel", style: "cancel" },
    ]);
  }, [currentPlaylist, pop]);

  // Header "⋯" on the Songs screen: acts on whichever song the wheel currently
  // has selected — same rename/delete prompt as holding that row.
  const onSongsOptions = useCallback(() => {
    onLongPressSong(selection);
  }, [onLongPressSong, selection]);

  const onRotate = useCallback(
    (ticks: number) => {
      const length = listLengthFor(screenName);
      if (length === 0) return;
      // moveSelectionBy reads and writes the store's current value atomically. A
      // version that read `selection` from this closure and called setSelection
      // would collapse a whole scrub to one step — see the comment on
      // moveSelectionBy in deviceNavStore.ts for why.
      const before = useDeviceNavStore.getState().selection[selectionKey] ?? 0;
      useDeviceNavStore.getState().moveSelectionBy(selectionKey, ticks, length);
      const after = useDeviceNavStore.getState().selection[selectionKey] ?? 0;
      if (after !== before) hapticTick(hapticsEnabled);
    },
    [listLengthFor, screenName, selectionKey, hapticsEnabled]
  );

  const onZonePress = useCallback(
    (zone: WheelZone) => {
      switch (zone) {
        case "menu":
          pop();
          return;
        case "next":
          next();
          return;
        case "prev":
          prev();
          return;
        case "playPause":
          togglePlayPause();
          return;
        case "center":
          activate(screenName, selection);
          return;
      }
    },
    [pop, next, prev, togglePlayPause, activate, screenName, selection]
  );

  const chromeTitle: Record<ScreenName, string> = {
    menu: BRANDING.appName,
    playlists: "Playlists",
    playlistDetail: currentPlaylist?.name ?? "Playlist",
    songs: "Songs",
    nowPlaying: "Now Playing",
    settings: "Settings",
  };

  const displayTop = fullScreen ? insets.top + 12 : d.top;
  const displayLeft = fullScreen ? Math.round((width - d.width) / 2) : d.left;

  return (
    <View style={{ flex: fullScreen ? 1 : undefined, width: fullScreen ? "100%" : undefined, height: fullScreen ? "100%" : undefined, alignItems: "center" }}>
      <PodBody bodyColor={bodyColor} width={width} fullScreen={fullScreen}>
        <PodDisplay
          bodyWidth={width}
          wallpaper={wallpaper}
          style={fullScreen ? { top: displayTop, left: displayLeft } : undefined}
        >
          <ScreenChrome
            title={chromeTitle[screenName]}
            isPlaying={isPlaying}
            hasTrack={Boolean(currentSong)}
            onHeaderPress={resetToRoot}
            onOptionsPress={
              screenName === "playlistDetail" && currentPlaylist
                ? onPlaylistDetailOptions
                : screenName === "songs" && songs.length > 0
                  ? onSongsOptions
                  : undefined
            }
          />

          {screenName === "menu" ? (
            <MenuScreen
              selectedIndex={selection}
              onSelect={(i) => setSelection("menu", i)}
              onActivate={(i) => activate("menu", i)}
            />
          ) : null}

          {screenName === "playlists" ? (
            <PlaylistsScreen
              playlists={playlists}
              selectedIndex={selection}
              onSelect={(i) => setSelection("playlists", i)}
              onActivate={(i) => activate("playlists", i)}
              onLongPress={onLongPressPlaylist}
            />
          ) : null}

          {screenName === "playlistDetail" ? (
            <PlaylistDetailScreen
              songs={playlistSongs}
              selectedIndex={selection}
              onSelect={(i) => setSelection(selectionKey, i)}
              onActivate={(i) => activate("playlistDetail", i)}
              onLongPress={onLongPressPlaylistSong}
            />
          ) : null}

          {screenName === "songs" ? (
            <SongsScreen
              songs={songs}
              selectedIndex={selection}
              onSelect={(i) => setSelection("songs", i)}
              onActivate={(i) => activate("songs", i)}
              onLongPress={onLongPressSong}
            />
          ) : null}

          {screenName === "nowPlaying" ? (
            <NowPlayingScreen
              song={currentSong}
              positionMs={positionMs}
              durationMs={durationMs}
              repeat={repeat}
              shuffle={shuffle}
              onSeek={seekTo}
              onCycleRepeat={cycleRepeat}
              onToggleShuffle={toggleShuffle}
            />
          ) : null}

          {screenName === "settings" ? (
            <SettingsScreen
              selectedIndex={selection}
              onSelect={(i) => setSelection("settings", i)}
              onActivate={(i) => activate("settings", i)}
              hapticsEnabled={hapticsEnabled}
            />
          ) : null}
        </PodDisplay>

        <View
          style={{
            position: "absolute",
            top: displayTop + d.height,
            left: 0,
            right: 0,
            bottom: fullScreen ? Math.max(insets.bottom, 12) : 0,
          }}
        >
          <View style={{ paddingHorizontal: width * 0.065, paddingTop: 6 }}>
            <MiniPlayerBar
              song={currentSong}
              onPress={() => push({ name: "nowPlaying" })}
            />
            <PodActionRow
              onFocus={onOpenFocus}
              onAddSongs={() => setAddSheetOpen(true)}
              onMore={onOpenMore}
            />
          </View>
          <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
            <View style={{ marginTop: 24 }}>
              <ClickWheel
                bodyWidth={width}
                wheelColor={wheelColor}
                onZonePress={onZonePress}
                onRotate={onRotate}
              />
            </View>
          </View>
        </View>
      </PodBody>

      <AddSheet
        visible={addSheetOpen}
        onClose={() => setAddSheetOpen(false)}
        onCreatePlaylist={() => {
          setAddSheetOpen(false);
          setNameModal({ mode: "create" });
        }}
        onAddSong={() => {
          setAddSheetOpen(false);
          onOpenAddSongs();
        }}
      />

      <PlaylistNameModal
        visible={nameModal !== null}
        title={
          nameModal?.mode === "rename"
            ? "Rename Playlist"
            : nameModal?.mode === "renameSong"
              ? "Rename Song"
              : "New Playlist"
        }
        initialValue={
          nameModal?.mode === "rename" || nameModal?.mode === "renameSong"
            ? nameModal.initialValue
            : ""
        }
        confirmLabel={nameModal?.mode === "create" ? "Create" : "Save"}
        onCancel={() => setNameModal(null)}
        onSubmit={(name) => {
          if (nameModal?.mode === "rename") {
            useLibraryStore.getState().renamePlaylist(nameModal.playlistId, name);
          } else if (nameModal?.mode === "renameSong") {
            useLibraryStore.getState().updateSong(nameModal.songId, { title: name });
          } else {
            const playlist = useLibraryStore.getState().createPlaylist(name);
            push({ name: "playlistDetail", playlistId: playlist.id });
          }
          setNameModal(null);
        }}
      />
    </View>
  );
}
