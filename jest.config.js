/** @type {import('jest').Config} */
module.exports = {
  preset: "jest-expo",
  // Only unit-test the pure logic in src/lib and the stores. Component tests are
  // deliberately out of scope: the real UI verification happens against Expo web in
  // Phase 7, which exercises layout and gestures that jsdom cannot.
  testMatch: ["<rootDir>/src/__tests__/**/*.test.ts"],
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/src/$1",
  },
  transformIgnorePatterns: [
    "node_modules/(?!((jest-)?react-native|@react-native(-community)?)|expo(nent)?|@expo(nent)?/.*|@expo-google-fonts/.*|react-navigation|@react-navigation/.*|@unimodules/.*|unimodules|sentry-expo|native-base|react-native-svg|nativewind|react-native-css-interop)",
  ],
};
