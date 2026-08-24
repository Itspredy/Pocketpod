import { useLibraryStore, resolvePlaylistSongs } from "@/store/libraryStore";
import { usePlayerStore } from "@/store/playerStore";
import type { Song } from "@/types";

jest.mock("@react-native-async-storage/async-storage", () => ({
  getItem: jest.fn(async () => null),
  setItem: jest.fn(async () => undefined),
  removeItem: jest.fn(async () => undefined),
}));

function song(id: string, over: Partial<Song> = {}): Song {
  return {
    id,
    title: `Song ${id}`,
    artist: "Artist",
    fileUri: `file:///songs/${id}.mp3`,
    durationMs: 180_000,
    addedAt: 0,
    ...over,
  };
}

beforeEach(() => {
  useLibraryStore.getState().reset();
});

describe("libraryStore songs", () => {
  it("adds songs", () => {
    useLibraryStore.getState().addSongs([song("a"), song("b")]);
    expect(useLibraryStore.getState().songs).toHaveLength(2);
  });

  // Guards against a double-tap on "Add N Songs" inserting everything twice.
  it("ignores ids it already holds", () => {
    useLibraryStore.getState().addSongs([song("a")]);
    useLibraryStore.getState().addSongs([song("a"), song("b")]);
    expect(useLibraryStore.getState().songs.map((s) => s.id)).toEqual(["a", "b"]);
  });

  it("patches a song without touching the others", () => {
    useLibraryStore.getState().addSongs([song("a"), song("b")]);
    useLibraryStore.getState().updateSong("a", { title: "Renamed" });
    const { songs } = useLibraryStore.getState();
    expect(songs.find((s) => s.id === "a")!.title).toBe("Renamed");
    expect(songs.find((s) => s.id === "b")!.title).toBe("Song b");
  });

  it("marks a song missing rather than dropping it", () => {
    useLibraryStore.getState().addSongs([song("a")]);
    useLibraryStore.getState().markMissing("a");
    expect(useLibraryStore.getState().songs[0].missing).toBe(true);
    expect(useLibraryStore.getState().songs).toHaveLength(1);
  });
});

describe("libraryStore playlists", () => {
  it("creates a playlist and adds songs to it", () => {
    const store = useLibraryStore.getState();
    store.addSongs([song("a"), song("b")]);
    const p = store.createPlaylist("Summer Vibes 🌴");
    useLibraryStore.getState().addSongsToPlaylist(p.id, ["a", "b"]);

    const saved = useLibraryStore.getState().playlists[0];
    expect(saved.name).toBe("Summer Vibes 🌴");
    expect(saved.songIds).toEqual(["a", "b"]);
  });

  it("allows the same song twice in one playlist", () => {
    const p = useLibraryStore.getState().createPlaylist("Dupes");
    useLibraryStore.getState().addSongsToPlaylist(p.id, ["a"]);
    useLibraryStore.getState().addSongsToPlaylist(p.id, ["a"]);
    expect(useLibraryStore.getState().playlists[0].songIds).toEqual(["a", "a"]);
  });

  // Removal is positional precisely because duplicates are allowed.
  it("removes one occurrence by position", () => {
    const p = useLibraryStore.getState().createPlaylist("Dupes");
    useLibraryStore.getState().addSongsToPlaylist(p.id, ["a", "b", "a"]);
    useLibraryStore.getState().removeSongFromPlaylist(p.id, 0);
    expect(useLibraryStore.getState().playlists[0].songIds).toEqual(["b", "a"]);
  });

  it("purges a deleted song from every playlist", () => {
    const store = useLibraryStore.getState();
    store.addSongs([song("a"), song("b")]);
    const p1 = store.createPlaylist("One");
    const p2 = useLibraryStore.getState().createPlaylist("Two");
    useLibraryStore.getState().addSongsToPlaylist(p1.id, ["a", "b"]);
    useLibraryStore.getState().addSongsToPlaylist(p2.id, ["a"]);

    useLibraryStore.getState().removeSong("a");

    const { songs, playlists } = useLibraryStore.getState();
    expect(songs.map((s) => s.id)).toEqual(["b"]);
    expect(playlists.find((p) => p.id === p1.id)!.songIds).toEqual(["b"]);
    expect(playlists.find((p) => p.id === p2.id)!.songIds).toEqual([]);
  });

  it("keeps songs when a playlist is deleted", () => {
    const store = useLibraryStore.getState();
    store.addSongs([song("a")]);
    const p = useLibraryStore.getState().createPlaylist("Temp");
    useLibraryStore.getState().addSongsToPlaylist(p.id, ["a"]);
    useLibraryStore.getState().removePlaylist(p.id);

    expect(useLibraryStore.getState().playlists).toHaveLength(0);
    expect(useLibraryStore.getState().songs).toHaveLength(1);
  });
});

