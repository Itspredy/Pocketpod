# Shipping Checklist — Path to App Store Release

Reordered per direction: **get the app fully working first** (Phase A). App Store shipping
mechanics and RevenueCat/payments (Phase B) come after, once the app itself is solid.

Status as of 2026-08-22: app is renamed **Rewind** (`com.kunal.rewind`), linked to EAS
(`@its_kunal_919/rewind`), and a production iOS build has been kicked off. **Ready for
TestFlight, not yet ready for public App Store submission** — see Phase B below for why.

Legend: `[ ]` todo · `[~]` in progress · `[x]` done

---

## Phase A — Make the app fully working (do this first)

### A1. Config/runtime bugs

- [x] **Missing photo library permission string** — `expo-image-picker` wasn't registered as a
      plugin, so `ImagePicker.requestMediaLibraryPermissionsAsync()` in
      [`WallpaperPicker.tsx:18`](src/components/pickers/WallpaperPicker.tsx#L18) had no
      `NSPhotoLibraryUsageDescription` to show. Fixed in [`app.json`](app.json) — added the
      `expo-image-picker` plugin with a `photosPermission` string.
- [x] **Missing background audio mode** — [`useAudioSession.ts`](src/hooks/useAudioSession.ts)
      sets `shouldPlayInBackground: true` but nothing declared the capability, so playback would
      die the instant the app backgrounds. Fixed in [`app.json`](app.json) — added
      `ios.infoPlist.UIBackgroundModes: ["audio"]`.
- [ ] **Verify on a real device/TestFlight build** — neither of the above can be verified in Expo
      Go or on web; confirm background playback and the photo permission prompt on an actual
      iOS build once one exists. **Still open** — the first production build was kicked off this
      session but not yet confirmed installed/working on a real iPhone.

### A2. Dead/unwired UI (Settings screen claimed "every row is wired" — it wasn't)

- [x] **Haptics toggle did nothing** — tapping "Haptics" just flashed a fake `Settings: haptics`
      toast; `setHapticsEnabled` existed but nothing called it. Fixed in
      [`DeviceScreen.tsx`](src/components/DeviceScreen.tsx) — the settings `activate` handler now
      toggles it directly.
- [x] **"Join our Discord" removed** — the link was a dead `https://discord.gg/` placeholder with
      nowhere real to point it. Removed the row from Settings entirely
      ([`SettingsScreen.tsx`](src/components/screen/screens/SettingsScreen.tsx)) rather than ship
      a link to nowhere; re-add it once there's a real invite.
- [x] **"Restore Purchases" did nothing** — same fake-toast issue. Fixed — now calls
      `restorePurchases()` and shows the real result in the banner. Still backed by the dev stub
      until Phase B wires up RevenueCat, but the UI path is now correct end-to-end.
- [x] **"About" had no screen at all** — added [`src/app/about.tsx`](src/app/about.tsx) (app
      name, version, Terms/Privacy/Support links) and registered it as a modal route in
      [`_layout.tsx`](src/app/_layout.tsx).

### A3. Placeholder content that will confuse real users (not just App Review)

- [x] Dead Discord invite link — removed (see A2).
- [ ] `BRANDING.termsUrl` / `privacyUrl` are `example.com` placeholders — linked from both the
      paywall and the About screen. **Still open** — a real App Store blocker, see Phase B.
- [ ] `BRANDING.supportEmail` is `support@example.com` — replace with a monitored inbox. **Still
      open.**

### A4. Library management — implemented

`removeSong`, `removePlaylist`, `removeSongFromPlaylist`, and `renamePlaylist` in
[`libraryStore.ts`](src/store/libraryStore.ts) are wired to the UI:

- [x] **Hold-to-delete** on any list row — added an `onLongPress` prop to
      [`ScreenList`](src/components/screen/ScreenList.tsx) and (originally) `CoverFlow` (since
      replaced — see A10).
      - Playlists screen: holding a playlist row shows Rename / Delete Playlist / Cancel.
      - Playlist detail: holding a song shows Remove (from that playlist only) / Cancel.
      - Songs screen: holding a row shows Rename / Delete (from the library entirely) / Cancel.
- [x] **Create/rename playlists** — [`PlaylistNameModal`](src/components/PlaylistNameModal.tsx)
      (shared component, a plain RN `Modal` so it works both from inside the pod's non-router nav
      stack and from a router screen). A synthetic "+ New Playlist" row is always first in the
      Playlists screen; Add Songs also got a "+ New Playlist" chip instead of silently
      auto-naming one "New Playlist".
- [x] **Header "⋯" rename/delete icon** (added later this session, see A11) — a second,
      more-discoverable entry point to the same rename/delete actions, next to the row long-press.

### A5. Player queue sync — wired

- [x] Deleting a song from the library now calls `usePlayerStore.getState().syncQueue(...)` with
      the surviving song ids right after `removeSong`, so a deleted track can't stay stuck in the
      queue or come back around under repeat-all.
- [x] Fixed the position-reset gap: `syncQueue` now resets `positionMs`/`pendingSeekMs` when the
      removed id was the currently playing track (mirrors how `next()`/`prev()` reset on a real
      track change). Covered by a regression test in
      [`library.test.ts`](src/__tests__/library.test.ts).

### A6. The "···" button

- [x] Confirmed intentional — resets to the main menu by design, not a placeholder.
- [x] Re-verified working correctly after the action-bar restructuring in A13 — nav stack
      `[menu, songs]` → `[menu]` confirmed on tap via direct DOM dispatch + store inspection.

### A7. Minor / low-risk, confirm intentional

- [x] `lib/id.ts` generates ids with `Math.random()`, not a crypto RNG — fine for local
      song/playlist ids, nothing security-sensitive depends on unguessability. Confirmed fine.
- [x] Focus Mode is intentionally hidden pending Apple's FamilyControls entitlement — already
      documented with full restore steps in [`restore.md`](restore.md). No action needed.

### A8. Broader pass

- [x] Reviewed the core stores (player/library/settings/deviceNav/ui), the audio engine, the
      import pipeline, the click-wheel gesture math, onboarding screens, the color/wallpaper
      pickers, CoverFlow (pre-replacement), PodBody/PodDisplay/PodPreview, ScreenChrome, and all
      main screens.
- [ ] Manual device QA on real iOS hardware — **still not done**. Everything has been verified via
      the web preview (isolated browser storage) or by reading source; nothing has been exercised
      on an actual iPhone yet. The in-progress TestFlight build is the first real chance to do this.

### A9. Found via live testing (ran the app end-to-end, not just read the code)

- [x] **Free-tier 20-song cap was completely unenforced** — `usePremium()`
      (`hasReachedFreeLimit`/`remainingFreeSongs`) was fully built and documented but had *zero*
      callers anywhere in the app. Fixed in [`add-songs.tsx`](src/app/add-songs.tsx): imports are
      now capped at the remaining free allowance, plus a banner showing songs remaining /
      "limit reached" with an Upgrade link to the paywall.
- [x] **Hold-to-delete confirmations are a no-op on web** (`Alert.alert` is `static alert() {}` in
      `react-native-web`) — confirmed by both live testing and reading the library source. Decided
      **not to fix**: real native module on iOS/Android, works correctly there (the actual ship
      target). Only matters for future browser-based QA.
- [x] **Leftover "Shufl" strings after the rebrand to "Musify"** — `BRANDING.appName` was renamed,
      but 5 hardcoded literals were missed in onboarding (`wallpaper.tsx`, `summary.tsx`,
      `name.tsx` ×3). **Fixed** — all now reference `BRANDING.appName`, verified live in browser
      (and again confirmed clean when the app was subsequently renamed a second time to "Rewind" —
      zero hardcoded leftovers of either prior name anywhere in `src/`).

### A10. Songs screen rebuilt as a list (new this session)

- [x] Replaced the `CoverFlow` carousel with a proper list — thumbnail (`ArtworkTile`) + title +
      artist per row, reusing `ScreenList` (extended with a `thumbnail` field). Added a real empty
      state ("Your library is empty — Import MP3, FLAC or M4A files from Files to begin.")
      matching a reference screenshot. Deleted the now-unused `CoverFlow.tsx`.

### A11. "+ Add" redesigned as a bottom sheet (new this session)

- [x] New [`AddSheet.tsx`](src/components/AddSheet.tsx) — Create Playlist / Add Song /
      Connect Spotify (disabled, "Coming soon"). No zip-import option, per explicit direction.
- [x] Header "⋯" rename/delete icon added to the playlist-detail and Songs screens (see A4) — acts
      on the currently-viewed playlist, or the currently wheel-selected song, respectively.

### A12. Color pickers — presets and custom, both, everywhere (new this session)

- [x] Background Color: the 9 existing preset swatches (`BodyColorPicker`) are now paired with a
      full custom HSV picker, in both onboarding and Settings. Required changing
      `Settings.bodyColor` from a fixed `BodyColorId` to a `{kind:"preset"|"custom", ...}` union
      (mirroring how `Wallpaper` already worked) — includes a `settingsStore` migration
      (`version: 1`) so an existing user's saved plain-string `bodyColor` doesn't break.
- [x] Wheel Color: added 5 quick-pick preset swatches (`WheelColorPresetRow`,
      `WHEEL_COLOR_PRESETS`) alongside the existing custom HSV picker, in both onboarding and
      Settings (previously custom-only).

### A13. Pod layout tuning via a static HTML preview (new this session)

- [x] Built [`preview/home.html`](preview/home.html) — a pixel-matched static replica of the
      home/menu screen (exact colors/proportions from the app's own constants), used to iterate on
      layout changes fast before touching React Native. Published as a Claude Artifact for the
      user to screenshot/annotate.
- [x] Iterated display size live against user feedback: 50% → 42.5% of phone height, confirmed by
      DOM measurement both in the preview and after porting to the real app.
- [x] Ported to the real app: `POD_METRICS.displayAspect` changed from `1.32` to `0.946`
      (`src/constants/colors.ts`) — display is now ~42.5% of screen height (was ~30%).
- [x] Click wheel shifted down 24px from its previous centered position
      (`DeviceScreen.tsx`).
- [x] "+ Add" / "···" now sit on a persistent white pill-shaped bar with black text
      (`PodActionRow.tsx`) — previously individually-tinted translucent pills.
- [x] All three changes verified by direct DOM measurement at a real phone viewport (390×844) —
      not just visual inspection — after discovering the Browser pane tool can't screenshot when
      not visually displayed in the user's own UI.

---

## Phase B — App Store shipping (after Phase A is done)

**This is what's actually blocking public submission right now.**

### B1. RevenueCat setup (external)

- [ ] Create RevenueCat account/project.
- [ ] Create the lifetime non-consumable IAP product in App Store Connect (and Play Console if
      shipping Android).
- [ ] Connect RevenueCat to both stores, create an Entitlement, Offering, and Package.
- [ ] Grab the public SDK API keys.

### B2. RevenueCat SDK integration (code)

Target: [`src/capabilities/purchases.ts`](src/capabilities/purchases.ts) — still a `__DEV__`-only
stub; `purchaseLifetime()`/`restorePurchases()` fail with "not configured" in the real production
build that's currently being tested. **This is the single biggest blocker to public release** —
App Review will reject an app whose paywall doesn't work, and right now nobody can actually buy
premium.

- [ ] `npx expo install react-native-purchases`, initialize once at startup.
- [ ] Replace `hasPremiumEntitlement()`, `purchaseLifetime()`, `restorePurchases()` with real SDK
      calls; `usePremium.ts` currently expects a synchronous boolean, so this likely needs a
      small listener/state refactor.
- [ ] Replace `LIFETIME_PRICE_FALLBACK` with the real localized price from the offering.
- [ ] Fix [`paywall.tsx`](src/app/(onboarding)/paywall.tsx) `onContinue`/`onRestore` — they
      currently ignore purchase success/failure and always proceed; branch on the real result
      instead.
- [ ] Test restore-purchases on a second device/sandbox account.

### B3. App identity & build config

- [x] `ios.bundleIdentifier` / `android.package` in `app.json` — set to `com.kunal.rewind`.
- [x] `eas init` / create `eas.json` build profiles — done. `eas.json` created with
      development/preview/production profiles; `eas init` linked the project as
      `@its_kunal_919/rewind` (https://expo.dev/accounts/its_kunal_919/projects/rewind).
- [x] EAS CLI installed, logged in as `its_kunal_919`.
- [x] `ios.infoPlist.ITSAppUsesNonExemptEncryption: false` added — `eas build` flagged this as
      missing on the first real build attempt; without it, export-compliance would have needed a
      manual App Store Connect step later.
- [x] First production iOS build kicked off (`eas build --platform ios --profile production`) —
      Apple ID authenticated (poonam.khatri384@gmail.com), bundle identifier registered,
      distribution certificate reused (Team: Poonam Khatri (Individual)), provisioning profile
      created, source uploaded. **Not yet confirmed finished/installed on a real device** — do
      that before checking off A1's or A8's device-verification items.
- [ ] Confirm final app icon — `ios.icon` still Expo's placeholder sample icon
      (`./assets/expo.icon`). Explicitly deferred ("let it be") for the TestFlight build; must be
      replaced before public submission.

### B4. Store assets & listing

- [ ] 1024×1024 icon, screenshots, App Store Connect listing copy, privacy nutrition label, age
      rating, export compliance (encryption declaration already done, see B3).

### B5. Build & submit

- [~] `eas build` — in progress/kicked off this session (see B3).
- [ ] Confirm build succeeded → install via TestFlight → verify RevenueCat sandbox purchase,
      background audio, lock-screen controls on a real device → `eas submit`.
- [ ] `eas submit` can auto-create the App Store Connect app record if it doesn't exist yet
      (needs an API key with Admin-level access) — confirmed this doesn't need to be done manually
      beforehand.

---

## Already solid — no action needed

- TypeScript: clean (`tsc --noEmit` passes) throughout every change this session.
- Tests: 101/101 passing across library, queue, wheel, color, audio-files, time, device-nav.
- Onboarding flow, click wheel gesture math, playlists browsing, queue/repeat/shuffle logic, and
  the audio engine bridge are all carefully built with edge cases already handled.
