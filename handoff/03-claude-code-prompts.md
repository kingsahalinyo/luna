# Prompts for Claude Code

Paste these into Claude Code one at a time, in order. Start each prompt in a fresh session in the `kingsahalinyo/luna` repo. Don't move to the next prompt until its gate is passed.

Each prompt assumes Claude Code reads `CLAUDE.md` and the `handoff/` folder first.

---

## Prompt 0: Kickoff (run once)

```
You are taking over the Luna & Nova Space Adventures game as its lead builder.

Read, in this order, before writing any code:
1. CLAUDE.md
2. handoff/README.md
3. handoff/01-review-of-moon-slice.md (what's wrong now)
4. handoff/02-master-plan.md (what we're building and the phases)
5. handoff/04-art-bible.md, handoff/05-voice-and-audio.md, handoff/06-content-bible.md
6. research/Kids space game design research.md if it exists in the repo or project files
7. The current code in game/ and the founders' art in public/_cdn/static/

Then reply with:
- A one-page summary of what you understood, in your own words.
- Every question or conflict you found between the documents.
- Your Phase 0 task list, split into pull requests of one day or less each.

Don't write code in this session.
```

---

## Prompt 1: Phase 0, foundations

```
Do Phase 0 from handoff/02-master-plan.md. Work in game/.

Deliver as separate PRs:
1. Responsive stage: 1920x1080 design safe area, Phaser Scale.EXPAND, 2560x1080 bleed
   backgrounds, React UI anchored to safe area and edges. Test at 19.5:9, 16:9 and 4:3.
   No black bars. Remove the fixed 1024x576 stage.
2. Design tokens (palette, type scale, spacing, radii from handoff/04-art-bible.md) as CSS
   variables AND a TS module that Phaser scenes import. Self-host Baloo 2/Fredoka and Nunito.
3. Component library: Button (primary/secondary/ghost/icon/play), Card, SpeechBubble
   (per speaker), CaptionBar, HUD (back, title plate, progress constellation, hint bulb,
   pause). One implementation each, used by both React and Phaser (Phaser via DOM overlay
   or a matching texture). Storybook-style /dev/kit route that shows them all.
4. Asset manifest (game/src/assets/manifest.ts) with IDs from the art bible, a preloader,
   and a loading screen. Missing assets fall back to clearly labelled placeholders
   (a grey card with the asset ID), never to code-drawn art that looks finished.
5. Audio manager on Howler with buses music/sfx/voice/master, ducking (35%, 150/600 ms),
   a voice queue with priorities, parent toggles, Android unlock-on-tap and
   pause-on-background. Remove speechSynthesis entirely.
6. Line-ID content: convert game/src/data/moonWorld.ts to game/src/content/moon/lines.ts
   using the format in handoff/05-voice-and-audio.md. Add `npm run script:export`
   (CSV for the voice actors) and a test that every line ID is unique and every
   line obeys the word limits.
7. Placeholder pipeline: a Rive placeholder rig per character (state machine "Main",
   inputs mood/talk, triggers cheer/oops/point/wave) so integration can start; scratch
   VO script `npm run vo:scratch` that calls the ElevenLabs API with ADULT voices only
   (key from env, never committed) and writes files named by line ID; `npm run lipsync`
   that runs Rhubarb and writes .visemes.json.
8. CI: typecheck, Vitest, Playwright (both tiers, 3 screen ratios), Android APK.
   Remove window.__lnGame from production builds (dev/test only).

Then build the style-tile screen (/dev/style-tile): title, all buttons, a card,
a dialogue bubble for each speaker, the HUD, using the founders' art. Screenshot it at
2560x1080 and 1920x1080 and post the images in the PR. That screen is the Phase 0 gate.

Rules: follow CLAUDE.md. Never draw characters in code. Never use emoji as art.
```

---

## Prompt 2: Integrate delivered art and voice (after Phase 1 assets arrive)

```
New assets are in <folder>. Integrate them.

1. Check each file against handoff/04-art-bible.md (size, layers, transparency, naming)
   and handoff/05-voice-and-audio.md (naming, loudness). List every file that is off spec
   or missing, in a table, BEFORE integrating.
2. Build atlases (2048 px max), convert to WebP, encode audio to Opus + AAC,
   run lipsync, update the manifest.
3. Replace the placeholders. Nothing code-drawn may remain where an asset exists.
4. Show me screenshots of every screen that changed, at 19.5:9 and 4:3.
```

