export const SUPPORTED_AUDIO_EXTENSIONS = [
  "mp3",
  "m4a",
  "aac",
  "wav",
  "flac",
  "ogg",
  "opus",
  "aiff",
  "aif",
  "alac",
] as const;

const EXT_SET = new Set<string>(SUPPORTED_AUDIO_EXTENSIONS);

export function extensionOf(name: string): string {
  const base = name.split(/[\\/]/).pop() ?? name;
  const dot = base.lastIndexOf(".");
  if (dot <= 0) return "";
  return base.slice(dot + 1).toLowerCase();
}

export function isSupportedAudio(name: string): boolean {
  return EXT_SET.has(extensionOf(name));
}

/** Skip macOS resource forks and dotfiles inside zips. */
export function isJunkEntry(path: string): boolean {
  if (path.startsWith("__MACOSX/") || path.includes("/__MACOSX/")) return true;
  const base = path.split("/").pop() ?? path;
  return base.startsWith(".") || base === "";
}

/**
 * Filename → a display title.
 * Strips the extension, drops a leading track number ("03 - ", "03. ", "03_"),
 * turns separators into spaces and collapses whitespace.
 */
export function titleFromFilename(name: string): string {
  const base = (name.split(/[\\/]/).pop() ?? name).replace(/\.[^.]+$/, "");
  return (
    base
      .replace(/^\d{1,3}\s*[-._)]\s*/, "")
      .replace(/[_]+/g, " ")
      .replace(/\s+/g, " ")
      .trim() || "Untitled"
  );
}

/**
 * Split "Artist - Title" when a filename uses that convention, which most ripped and
 * downloaded files do. Falls back to the whole string as the title.
 */
export function splitArtistTitle(filename: string): {
  title: string;
  artist: string;
} {
  const cleaned = titleFromFilename(filename);
  const parts = cleaned.split(/\s+[-–—]\s+/);
  if (parts.length >= 2 && parts[0].trim() && parts[1].trim()) {
    return {
      artist: parts[0].trim(),
      title: parts.slice(1).join(" - ").trim(),
    };
  }
  return { title: cleaned, artist: "Unknown" };
}

export function sanitizeFilename(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 120);
}
