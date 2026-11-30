import type { CapacitorConfig } from "@capacitor/cli";

// The Android app wraps the same web build (dist/), so the game works fully offline on the phone.
const config: CapacitorConfig = {
  appId: "com.sahyamlabs.lunanova", // permanent once published on Google Play: confirm before the first upload
  appName: "Luna & Nova",
  webDir: "dist",
  backgroundColor: "#f3efff",
  android: { allowMixedContent: false },
};

export default config;
