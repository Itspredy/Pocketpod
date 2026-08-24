export type BodyColorId =
  | "white"
  | "black"
  | "red"
  | "orange"
  | "yellow"
  | "green"
  | "blue"
  | "pink"
  | "purple";

/** Either one of the curated preset swatches, or a free-form hex from the color picker. */
export type BodyColor =
  | { kind: "preset"; id: BodyColorId }
  | { kind: "custom"; hex: string };

export type Song = {
  id: string;
  title: string;
  artist: string;
  album?: string;
  /** file:// URI inside documents/artwork. Absent means "render a letter tile". */
  artworkUri?: string;
  /** file:// URI inside documents/songs. On web this is a blob: or object URL. */
  fileUri: string;
  durationMs: number;
  addedAt: number;
  /**
   * Set when the underlying file could not be resolved at load time. Such songs are
   * kept (not deleted) so a restore that lost audio files does not silently destroy
   * the user's playlists — they render greyed out and the queue skips them.
   */
  missing?: boolean;
};

export type Playlist = {
  id: string;
  /** May contain emoji; that is just part of the string, e.g. "Summer Vibes 🌴". */
  name: string;
  /** Ordered. Duplicates are allowed — a song may appear twice in one playlist. */
  songIds: string[];
  createdAt: number;
};

export type Wallpaper =
  | { kind: "preset"; id: string }
  | { kind: "photo"; uri: string };

export type Settings = {
  userName: string;
  bodyColor: BodyColor;
  /** Free-form hex from the HSV picker, e.g. "#48f6e4". */
  wheelColor: string;
  wallpaper: Wallpaper;
  hapticsEnabled: boolean;
  onboardingCompletedAt: number | null;
};

export type RepeatMode = "off" | "all" | "one";

export type PlayContext =
  | { kind: "all" }
  | { kind: "playlist"; id: string }
  | { kind: "single" };

/** A screen rendered *inside* the pod's display. Not an expo-router route. */
export type ScreenRoute =
  | { name: "menu" }
  | { name: "playlists" }
  | { name: "playlistDetail"; playlistId: string }
  | { name: "songs" }
  | { name: "nowPlaying" }
  | { name: "settings" };

export type ScreenName = ScreenRoute["name"];

/** Which part of the click wheel was pressed. */
export type WheelZone = "menu" | "prev" | "next" | "playPause" | "center";

export type Result<T, E = string> =
  | { ok: true; value: T }
  | { ok: false; error: E };

export type ImportOutcome = {
  added: Song[];
  /** Per-file rejection reasons — a bad file must never fail the whole batch. */
  skipped: { name: string; reason: string }[];
};
