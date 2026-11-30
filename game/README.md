# Luna & Nova Space Adventures: the rebuilt game

A from-scratch rebuild of Luna & Nova as a real game for ages 6-12, based on the design research in
`research/Kids space game design research.md` (project files). This folder is the **Moon world playable slice**.

## What's in the slice

- **Ship hub (the Skylark):** Bridge star map, Star Journal, Workshop, Sandbox Deck, and a grown-ups' corner behind a sum gate.
- **Players:** up to 4 profiles on the device. Each picks a level:
  - *Explorer (6-8):* everything read aloud, picture targets, wider tolerances, automatic hints when stuck.
  - *Navigator (9-12):* longer explanations, named targets (waxing vs waning), extra tasks, hints on request.
- **Moon world: 6 missions.** The astronomy *is* the game mechanic, never a quiz:
  1. Moon Shapes: drag the Moon around Earth, watch the view from Earth, test the "Earth's shadow" myth and find an eclipse.
  2. Phase Camera: photograph each phase as the Moon orbits.
  3. Moon Month: place phase cards around the orbit, then watch a 29.5-day month.
  4. Same Face: set the Moon's spin so Nova always sees Earth, then find sunshine on the far side.
  5. Moon Hop: Earth vs Moon jump test, then land a lander in Moon gravity.
  6. Crater Maker: rock size and speed experiments, shooting stars and weather on Earth.
- **Every mission follows the same story beat:** kid question → Pause & Predict → play → result → reveal → new space word → stars and a Star Journal entry.
- **Fair rewards:** 3 stars (solved / few hints / bonus challenge). Stars unlock mission sets and Nova's paint, antenna and stickers. There are no lives, timers, streaks, ads or purchases.
- **Sky Log:** the child records the Moon they saw and compares it with the real phase for today.

## Tech

React 19 for menus and story scenes, Phaser 4 for mission scenes, and Web Audio for all sound (generated, no files).
Characters are code-drawn SVG with mouth flaps and moods. Voice uses the device's speech engine as a placeholder until actors record the lines; captions are always on.
Everything is saved in localStorage on the device, and nothing goes over the network.

```bash
npm install
npm run dev            # play at http://localhost:5173
npm run build          # dist/ (used for Android)
npm run build:preview  # one self-contained HTML file in dist-preview/
node tests/playthrough.cjs explorer   # plays all 6 missions (needs `npx vite preview --port 4173` running)
node tests/playthrough.cjs navigator
node tests/phone.cjs                  # portrait hint + touch input on a phone
```

Android: the `Android test build (new game)` workflow builds an APK from this folder (`CAP_WEB_DIR=game/dist npx cap sync android`).