---

## Prompt 3: Phase 2, Moon world remaster

```
Do Phase 2 from handoff/02-master-plan.md: remaster the six Moon missions.

Keep the mission logic and science (handoff/01-review-of-moon-slice.md section 1),
and rebuild all visuals using the manifest assets. For each mission, one PR:
- Scene built from sprites/atlases, no per-frame Graphics redraws.
- The Rive characters act in the scene: react to the child's actions
  (cheer on success, oops on a wrong try, point at the hint target).
- Cutscenes: wide/medium/close framing, lip-synced VO, captions in sync with audio
  (no separate typewriter clock), a replay-line button, a back-one-line button,
  and Skip moved and delayed so young children don't tap it by habit.
- Juice: transitions between screens, ambient motion (dust, twinkle, slow planet spin),
  a signature SFX for the mechanic, a full-screen celebration with character reactions.
- Two input methods for every action (drag, or tap the target).
- Reduced motion: no camera shake, no flashing; check it in every scene.
- Playwright: full playthrough for Explorer and Navigator at 3 screen ratios.

Also build: the ship hub as a living scene (parallax window, idle characters, Orbit
floating), the first-time tutorial hand, Orbit's "try dragging me!" moment, a pause
menu in missions, and the new parent gate (press-and-hold plus a spelled-out number).

Work through handoff/06-content-bible.md section 3 for the Moon content and the
"Definition of done" in 02-master-plan.md for every screen. Post screenshots and
a short screen recording per mission in each PR.
```

---

## Prompt 4: Phase 3, one new world (repeat per world)

```
Build the <WORLD NAME> world from handoff/06-content-bible.md section <N>.

1. First, write handoff/worlds/<world>.md: each mission's beats, the exact mechanic,
   Explorer vs Navigator differences, hint ladder, star-3 bonus, the misconception and
   reveal, the lines (in line-ID format, word limits), the assets needed (IDs following
   the art bible), and SFX/music cues. Stop and wait for my approval.
2. After approval: add the asset IDs to the manifest with placeholders, add the lines
   to game/src/content/<world>/lines.ts, run vo:scratch and lipsync.
3. Build each mission as its own PR with logic + Vitest tests for any science helper,
   and a Playwright playthrough for both tiers.
4. Lazy-load the world as its own chunk.
5. Write handoff/science-review/<world>.md listing every fact and its source,
   for the science reviewer.
```

---

## Prompt 5: Phase 4, release

```
Do Phase 4 from handoff/02-master-plan.md.

Android: landscape lock in the manifest, immersive mode, hardware back mapped to the
in-game back/pause, adaptive icon, splash, release signing via GitHub secrets (never
commit keys), and an AAB build in CI.
Web: PWA manifest, offline service worker for the bundled game, Cloudflare Pages deploy.
Pages: privacy policy ("we collect no data"), parent guide, science sources.
Accessibility: text-size option, dyslexia-friendly font option, colour-blind check of
every colour-coded UI (the lander speed meter must also use shape/labels).
Localisation: all UI strings and lines through one i18n layer; add a Swahili stub.
Draft the Play Data safety answers and the Families/Teacher Approved notes in
handoff/release/ for me to submit. Don't submit anything to Google Play yourself.
```

---

## Prompt 6: Review and QA (run before every gate)

```
Act as a strict reviewer of the current build. Don't fix anything yet.

Play every mission in both tiers at 19.5:9 (e.g. 2400x1080 scaled to 915x412),
16:9 and 4:3, with Playwright screenshots of every screen. Check each screen against:
- the Definition of done in handoff/02-master-plan.md
- every problem listed in handoff/01-review-of-moon-slice.md (has it come back?)
- the art bible (on-model characters, tokens only, no emoji, no outlines on text)
- kids-first UX (touch targets >= 64/48 dp, text >= 18 px after scaling, no overlaps,
  no clipped text, every instruction voiced and captioned)
- performance (4x CPU throttle: fps, first screen time, heap)

Write handoff/qa/<date>.md with a table: screen, problem, severity, screenshot path.
Then propose the fix order.
```

---

## Tips for the director (lahas)
- One prompt = one session. Long sessions drift.
- Always ask for screenshots in the PR and look at them on a real phone before merging.
- If something looks like programmer art, reply with "This fails the quality bar (non-negotiable 6 in 02-master-plan.md)" and the screenshot.
- When a new asset arrives, run Prompt 2 before anything else.
