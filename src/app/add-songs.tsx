import * as DocumentPicker from "expo-document-picker";
import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import PlaylistNameModal from "@/components/PlaylistNameModal";
import ArtworkTile from "@/components/screen/ArtworkTile";
import { saveCustomArtwork } from "@/lib/artworkExtractor";
import { importPickedAssets, type PickedAsset } from "@/lib/importAudio";
import { useLibraryStore } from "@/store/libraryStore";
import type { Song } from "@/types";

/**
 * The "Add Songs" sheet — picker → per-row title/artist edit → assign to a
 * playlist → commit. Matches the App Store screenshot's layout (function.md §4.3).
 */
export default function AddSongsScreen() {
  const insets = useSafeAreaInsets();
  const playlists = useLibraryStore((s) => s.playlists);
  const addSongs = useLibraryStore((s) => s.addSongs);
  const addSongsToPlaylist = useLibraryStore((s) => s.addSongsToPlaylist);
  const createPlaylist = useLibraryStore((s) => s.createPlaylist);

  const [pending, setPending] = useState<Song[]>([]);
  const [skipped, setSkipped] = useState<{ name: string; reason: string }[]>([]);
  const [busy, setBusy] = useState(false);
  const [targetPlaylistId, setTargetPlaylistId] = useState<string | null>(
    playlists[0]?.id ?? null
  );
  const [namingPlaylist, setNamingPlaylist] = useState(false);

  const pickFiles = async () => {
    setBusy(true);
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ["audio/*", "application/zip"],
        multiple: true,
        copyToCacheDirectory: true,
      });
      if (result.canceled) return;

      const assets: PickedAsset[] = result.assets.map((a) => ({
        name: a.name,
        uri: a.uri,
        size: a.size ?? undefined,
      }));

      const outcome = await importPickedAssets(assets);
      setPending((prev) => [...prev, ...outcome.added]);
      setSkipped((prev) => [...prev, ...outcome.skipped]);
    } catch (err) {
      setSkipped((prev) => [
        ...prev,
        { name: "Import", reason: err instanceof Error ? err.message : "Failed" },
      ]);
    } finally {
      setBusy(false);
    }
  };

  const updateField = (id: string, patch: Partial<Song>) => {
    setPending((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  };

  const pickThumbnail = async (songId: string) => {
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) return;
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });
      if (!res.canceled && res.assets?.[0]?.uri) {
        updateField(songId, { artworkUri: res.assets[0].uri });
      }
    } catch (err) {
      console.warn("Failed to pick image", err);
    }
  };

  const removePending = (id: string) => {
    setPending((prev) => prev.filter((s) => s.id !== id));
  };

  const commit = async () => {
    if (pending.length === 0) return;
    const committedSongs = await Promise.all(
      pending.map(async (song) => {
        if (song.artworkUri && !song.artworkUri.includes("/artwork/")) {
          const persistedArt = await saveCustomArtwork(song.artworkUri, song.id);
          return { ...song, artworkUri: persistedArt };
        }
        return song;
      })
    );
    addSongs(committedSongs);

    let playlistId = targetPlaylistId;
    if (!playlistId) {
      playlistId = createPlaylist("New Playlist").id;
    }
    addSongsToPlaylist(playlistId, committedSongs.map((s) => s.id));

    router.back();
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#F2F2F2", paddingTop: insets.top }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          paddingHorizontal: 16,
          paddingVertical: 12,
        }}
      >
        <Text style={{ fontSize: 20, fontWeight: "800" }}>Add Songs</Text>
        <Pressable onPress={() => router.back()} accessibilityLabel="Close" hitSlop={12}>
          <Text style={{ fontSize: 20, color: "#5A5A5A" }}>✕</Text>
        </Pressable>
      </View>

      <View style={{ paddingHorizontal: 16, marginBottom: 8 }}>
        <Text style={{ fontSize: 13, color: "#5A5A5A", marginBottom: 6 }}>Playlist</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {playlists.map((p) => (
            <Pressable
              key={p.id}
              onPress={() => setTargetPlaylistId(p.id)}
              style={{
                paddingHorizontal: 14,
                paddingVertical: 8,
                borderRadius: 999,
                marginRight: 8,
                backgroundColor: targetPlaylistId === p.id ? "#2B2B2B" : "#FFFFFF",
                borderWidth: 1,
                borderColor: "#D1D1D6",
              }}
            >
              <Text
                style={{
                  fontSize: 13,
                  fontWeight: "600",
                  color: targetPlaylistId === p.id ? "#FFFFFF" : "#2B2B2B",
                }}
              >
                {p.name}
              </Text>
            </Pressable>
          ))}
          <Pressable
            onPress={() => setNamingPlaylist(true)}
            style={{
              paddingHorizontal: 14,
              paddingVertical: 8,
              borderRadius: 999,
              marginRight: 8,
              borderWidth: 1,
              borderColor: "#D1D1D6",
              borderStyle: "dashed",
            }}
          >
            <Text style={{ fontSize: 13, fontWeight: "600", color: "#2B2B2B" }}>
              + New Playlist
            </Text>
          </Pressable>
        </ScrollView>
      </View>

      <PlaylistNameModal
        visible={namingPlaylist}
        title="New Playlist"
        confirmLabel="Create"
        onCancel={() => setNamingPlaylist(false)}
        onSubmit={(name) => {
          const playlist = createPlaylist(name);
          setTargetPlaylistId(playlist.id);
          setNamingPlaylist(false);
        }}
      />

      <ScrollView style={{ flex: 1, paddingHorizontal: 16 }}>
        {pending.map((song) => (
          <View
            key={song.id}
            style={{
              flexDirection: "row",
              alignItems: "center",
              backgroundColor: "#FFFFFF",
              borderRadius: 10,
              padding: 8,
              marginBottom: 8,
            }}
          >
            <Pressable
              onPress={() => pickThumbnail(song.id)}
              accessibilityLabel={`Choose photo thumbnail for ${song.title}`}
              style={{ position: "relative" }}
            >
              <ArtworkTile uri={song.artworkUri} title={song.title} size={44} radius={6} />
              <View
                style={{
                  position: "absolute",
                  bottom: -2,
                  right: -2,
                  backgroundColor: "rgba(0,0,0,0.6)",
                  borderRadius: 10,
                  width: 16,
                  height: 16,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Text style={{ color: "#FFFFFF", fontSize: 9 }}>📷</Text>
              </View>
            </Pressable>
            <View style={{ flex: 1, marginLeft: 10 }}>
              <TextInput
                value={song.title}
                onChangeText={(t) => updateField(song.id, { title: t })}
                placeholder="Title"
                style={{ fontSize: 14, fontWeight: "600", paddingVertical: 2 }}
                accessibilityLabel={`Title for ${song.title}`}
              />
              <TextInput
                value={song.artist}
                onChangeText={(t) => updateField(song.id, { artist: t })}
                placeholder="Artist"
                style={{ fontSize: 12, color: "#5A5A5A", paddingVertical: 2 }}
                accessibilityLabel={`Artist for ${song.title}`}
              />
            </View>
            <Pressable onPress={() => removePending(song.id)} hitSlop={10}>
              <Text style={{ fontSize: 18, color: "#C7C7CC" }}>✕</Text>
            </Pressable>
          </View>
        ))}

        {skipped.map((s, i) => (
          <Text key={i} style={{ fontSize: 12, color: "#D40B30", marginBottom: 4 }}>
            Skipped {s.name}: {s.reason}
          </Text>
        ))}

        <Pressable
          onPress={pickFiles}
          disabled={busy}
          style={{
            borderWidth: 1,
            borderColor: "#D1D1D6",
            borderRadius: 12,
            paddingVertical: 14,
            alignItems: "center",
            marginTop: 4,
            marginBottom: 24,
          }}
        >
          <Text style={{ fontSize: 15, fontWeight: "600", color: "#2B2B2B" }}>
            {busy ? "Importing…" : "Choose Audio Files"}
          </Text>
        </Pressable>
      </ScrollView>

      <View style={{ padding: 16, paddingBottom: insets.bottom + 16 }}>
        <Pressable
          onPress={commit}
          disabled={pending.length === 0}
          style={{
            height: 56,
            borderRadius: 28,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: pending.length === 0 ? "#8A8A8A" : "#2B2B2B",
          }}
        >
          <Text style={{ fontSize: 17, fontWeight: "700", color: "#FFFFFF" }}>
            Add {pending.length} Song{pending.length === 1 ? "" : "s"}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}
