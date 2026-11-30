import type { CapacitorConfig } from "@capacitor/cli";

// The Android app wraps the same web build (dist/), so the game works fully offline on the phone.
const config: CapacitorConfig = {
  appId: "com.sahyamlabs.lunanova", // permanent once published on Google Play: confirm before the first upload
  appName: "Luna & Nova",
  // CAP_WEB_DIR=game/dist packages the new game instead of the original app.
  webDir: process.env.CAP_WEB_DIR ?? "dist",
  backgroundColor: "#f3efff",
  android: { allowMixedContent: false },
};

export default config;
