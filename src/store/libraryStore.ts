import { create } from "zustand";
import { persist } from "zustand/middleware";

import { uuid } from "@/lib/id";
import type { Playlist, Song } from "@/types";
import { zustandStorage } from "./storage";

type LibraryState = {
  songs: Song[];
  playlists: Playlist[];
  hydrated: boolean;
  setHydrated: () => void;

  addSongs: (songs: Song[]) => void;
  updateSong: (id: string, patch: Partial<Omit<Song, "id">>) => void;
  removeSong: (id: string) => void;
  markMissing: (id: string) => void;

  createPlaylist: (name: string) => Playlist;
  renamePlaylist: (id: string, name: string) => void;
  removePlaylist: (id: string) => void;
  addSongsToPlaylist: (playlistId: string, songIds: string[]) => void;
  removeSongFromPlaylist: (playlistId: string, indexInPlaylist: number) => void;

  reset: () => void;
};

export const useLibraryStore = create<LibraryState>()(
  persist(
    (set, get) => ({
      songs: [],
      playlists: [],
      hydrated: false,

      setHydrated: () => set({ hydrated: true }),

      addSongs: (incoming) =>
        set((s) => {
          // Guard against a double-tap on "Add" re-inserting the same records.
          const known = new Set(s.songs.map((x) => x.id));
          const fresh = incoming.filter((x) => !known.has(x.id));
          return fresh.length ? { songs: [...s.songs, ...fresh] } : {};
        }),

      updateSong: (id, patch) =>
        set((s) => ({
          songs: s.songs.map((x) => (x.id === id ? { ...x, ...patch } : x)),
        })),

      // Removing a song must also purge it from every playlist, or playlists end up
      // holding ids that resolve to nothing.
      removeSong: (id) =>
        set((s) => ({
          songs: s.songs.filter((x) => x.id !== id),
          playlists: s.playlists.map((p) => ({
            ...p,
            songIds: p.songIds.filter((sid) => sid !== id),
          })),
        })),

      markMissing: (id) =>
        set((s) => ({
          songs: s.songs.map((x) => (x.id === id ? { ...x, missing: true } : x)),
        })),

      createPlaylist: (name) => {
        const playlist: Playlist = {
          id: uuid(),
          name: name.trim() || "New Playlist",
          songIds: [],
          createdAt: Date.now(),
        };
        set((s) => ({ playlists: [...s.playlists, playlist] }));
        return playlist;
      },

      renamePlaylist: (id, name) =>
        set((s) => ({
          playlists: s.playlists.map((p) =>
            p.id === id ? { ...p, name: name.trim() || p.name } : p
          ),
        })),

      // Deleting a playlist never deletes its songs.
      removePlaylist: (id) =>
        set((s) => ({ playlists: s.playlists.filter((p) => p.id !== id) })),

      // Duplicates are allowed by design — a song may appear twice in one playlist.
      addSongsToPlaylist: (playlistId, songIds) =>
        set((s) => ({
          playlists: s.playlists.map((p) =>
            p.id === playlistId ? { ...p, songIds: [...p.songIds, ...songIds] } : p
          ),
        })),

      // Removal is by position, not id, precisely because duplicates are allowed.
      removeSongFromPlaylist: (playlistId, indexInPlaylist) =>
        set((s) => ({
          playlists: s.playlists.map((p) =>
            p.id === playlistId
              ? { ...p, songIds: p.songIds.filter((_, i) => i !== indexInPlaylist) }
              : p
          ),
        })),

      reset: () => set({ songs: [], playlists: [] }),
    }),
    {
      name: "shufl.library.v1",
      storage: zustandStorage,
      partialize: (s) => ({ songs: s.songs, playlists: s.playlists }),
      onRehydrateStorage: () => (state, error) => {
        if (error) console.warn("[library] rehydrate failed, using defaults", error);
        (state ?? useLibraryStore.getState()).setHydrated();
      },
    }
  )
);

/* ---------------------------------------------------------------- selectors --- */

export function selectSongById(id: string | null | undefined) {
  return (s: LibraryState): Song | undefined =>
    id ? s.songs.find((x) => x.id === id) : undefined;
}

/** Playlist song ids resolved to songs, skipping ids that no longer exist. */
export function resolvePlaylistSongs(
  playlist: Playlist | undefined,
  songs: Song[]
): Song[] {
  if (!playlist) return [];
  const byId = new Map(songs.map((s) => [s.id, s]));
  return playlist.songIds
    .map((id) => byId.get(id))
    .filter((s): s is Song => Boolean(s));
}

export const selectPlayableSongIds = (s: LibraryState): string[] =>
  s.songs.filter((x) => !x.missing).map((x) => x.id);
