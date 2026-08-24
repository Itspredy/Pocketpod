/**
 * Every user-facing brand string lives here so renaming the app is a one-file change.
 * See plan.md §0 — a shipping build must not reuse the reference app's name.
 */
export const BRANDING = {
  appName: "Rewind",
  deviceNoun: "Rewind",
  termsUrl: "https://example.com/terms",
  privacyUrl: "https://example.com/privacy",
  supportEmail: "support@example.com",
} as const;

/** Free tier limit. See function.md §7. */
export const FREE_SONG_LIMIT = 20;
