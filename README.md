# Luna & Nova Space Adventures (standalone)

This is the game exported from Floot on 2026-11-29 and rebuilt as a plain React + Vite app. It no longer depends on Floot in any way: there are no Floot packages, and every image is stored in `public/`.

## Run it

```bash
npm install
npm run dev      # local dev server at http://localhost:5173
npm run build    # production build into dist/
npm run preview  # serve the built dist/ locally
```

## Layout

- `src/pages/` holds one file per screen. The route is the file name, and `_index` is `/`.
- `src/components/` holds the game components: MoonMiniGames, SpaceStoryScenes, AudioControls and the rest.
- `src/helpers/` holds audio, the certificate and theme helpers.
- `src/main.tsx` holds the router. It replaces Floot's file-based routing and `.pageLayout` files.
- `public/_cdn/static/` holds the original images, kept at their Floot paths so no code had to change.

## Hosting

`dist/` is a static single-page app. Any static host works, as long as it serves `index.html` for unknown paths (SPA fallback).

## Android app (Capacitor)

The `android/` folder is a Capacitor project that wraps the same web build, so the game plays fully offline on the phone.

- **Build a test APK on GitHub (recommended):** push to `main`. The `Android test build` workflow then produces `luna-nova-debug-apk` under the run's Artifacts.
- **Build on your own computer:** you need Android Studio (or JDK 21 plus the Android SDK). Run `npm run build && npx cap sync android`, then `cd android && ./gradlew assembleDebug`.
- **Before the first Google Play upload:** confirm the app id `com.sahyamlabs.lunanova` in `capacitor.config.ts` (it can't be changed later), and create a release signing key.

## Offline and install (web)

The web build is an installable PWA. Every page, image and font is cached on the first visit, so the whole game works offline.

## Known differences from Floot

- Floot's unused UI-kit components and the react-query provider were dropped.
- The Sound button sits bottom-left. This version doesn't have the "Made with Floot" badge at all.
- Fonts are bundled (Fontsource), so nothing loads from Google at runtime.
- Images were converted to WebP (21 MB down to 0.8 MB). Unused Floot images were removed.
