import { Directory, File, Paths } from "expo-file-system";
import { Platform } from "react-native";

import { uuid } from "@/lib/id";
import { isSupportedAudio, splitArtistTitle } from "@/lib/audioFiles";
import { extractArtwork } from "@/lib/artworkExtractor";
import type { ImportOutcome, Song } from "@/types";

export type PickedAsset = {
  name: string;
  /** Source URI from the picker — a temp file:// on native, blob:/data: on web. */
  uri: string;
  size?: number;
};

function songsDirectory(): Directory {
  const dir = new Directory(Paths.document, "songs");
  if (!dir.exists) dir.create({ intermediates: true });
  return dir;
}

/**
 * Copy a picked file into permanent storage, returning the URI the library should
 * hold onto.
 *
 * Picker URIs are only valid for the current session — on iOS in particular they
 * point at a temporary location that is gone on next launch. Referencing them
 * directly instead of copying is the single most common way local-music apps break
 * (function.md §4.1).
 *
 * On web there is no persistent filesystem to copy into (and no cross-reload
 * persistence for a blob: URI either — that is an inherent limitation of the
 * platform, not a bug in this function). The picker's own URI is kept as-is.
 */
async function persist(asset: PickedAsset, id: string, extension: string): Promise<string> {
  if (Platform.OS === "web") return asset.uri;

  const dest = new File(songsDirectory(), `${id}.${extension}`);
  await new File(asset.uri).copy(dest);
  return dest.uri;
}

/** Load duration without keeping the player around — released the moment we know it. */
async function probeDurationMs(uri: string): Promise<number> {
  const { createAudioPlayer } = await import("expo-audio");
  const player = createAudioPlayer({ uri });
  try {
    // The duration is not available the instant the player is constructed; it
    // becomes readable once the underlying asset has loaded. A short bounded poll
    // is simpler and more portable across platforms than wiring a one-shot listener
    // that must also handle the "it never loads" case.
    const deadline = Date.now() + 5000;
    while (Date.now() < deadline) {
      if (player.duration && player.duration > 0) {
        return Math.round(player.duration * 1000);
      }
      await new Promise((r) => setTimeout(r, 50));
    }
    return 0;
  } finally {
    player.remove();
  }
}

/**
 * Turn picker results into library-ready Songs. Never lets one bad file fail the
 * whole batch — each rejection is collected with a reason instead (function.md §4.1).
 */
export async function importPickedAssets(
  assets: PickedAsset[]
): Promise<ImportOutcome> {
  const added: Song[] = [];
  const skipped: { name: string; reason: string }[] = [];

  for (const asset of assets) {
    if (!isSupportedAudio(asset.name)) {
      skipped.push({ name: asset.name, reason: "Unsupported file type" });
      continue;
    }

    try {
      const id = uuid();
      const extension = asset.name.split(".").pop()?.toLowerCase() || "mp3";
      const fileUri = await persist(asset, id, extension);
      const durationMs = await probeDurationMs(fileUri);
      // Parsed from the ORIGINAL name, not a sanitized one — sanitizeFilename exists
      // for safe on-disk names and would mangle the spaces/dashes/periods that
      // "Artist - Title.mp3" parsing depends on. The stored file uses `id` as its
      // name regardless, so no sanitization is needed on this path at all.
      const { title, artist } = splitArtistTitle(asset.name);
      const artworkUri = await extractArtwork(fileUri, id);

      added.push({
        id,
        title,
        artist,
        artworkUri,
        fileUri,
        durationMs,
        addedAt: Date.now(),
      });
    } catch (err) {
      skipped.push({
        name: asset.name,
        reason: err instanceof Error ? err.message : "Import failed",
      });
    }
  }

  return { added, skipped };
}