describe("resolvePlaylistSongs", () => {
  it("resolves ids in playlist order and skips unknown ids", () => {
    const songs = [song("a"), song("b")];
    const playlist = {
      id: "p",
      name: "P",
      songIds: ["b", "ghost", "a"],
      createdAt: 0,
    };
    expect(resolvePlaylistSongs(playlist, songs).map((s) => s.id)).toEqual(["b", "a"]);
  });

  it("returns empty for a missing playlist", () => {
    expect(resolvePlaylistSongs(undefined, [])).toEqual([]);
  });
});

describe("playerStore", () => {
  beforeEach(() => {
    usePlayerStore.setState({
      queue: [],
      originalQueue: [],
      index: 0,
      isPlaying: false,
      repeat: "off",
      shuffle: false,
      positionMs: 0,
      pendingSeekMs: null,
    });
  });

  it("starts playback from a chosen song", () => {
    usePlayerStore.getState().playFrom(["a", "b", "c"], "b", { kind: "all" });
    const s = usePlayerStore.getState();
    expect(s.queue).toEqual(["a", "b", "c"]);
    expect(s.index).toBe(1);
    expect(s.isPlaying).toBe(true);
  });

  it("restarts the track when ⏮ is pressed past 3s", () => {
    usePlayerStore.getState().playFrom(["a", "b"], "b", { kind: "all" });
    usePlayerStore.setState({ positionMs: 5000 });
    usePlayerStore.getState().prev();
    const s = usePlayerStore.getState();
    expect(s.index).toBe(1);
    expect(s.pendingSeekMs).toBe(0);
  });

  it("goes to the previous track when ⏮ is pressed early", () => {
    usePlayerStore.getState().playFrom(["a", "b"], "b", { kind: "all" });
    usePlayerStore.setState({ positionMs: 500 });
    usePlayerStore.getState().prev();
    expect(usePlayerStore.getState().index).toBe(0);
  });

  it("stops at the end of a non-repeating queue", () => {
    usePlayerStore.getState().playFrom(["a", "b"], "b", { kind: "all" });
    usePlayerStore.getState().handleTrackEnd();
    expect(usePlayerStore.getState().isPlaying).toBe(false);
  });

  it("keeps the current song when shuffle is toggled", () => {
    usePlayerStore.getState().playFrom(["a", "b", "c", "d"], "c", { kind: "all" });
    usePlayerStore.getState().toggleShuffle();
    const s = usePlayerStore.getState();
    expect(s.shuffle).toBe(true);
    expect(s.queue[s.index]).toBe("c");

    usePlayerStore.getState().toggleShuffle();
    const t = usePlayerStore.getState();
    expect(t.shuffle).toBe(false);
    expect(t.queue).toEqual(["a", "b", "c", "d"]);
    expect(t.queue[t.index]).toBe("c");
  });

  it("drops deleted songs from the queue without losing the current track", () => {
    usePlayerStore.getState().playFrom(["a", "b", "c"], "c", { kind: "all" });
    usePlayerStore.getState().syncQueue(new Set(["a", "c"]));
    const s = usePlayerStore.getState();
    expect(s.queue).toEqual(["a", "c"]);
    expect(s.queue[s.index]).toBe("c");
  });

  it("resets position when the currently playing song is the one removed", () => {
    usePlayerStore.getState().playFrom(["a", "b", "c"], "b", { kind: "all" });
    usePlayerStore.setState({ positionMs: 42_000 });
    usePlayerStore.getState().syncQueue(new Set(["a", "c"]));
    const s = usePlayerStore.getState();
    expect(s.queue).toEqual(["a", "c"]);
    // "b" is gone; whatever now sits at its old ordinal ("c") is a different song,
    // so the stale position from "b" must not leak onto it.
    expect(s.queue[s.index]).toBe("c");
    expect(s.positionMs).toBe(0);
    expect(s.pendingSeekMs).toBeNull();
  });

  it("cycles repeat off → all → one → off", () => {
    const cycle = usePlayerStore.getState().cycleRepeat;
    cycle();
    expect(usePlayerStore.getState().repeat).toBe("all");
    usePlayerStore.getState().cycleRepeat();
    expect(usePlayerStore.getState().repeat).toBe("one");
    usePlayerStore.getState().cycleRepeat();
    expect(usePlayerStore.getState().repeat).toBe("off");
  });
});
