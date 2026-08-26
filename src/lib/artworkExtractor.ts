import { Directory, File, Paths } from "expo-file-system";
import { Platform } from "react-native";

function artworkDirectory(): Directory {
  const dir = new Directory(Paths.document, "artwork");
  if (!dir.exists) dir.create({ intermediates: true });
  return dir;
}

/**
 * Searches a Uint8Array buffer for JPEG or PNG image bytes.
 * Returns { data: Uint8Array, extension: 'jpg' | 'png' } or null.
 */
export function findEmbeddedImageBytes(
  bytes: Uint8Array
): { data: Uint8Array; extension: "jpg" | "png" } | null {
  const len = bytes.length;

  // 1. Search for JPEG magic bytes: 0xFF, 0xD8, 0xFF
  for (let i = 0; i < len - 3; i++) {
    if (bytes[i] === 0xff && bytes[i + 1] === 0xd8 && bytes[i + 2] === 0xff) {
      const start = i;
      let end = -1;
      // Search for JPEG EOI (End of Image): 0xFF, 0xD9
      for (let j = start + 3; j < Math.min(start + 2000000, len - 1); j++) {
        if (bytes[j] === 0xff && bytes[j + 1] === 0xd9) {
          end = j + 2;
          break;
        }
      }
      if (end > start + 1000) {
        return {
          data: bytes.subarray(start, end),
          extension: "jpg",
        };
      }
    }
  }

  // 2. Search for PNG magic bytes: 0x89, 'P', 'N', 'G', 0x0D, 0x0A, 0x1A, 0x0A
  for (let i = 0; i < len - 8; i++) {
    if (
      bytes[i] === 0x89 &&
      bytes[i + 1] === 0x50 &&
      bytes[i + 2] === 0x4e &&
      bytes[i + 3] === 0x47 &&
      bytes[i + 4] === 0x0d &&
      bytes[i + 5] === 0x0a &&
      bytes[i + 6] === 0x1a &&
      bytes[i + 7] === 0x0a
    ) {
      const start = i;
      let end = -1;
      // Search for PNG IEND chunk: 'I', 'E', 'N', 'D' (0x49, 0x45, 0x4E, 0x44)
      for (let j = start + 8; j < Math.min(start + 2000000, len - 7); j++) {
        if (
          bytes[j] === 0x49 &&
          bytes[j + 1] === 0x45 &&
          bytes[j + 2] === 0x4e &&
          bytes[j + 3] === 0x44
        ) {
          end = j + 8;
          break;
        }
      }
      if (end > start + 1000) {
        return {
          data: bytes.subarray(start, end),
          extension: "png",
        };
      }
    }
  }

  return null;
}

/**
 * Extracts embedded artwork from an audio file URI (MP3, M4A, FLAC) and saves it to local document storage.
 * Returns the destination artwork file:// URI or undefined if no artwork was found or extracted.
 */
export async function extractArtwork(
  fileUri: string,
  songId: string
): Promise<string | undefined> {
  if (Platform.OS === "web") return undefined;

  try {
    const file = new File(fileUri);
    if (!file.exists) return undefined;

    // Read up to 1.5MB from the file head (where ID3 / M4A covr / FLAC metadata blocks reside)
    const blobSlice = file.slice(0, 1500000);
    const arrayBuffer = await blobSlice.arrayBuffer();
    const bytes = new Uint8Array(arrayBuffer);

    const match = findEmbeddedImageBytes(bytes);
    if (!match) return undefined;

    const destFile = new File(artworkDirectory(), `${songId}.${match.extension}`);
    await destFile.write(match.data);
    return destFile.uri;
  } catch (err) {
    console.warn("Failed to extract artwork for song:", songId, err);
    return undefined;
  }
}

/**
 * Copies a user-selected image file into permanent artwork storage.
 */
export async function saveCustomArtwork(
  imageUri: string,
  songId: string
): Promise<string> {
  if (Platform.OS === "web") return imageUri;

  try {
    const ext = imageUri.split(".").pop()?.toLowerCase().split("?")[0] || "jpg";
    const destFile = new File(artworkDirectory(), `${songId}.${ext}`);
    await new File(imageUri).copy(destFile);
    return destFile.uri;
  } catch (err) {
    console.warn("Failed to save custom artwork for song:", songId, err);
    return imageUri;
  }
}
