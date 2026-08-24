import {
  extensionOf,
  isJunkEntry,
  isSupportedAudio,
  sanitizeFilename,
  splitArtistTitle,
  titleFromFilename,
} from "@/lib/audioFiles";

describe("extensionOf", () => {
  it("reads the extension, lowercased", () => {
    expect(extensionOf("song.MP3")).toBe("mp3");
    expect(extensionOf("a/b/c.flac")).toBe("flac");
    expect(extensionOf("my.song.name.m4a")).toBe("m4a");
  });

  it("returns empty for names without one", () => {
    expect(extensionOf("noext")).toBe("");
    expect(extensionOf(".hidden")).toBe("");
  });
});

describe("isSupportedAudio", () => {
  it("accepts the documented formats", () => {
    for (const n of ["a.mp3", "a.m4a", "a.wav", "a.flac", "a.opus", "a.aiff"]) {
      expect(isSupportedAudio(n)).toBe(true);
    }
  });

  it("rejects everything else", () => {
    for (const n of ["a.txt", "a.jpg", "a.mp4", "a"]) {
      expect(isSupportedAudio(n)).toBe(false);
    }
  });
});

describe("isJunkEntry", () => {
  it("skips macOS resource forks and dotfiles inside zips", () => {
    expect(isJunkEntry("__MACOSX/song.mp3")).toBe(true);
    expect(isJunkEntry("album/__MACOSX/._song.mp3")).toBe(true);
    expect(isJunkEntry(".DS_Store")).toBe(true);
    expect(isJunkEntry("album/.hidden.mp3")).toBe(true);
  });

  it("keeps real entries", () => {
    expect(isJunkEntry("album/song.mp3")).toBe(false);
  });
});

describe("titleFromFilename", () => {
  it("strips the extension and tidies separators", () => {
    expect(titleFromFilename("Summer_Vibes.mp3")).toBe("Summer Vibes");
    expect(titleFromFilename("path/to/My   Song.flac")).toBe("My Song");
  });

  it("drops a leading track number", () => {
    expect(titleFromFilename("03 - Home.mp3")).toBe("Home");
    expect(titleFromFilename("07. Hu Man.mp3")).toBe("Hu Man");
    expect(titleFromFilename("12_Roads.mp3")).toBe("Roads");
  });

  it("never returns an empty string", () => {
    expect(titleFromFilename(".mp3")).toBe("Untitled");
    expect(titleFromFilename("")).toBe("Untitled");
  });
});

describe("splitArtistTitle", () => {
  it("splits the common 'Artist - Title' convention", () => {
    expect(splitArtistTitle("Morad - Mama Me Dice.mp3")).toEqual({
      artist: "Morad",
      title: "Mama Me Dice",
    });
  });

  it("handles en and em dashes", () => {
    expect(splitArtistTitle("Ms. Lauryn Hill – Doo Wop.mp3").artist).toBe(
      "Ms. Lauryn Hill"
    );
  });

  it("keeps later dashes in the title", () => {
    expect(splitArtistTitle("A - B - C.mp3")).toEqual({
      artist: "A",
      title: "B - C",
    });
  });

  it("falls back to Unknown when there is no separator", () => {
    expect(splitArtistTitle("Home.mp3")).toEqual({
      artist: "Unknown",
      title: "Home",
    });
  });

  it("does not split on a hyphen without surrounding spaces", () => {
    expect(splitArtistTitle("Hip-Hop.mp3").artist).toBe("Unknown");
  });
});

describe("sanitizeFilename", () => {
  it("replaces characters that are unsafe in a path", () => {
    expect(sanitizeFilename("a/b:c*d?.mp3")).toBe("a_b_c_d_.mp3");
  });

  it("bounds the length", () => {
    expect(sanitizeFilename("x".repeat(500)).length).toBe(120);
  });
});
