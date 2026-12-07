import * as Sentry from "@sentry/react-native";
import Constants from "expo-constants";

// Crash reporting (Sentry): crashes and unhandled errors, with the device
// and what the app was doing — nothing about anyone's films or messages
// (the privacy policy says so). Off until the build has
// EXPO_PUBLIC_SENTRY_DSN — the DSN of the project at sentry.io — and off in
// development.
const DSN = process.env.EXPO_PUBLIC_SENTRY_DSN;

export const startCrashReporting = () => {
  if (!DSN || __DEV__) return;
  Sentry.init({
    dsn: DSN,
    release: `reelboard@${Constants.expoConfig?.version ?? "unknown"}`,
    // Crashes only — no performance tracing, no session replay, no
    // personal details.
    tracesSampleRate: 0,
    sendDefaultPii: false,
  });
};
