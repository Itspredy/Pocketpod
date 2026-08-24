/**
 * Every user-facing brand string lives here so renaming the app is a one-file change.
 * See plan.md §0 — a shipping build must not reuse the reference app's name.
 */
export const BRANDING = {
  appName: "Pocketpod",
  deviceNoun: "Pocketpod",
  // Apple's free Standard EULA — covers this app, no custom Terms doc needed.
  termsUrl: "https://www.apple.com/legal/internet-services/itunes/dev/stdeula/",
  privacyUrl: "https://claude.ai/code/artifact/700e3608-20b3-4073-b5e5-8d935604ce8a",
  supportEmail: "Vkmedia03@gmail.com",
} as const;
