# Shipping Checklist — Path to App Store Release

Reordered per direction: **get the app fully working first** (Phase A). App Store shipping
mechanics and RevenueCat/payments (Phase B) come after, once the app itself is solid.

Status as of 2026-08-22: app is renamed **Rewind** (`com.kunal.rewind`), linked to EAS
(`@its_kunal_919/rewind`), and a production iOS build has been kicked off. **Ready for
TestFlight, not yet ready for public App Store submission** — see Phase B below for why.

**Update 2026-08-24:** public/display name finalized as **Pocketpod** (`BRANDING.appName` and
`app.json` `name` updated). Bundle identifier, EAS slug, and project id are deliberately kept as
`com.kunal.rewind` / `rewind` — see A15.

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
- [x] `BRANDING.termsUrl` — **resolved 2026-08-24**, points at Apple's real Standard EULA
      (`https://www.apple.com/legal/internet-services/itunes/dev/stdeula/`) instead of a
      placeholder. No custom Terms document needed.
- [x] `BRANDING.privacyUrl` — **resolved 2026-08-24**. Wrote a real, app-specific Privacy Policy
      (no accounts, no analytics, local-only music/photos, RevenueCat purchase data, local trial
      notification) at [`legal/privacy-policy.html`](legal/privacy-policy.html), published as a
      Claude Artifact (https://claude.ai/code/artifact/700e3608-20b3-4073-b5e5-8d935604ce8a), and
      pointed `privacyUrl` at that link. **The artifact is private by default — it must be shared
      via the artifact page's Share menu before submission**, or App Review/real users hit a
      dead/inaccessible link. Alternative if a more permanent host is preferred: the same file now
      lives in the repo at `legal/privacy-policy.html` and can be served via GitHub Pages instead.
- [x] `BRANDING.supportEmail` — **resolved 2026-08-24**, set to `Vkmedia03@gmail.com`.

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

### A14. Lock-screen / Control Center "Now Playing" controls (found + fixed 2026-08-24)

- [x] **Real gap, not just unverified** — checked the SDK 57 `expo-audio` docs directly (per
      `AGENTS.md`'s instruction to read exact versioned docs before writing code): lock-screen
      metadata and transport controls are **not automatic**. They require explicitly calling
      `player.setActiveForLockScreen(true, { title, artist, albumTitle, artworkUrl })`. Grepped
      [`useAudioEngine.ts`](src/hooks/useAudioEngine.ts) and
      [`useAudioSession.ts`](src/hooks/useAudioSession.ts) — neither call existed anywhere in
      `src/`. `shouldPlayInBackground: true` only keeps audio *playing* in the background; it does
      not put anything on the lock screen.
- [x] **Fixed** — added a `setActiveForLockScreen` effect in `useAudioEngine.ts`, keyed on the
      current song: activates with title/artist/(album if present)/(artwork if present) whenever
      the song changes, deactivates when nothing is playing. Guarded with a
      `typeof player.setActiveForLockScreen === "function"` feature check so the web preview
      (whose `expo-audio` shim doesn't implement it) doesn't throw. Still needs verification on a
      real iOS device/TestFlight build — cannot be confirmed from web or Expo Go.

### A15. App renamed to "Pocketpod" (new, 2026-08-24)

- [x] Public-facing name finalized as **Pocketpod** — updated `BRANDING.appName`/`deviceNoun`
      ([`branding.ts`](src/constants/branding.ts)) and `expo.name` in [`app.json`](app.json).
      Grepped `src/` to confirm no other hardcoded "Rewind" strings survive (same check done for
      the two prior renames).
- [x] **Deliberately did not change** `bundleIdentifier`/`android.package`
      (`com.kunal.rewind`), the EAS `slug` (`rewind`), or `scheme` — these are invisible to end
      users, and the EAS project (`@its_kunal_919/rewind`) is already linked with a build in
      flight. Changing them now would orphan that project and require a fresh `eas init`. Renaming
      the internal identifiers is a deliberate future decision, not a blocker — see the launch-kit
      artifact for the tradeoff.
- [ ] Optional follow-up if the user wants the bundle id to match: re-run `eas init` under a new
      slug before the *next* build, not this one.

### A16. Converted to a hard paywall — no free tier (2026-08-24)

Explicit direction: Pocketpod ships with a hard paywall (confirmed: RevenueCat), not a 20-song
free tier. Removed the free-tier system rather than leaving it dormant:

- [x] Deleted `FREE_SONG_LIMIT` from [`branding.ts`](src/constants/branding.ts).
- [x] Simplified [`usePremium.ts`](src/hooks/usePremium.ts) to just `{ isPremium }` — dropped
      `remainingFreeSongs`/`hasReachedFreeLimit`, both now unused everywhere.
- [x] [`add-songs.tsx`](src/app/add-songs.tsx) — removed the free-song-count banner, the
      per-session remaining-count math, and the overflow-trimming logic on import. Only premium
      users can ever reach this screen now (see gate below), so there's nothing left to gate here.
- [x] [`paywall.tsx`](src/app/(onboarding)/paywall.tsx) — removed the delayed "✕ dismiss" escape
      hatch entirely (previously bypassed the purchase after a 3s timer). `onContinue`/`onRestore`
      now only proceed into the app on an actual successful result; a failed purchase/restore shows
      an inline error and leaves the user on the paywall instead of always continuing.
- [x] Decoupled "finished the cosmetic setup wizard" from "has purchased." The wizard
      (`onboardingCompletedAt`) now completes the moment the user *reaches* the paywall screen
      (set on mount), while the purchase gate is checked separately.
- [x] [`src/app/index.tsx`](src/app/index.tsx) (root gate) now checks entitlement on every launch:
      not onboarded → wizard; onboarded but not premium → **straight back to the paywall, every
      time**; premium → main app. Previously, finishing onboarding once (regardless of purchase)
      permanently unlocked the app — that was the actual soft-paywall bug this replaces.
- [x] Verified live in the web preview: paywall renders with no dismiss button, `window.__shufl`
      confirms `onboardingCompletedAt` gets set on mount, and tapping Continue (dev-stub purchase
      always succeeds under `__DEV__`) routes into the main app. `tsc --noEmit` clean, 101/101
      tests still passing.
- [ ] Once RevenueCat is wired (Phase B), re-verify the gate actually blocks a non-purchasing user
      — today's dev-stub (`__DEV__` always grants entitlement) makes the "blocked" path
      untestable outside of temporarily forcing the stub to return `false`.

---

## Phase C — Launch kit (2026-08-24)

- [x] Full launch-kit artifact produced covering accounts/keys, legal/identity, visual assets,
      RevenueCat backend, build & submit, final QA, and exact App Store Connect field-by-field
      fill-in content (description, keywords, review notes, privacy questionnaire answers).
      Delivered as a Claude Artifact — see chat for the link.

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

Target: [`src/capabilities/purchases.ts`](src/capabilities/purchases.ts) — was a `__DEV__`-only
stub; now wired to the real SDK (2026-08-24). App Review will still reject the app if the paywall
can't actually be tested end-to-end, so the remaining open items below (mostly dashboard-side)
are still the biggest blocker to public release.

- [x] `npx expo install react-native-purchases react-native-purchases-ui` — installed
      (`10.7.2`).
- [x] `configurePurchases()` (`src/capabilities/purchases.ts`) calls `Purchases.configure()` once
      at startup from [`_layout.tsx`](src/app/_layout.tsx), keyed off
      `EXPO_PUBLIC_RC_API_KEY_IOS`/`EXPO_PUBLIC_RC_API_KEY_ANDROID` (see [`.env`](.env)). The real
      key `appl_MxSYMaOvevhYXNxvBwoRxRDeFEa` (correct `appl_` prefix — the first key given had a
      `test_` prefix that didn't match RevenueCat's format, since corrected) is wired for iOS.
      **iOS-only ship for now** (confirmed) — Android key intentionally left blank, harmless since
      `Platform.OS === "ios"` never reads it.
- [x] **Verified the EAS Build path specifically**, since a `.env` file only affects local
      `expo start` unless it's committed — and EAS Build only includes committed files (an
      uncommitted `.env` silently produces a build with no API key, `Purchases.configure()`
      never runs, and the paywall would be broken in TestFlight with no error surfaced locally to
      catch it). Rather than depend on remembering to commit `.env`, registered the key as a
      proper EAS Environment Variable instead — `eas env:set --name EXPO_PUBLIC_RC_API_KEY_IOS
      --value appl_... --visibility plaintext --environment production preview development`.
      Confirmed present via `eas env:list` on all three profiles. This means `eas build` has the
      key regardless of `.env`'s git status. `.env` itself is still untracked locally
      (`git status` confirms) — fine to commit too for local-dev parity since it's a public key,
      your call.
- [x] Confirmed `react-native-purchases`/`react-native-purchases-ui` ship no Expo config plugin
      (`app.plugin.js`) — nothing needed in `app.json`'s `plugins` array, they just autolink
      normally through prebuild.
- [x] Replaced the old synchronous `hasPremiumEntitlement()` with a reactive store —
      [`src/store/purchasesStore.ts`](src/store/purchasesStore.ts) (new) subscribes to
      `Purchases.addCustomerInfoUpdateListener`, exposes `{ loaded, customerInfo, isPro }`.
      `usePremium.ts` now just reads `isPro` off this store — the listener/state refactor
      `tasks.md` had flagged as likely-needed.
- [x] `LIFETIME_PRICE_FALLBACK` removed entirely — pricing is now rendered by RevenueCat's own
      Paywall UI (`react-native-purchases-ui`), not hand-typed in the app.
- [x] Fixed [`paywall.tsx`](src/app/(onboarding)/paywall.tsx) — completely rewritten. It no longer
      builds its own paywall UI; it presents the one built in the RevenueCat dashboard via
      `RevenueCatUI.presentPaywallIfNeeded({ requiredEntitlementIdentifier: "rewind_pro" })` and
      reacts to the result (purchased/restored → routes in via the `isPro` listener; cancelled →
      shows a minimal "unlock to continue" fallback with a retry button; error → shows the error
      and a retry). No dismiss-and-bypass path exists anywhere.
- [x] Entitlement checking wired for `rewind_pro` (`ENTITLEMENT_ID` in `purchases.ts`) — **confirm
      this exact identifier exists in the RevenueCat dashboard's Entitlements tab**; a mismatch
      here fails silently (nobody ever gets access) rather than erroring loudly.
- [x] Added a **Customer Center** entry point — Settings → "Manage Subscription" calls
      `RevenueCatUI.presentCustomerCenter()` ([`(app)/index.tsx`](src/app/(app)/index.tsx)). Makes
      sense now that yearly/monthly recurring products are in the mix alongside lifetime, not just
      a single non-consumable.
- [x] Web preview compatibility: `react-native-purchases` has no web implementation. Rather than
      let it crash or hang the app (this project's whole QA loop runs in the web preview),
      `configurePurchases()`/`initPurchasesTracking()` no-op on `Platform.OS === "web"` and treat
      web as always-entitled. Real gating only applies on iOS/Android. Verified live — the web
      preview still boots straight into the app, unaffected.
- [x] `tsc --noEmit` clean, 101/101 tests still passing after the full integration.
- [ ] **Dashboard setup — only you can do this, still the actual blocker (iOS-only ship):**
      1. App Store Connect → create the IAP products: `Lifetime_1`, `lifetime`, `yearly`,
         `monthly`. **Apple requires an app's first IAPs to be submitted for review together with
         the first app binary** — these need to exist and be attached before that submission, not
         added after.
      2. RevenueCat dashboard → Entitlements → confirm/create `rewind_pro`, attach all four
         products to it.
      3. RevenueCat dashboard → Offerings → attach the products as Packages on the default
         Offering (this is what `presentPaywallIfNeeded` reads from — with nothing attached, the
         call resolves `ERROR`/blank instead of showing anything).
      4. RevenueCat dashboard → Paywalls → design and **publish** the actual paywall screen,
         attached to that Offering (replaces the custom UI this app used to have).
- [ ] **Cannot be verified at all in the web preview or Expo Go** — `react-native-purchases` is a
      native module with no web implementation. Needs a TestFlight build (or a local dev-client
      build) on a real iPhone, with a Sandbox Apple ID (App Store Connect → Users and Access →
      Sandbox Testers), to confirm: the paywall actually presents, a sandbox purchase grants
      `rewind_pro`, the app routes in, Restore Purchases works, and Customer Center opens. This is
      the one remaining thing standing between "code is correct" and "confirmed working."

### B2b. Trial-ending reminder notification (2026-08-24)

Explicit direction: free-trial subscriptions, with a local notification 1 day before the trial
ends so the user isn't surprised by the charge.

- [x] `npx expo install expo-notifications` (57.0.14).
- [x] [`src/capabilities/notifications.ts`](src/capabilities/notifications.ts) (new) —
      `requestNotificationPermission()` and `syncTrialReminder(customerInfo)`. The reminder always
      fires at `entitlement.expirationDate - 1 day`, read straight off RevenueCat's own
      `PurchasesEntitlementInfo` — **the code doesn't hardcode a trial length at all**, so whatever
      duration you set for the free trial in App Store Connect (see B2 above; discussed as both
      7 days and 3 days in this session — set it to whichever you actually land on, nothing here
      needs to change either way) just works.
- [x] Wired reactively, not just once: [`purchasesStore.ts`](src/store/purchasesStore.ts) calls
      `syncTrialReminder` on every customer-info update. A trial starting schedules the reminder;
      converting to paid, cancelling, or re-trialing all correctly reschedule or cancel it — not
      just handled at the one onboarding screen visit.
- [x] Scheduling is idempotent — fixed notification identifier (`trial-ending-reminder`), always
      cancelled before being rescheduled, so no duplicate/stacked notifications.
- [x] New screen [`(onboarding)/trial-notifications.tsx`](src/app/(onboarding)/trial-notifications.tsx)
      — shown once, immediately after a trial purchase completes (paywall.tsx checks
      `entitlement.periodType === "TRIAL"` and routes here instead of straight into the app).
      "We'll remind you 1 day before your trial ends" + Allow/Not Now. Skippable — Apple requires
      permission prompts to be declinable, and the trial itself isn't gated on this, only the
      reminder is.
- [x] A full purchase or restore (not a trial) skips this screen entirely and goes straight into
      the app, as before — the notification ask is trial-specific, not shown for every purchase.
- [x] `tsc --noEmit` clean (after Expo Router's typed-routes regenerated for the new screen — ran
      once against the dev server to pick it up), 101/101 tests still passing.
- [ ] Untestable outside a real device for the same reason as the rest of B2 — local notifications
      need a real permission prompt and a real trial-eligible sandbox purchase to verify the
      reminder actually fires ~1 day before expiration.

### B2c. "Manage Plan" settings row (2026-08-24)

- [x] New Settings row + screen — [`manage-plan.tsx`](src/app/manage-plan.tsx) (new modal route,
      registered in `_layout.tsx`, wired via `SETTINGS_ITEMS`/`settingsRoutes` in `(app)/index.tsx`
      same as `about`/`change-name`). Explains that plan/trial changes go through Apple, with a
      "Cancel Subscription" button.
- [x] The button opens `customerInfo.managementURL` (RevenueCat's own per-customer subscription
      management link — the officially recommended source, correct per-platform automatically)
      with a hardcoded fallback to Apple's canonical `https://apps.apple.com/account/subscriptions`
      for when it hasn't resolved yet. **Not** the `account.apple.com/.../subscriptions` URL
      originally suggested — that one carried a stray `?utm_source=chatgpt.com` tracking param and
      isn't the documented endpoint for this; used the standard one instead.
- [x] `tsc --noEmit` clean, 101/101 tests passing.
- [ ] **Worth a decision, not yet made**: this now sits right next to the existing "Manage
      Subscription" row (RevenueCat Customer Center, added earlier this session) — two rows doing
      overlapping jobs. Fine to ship both, but flagging in case one should be removed/merged.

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
- [x] **Real app icon set — resolved 2026-08-24.** User supplied
      [`assets/Logo/Logo.png`](assets/Logo/Logo.png) (1278×1230, RGBA). Processed with `ffmpeg`:
      flattened onto a white square canvas (no alpha channel — Apple rejects icons with
      transparency), padded to a perfect square, scaled to exactly 1024×1024 →
      [`assets/images/icon.png`](assets/images/icon.png). `ios.icon` in `app.json` now points at
      this PNG instead of the placeholder Xcode Icon Composer bundle
      (`./assets/expo.icon`, deleted — it was still the Expo scaffold default). Also produced a
      transparent, padded-square splash asset →
      [`assets/images/splash-icon.png`](assets/images/splash-icon.png) (kept alpha, since the
      `expo-splash-screen` plugin composites it over `backgroundColor`, unlike the App Store
      icon), and a matching web favicon. Android adaptive icon assets **not** touched — out of
      scope per the iOS-only ship decision this session; still using the old placeholder
      foreground/background/monochrome images if Android is ever revisited.
- [ ] Not yet verified on a real device/build — confirm the icon renders correctly (no odd
      corner artifacts, no visible seam from the white-flatten) on the home screen and in
      TestFlight once a build exists.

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

---

## A14. Hard-paywall handoff + native audio load hardening (2026-09-24)

- [x] Removed the duplicate local paywall UI shown behind/after RevenueCat (the screen containing
      “View Plans” and “Restore Purchases”). RevenueCat is now the only purchase surface and is
      presented with its close button disabled for the app's hard-paywall model.
- [x] Kept a minimal retry state only for a genuine RevenueCat presentation/network failure; an
      entitlement is still required and `rewind_pro` remains the source of truth.
- [x] Hardened `useAudioEngine` for the TestFlight symptom where Now Playing opened at `0:00`:
      native audio now downloads/resolves the selected source before `play()`, and the track-change
      intent guard resets before the playback effect runs.
- [x] Browser real-user regression with the supplied 4:30 MP3: `+ Add` → Add Song → save → Songs →
      select song reached Now Playing and advanced from `0:00` to `0:02` without console errors.
- [x] TypeScript check passes after both changes.
- [x] Fixed the pre-existing artwork parser assertion: the valid JPEG fixture is 1206 bytes
      (`4-byte header + 1200-byte body + 2-byte EOI marker`). The extractor was correct; the test's
      old 1204-byte expectation was mathematically wrong.
- [ ] Build a fresh TestFlight binary and confirm the supplied MP3 advances beyond `0:00` with
      audible output on iPhone. Browser success does not verify the native AVPlayer path.

## A15. Now Playing compact-card redesign + browser blob playback (2026-09-24)

- [x] **Reverted at the user's request before review.** No Now Playing redesign, extra play/pause
      control, generated concept asset, or browser-specific audio change from this attempt remains
      in the app. Future UI concepts must be shown for approval before implementation.

## A16. Pocketpod vinyl-logo refresh (2026-09-24)

- [x] Replaced the iOS app icon source with the user-supplied
      [`assets/Logo/Logo.png`](assets/Logo/Logo.png) (2048×2048). Generated an opaque black,
      1024×1024 RGB app icon at [`assets/images/icon.png`](assets/images/icon.png), which is the
      image referenced by both `icon` and `ios.icon` in `app.json`. The opaque output is required
      because iOS App Store icons cannot contain transparent pixels.
- [x] Regenerated [`assets/images/splash-icon.png`](assets/images/splash-icon.png) from the same
      mark and changed the configured splash background to black, so the mark has no coloured box
      behind it at launch. Regenerated the matching web favicon too.
- [ ] Make and upload a fresh iOS EAS build to TestFlight. Icon and splash assets are compiled into
      the native binary, so an existing TestFlight build or an EAS Update will not change them.
