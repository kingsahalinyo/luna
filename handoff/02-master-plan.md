# Luna & Nova Space Adventures: master plan for Claude Code

**Goal:** rebuild Luna & Nova into a complete, beautiful, voice-acted astronomy game for ages 6-12 on web (PWA) and Android (Google Play, Families programme). Learning happens through play, never through quiz panels.

**Owner:** Sahyam Labs (director: lahas). **Builder:** Claude Code, working in `kingsahalinyo/luna`.

**Read first:**
- `handoff/01-review-of-moon-slice.md`: what's wrong with the current slice
- `handoff/04-art-bible.md`
- `handoff/05-voice-and-audio.md`
- `handoff/06-content-bible.md`
- the research report `Kids space game design research.md` (project files, `research/`)

---

## 1. Product in one paragraph

Kids join Luna (a brave young explorer), Nova (her little robot rover), Orbit (a silly star sidekick) and Captain Cosmo (a grandma astronaut and mission guide) aboard their ship, the Skylark. Kids on Earth send questions. The crew flies to a world, and in each mission the child *does* the science: orbits the Moon to make its phases, measures a star's light dip to find a planet, connects and rotates star patterns, and so on. Every mission runs: question, clues, **Pause & Predict**, play, reveal, new space word, Star Journal entry, optional real-sky mission. There are two levels: Explorer (6-8, voice first) and Navigator (9-12, deeper). There are no ads, no purchases, no lives, no timers and no data collection.

## 2. Non-negotiables

1. **Original cast, on model.**
   - Use the founders' existing designs for Luna, Nova, Orbit and Captain Cosmo (`public/_cdn/static/*.webp`).
   - Never invent new looks for them.
   - Never copy any show, game or brand.
2. **Science is the mechanic.** No multiple-choice quiz gates progress. Prediction choices are allowed, because they get tested in the world afterwards.
3. **Kids-first UX.**
   - Touch targets: at least 64 dp for main actions and at least 48 dp for everything else.
   - Body text: at least 18 px on a real phone (after scaling).
   - Every instruction is voiced and captioned.
   - Every action has two ways to do it (drag, or tap the target).
4. **Fair play.**
   - No lives, timers that punish, streaks, loot boxes or guilt-tripping characters.
   - Retries are free.
   - Hints get stronger with each use.
5. **Privacy.**
   - Everything stays on the device: no accounts, analytics SDKs or advertising ID.
   - The game is bundled in the app and works fully offline, because Google Play forbids webview-only apps.
6. **Quality bar.** Every screen must look like it belongs to the founders' key art. If it looks like programmer art, it isn't done.

## 3. Technical architecture

| Layer | Choice | Notes |
|---|---|---|
| Build | Vite 7, TypeScript strict | Keep the `game/` folder; it becomes the app |
| Shell and menus | React 19 | Menus, journal, workshop, parent area and dialogue UI |
| Mission scenes | Phaser 4 (WebGL) | Sprites and atlases, not per-frame `Graphics` redraws |
| Characters | **Rive** (`@rive-app/webgl2` or `canvas`) | One `.riv` per character. The state machine has inputs `mood` (number), `talk` (number 0-8 viseme), and triggers `cheer`, `oops`, `point`, `wave` |
| Lip sync | Rhubarb Lip Sync, run offline in a build script | Turns each VO file into `lines/<id>.visemes.json` |
| Tweens and camera | GSAP for the DOM; Phaser tweens in scenes | |
| Audio | Howler.js with buses (music, sfx, voice) | The voice bus ducks music to 35% |
| Data | Content as JSON/TS with **line IDs** (`moon.m1.hook.03`) | Enables audio mapping and translation |
| Save | localStorage, versioned, with migrations | Same schema idea as `game/src/state/save.ts` |
| Android | Capacitor 8 | Landscape lock, hardware back, immersive mode, splash |
| Tests | Vitest (logic), Playwright (playthrough per mission, phone sizes) | CI on every PR |

**Layout:**
- Design on a **1920×1080 safe area**, scaled with Phaser `Scale.EXPAND`, with backgrounds painted to **2560×1080 bleed** so 19.5:9 phones have no black bars.
- The React UI uses CSS that anchors to the safe area and the edges.

**Budgets on a low-end Android device (2 GB RAM):**
- 60 fps target and 30 fps floor
- First playable screen in under 3 s
- Under 100 MB JS heap
- Texture atlases of 2048 px or less
- Install size under 150 MB (download per-world packs later if needed)

## 4. Team and who makes what

Claude Code writes code, builds pipelines and integrates assets. It can't paint key art or act voices. These come from people and tools:

| Need | Who | Tool |
|---|---|---|
| Character model sheets and poses | Founders | The same AI image tool used for the existing art, following `04-art-bible.md` prompts |
| Backgrounds and props | Founders | Same, with layered exports |
| Character rigs (Rive) | Freelance Rive animator (about 1-2 weeks per character) or the founders after a Rive course | Rive editor |
| Voice: Luna, Orbit, Captain Cosmo, Nova base voice | Human voice actors (Luna and kid lines need a child or a young-sounding adult actor with consent paperwork) | Home studio |
| Narrator and scratch lines | ElevenLabs paid plan (adult voice only; its rules ban child-like voices) | |
| Music | A commissioned composer, or a licence that covers apps | |
| SFX | CC0 or royalty-free libraries (Kenney, Sonniss GDC bundles) plus custom | |
| Science review | A teacher or astronomer, one pass per world | |
| Playtests | 5 children per age band per gate | |

## 5. Phases and gates

Each phase ends with a **gate**: Playwright passes, the director plays it, and from Phase 2 on at least 4 of 5 child testers can finish without adult help.

### Phase 0: Foundations (Claude Code, about 1 week)
- Clean project structure, design tokens, component library, responsive stage (EXPAND).
- Asset manifest and preloader with a loading screen, and an audio manager with buses.
- Line-ID content format, plus a migration of the Moon content into it.
- Placeholder pipeline:
  - Rive placeholder rigs, so code can integrate before final art.
  - Scratch VO from ElevenLabs, so timing works before actors record.
- CI: typecheck, unit tests, Playwright, Android APK.
- Remove the test hooks from production builds.

**Gate:** a style-tile screen (title, button set, card, dialogue bubble, HUD) approved by the director.

### Phase 1: Art and voice production (founders plus freelancers, 2-4 weeks, runs in parallel with Phase 2)
- Model sheets for the four characters (turnaround, 8 expressions, 6 key poses).
- Rive rigs.
- Moon world backgrounds and props (`04-art-bible.md`, Moon asset list).
- VO recording for the Moon world (`05-voice-and-audio.md` script).
- Music: main theme, ship hub loop, Moon world loop, mission success sting.

**Gate:** assets delivered at spec, named per the manifest.

### Phase 2: Moon world remaster (Claude Code, about 2 weeks)
- The ship hub as a living scene: characters idle, Orbit floats, the window shows real parallax space.
- Six Moon missions re-skinned with painted assets: sprites, particles, camera moves and character reactions in-scene.
- Real cutscenes: the Rive characters act, lip-synced, with camera framing (wide, medium, close) and transitions.
- Onboarding: a first-time tutorial hand and an Orbit "try dragging me!" moment.
- Full audio mix.

**Gate:** child playtest (4 of 5 finish missions 1-3 alone; average fun rating of 4 out of 5 or better).

### Phase 3: Next worlds (Claude Code with assets, about 2 weeks per world)
Order: Exoplanet Observatory, then Constellation Dome, then Dark-Sky Camp, then Telescope Workshop, then the Cosmic Challenge finale (see `06-content-bible.md`).

**Gate:** each world passes its own playtest and a science review.

### Phase 4: Release (about 1 week)
- Android:
  - landscape lock
  - immersive mode
  - adaptive icon and splash
  - signing
  - Play Families declaration
  - Data safety form ("no data collected")
  - Teacher Approved submission
- Web PWA hosting (Cloudflare Pages).
- Privacy policy, parent guide, science sources page.
- Accessibility pass (text size option, dyslexia font option, colour-blind check).
- Localisation hooks; Swahili is a strong second language for this team.

**Gate:** internal test track with 20 families, then production.

### Phase 5: Grow
- Sun Station and Planet Tour worlds, a classroom mode (teacher codes stored on the device), seasonal sky events, and more Sandbox toys.

## 6. Definition of done (every screen and mission)
- [ ] Uses only design tokens and library components
- [ ] All art comes from the manifest, with no `Graphics` placeholder shapes left
- [ ] Every line has a VO file, a caption, a line ID and viseme data
- [ ] Explorer and Navigator variants are both tested in Playwright
- [ ] Works at 19.5:9, 16:9 and 4:3 (tablet) with no overlaps or black bars
- [ ] Reduced-motion respected (no camera shake, no flashing)
- [ ] 60 fps on the reference low-end device profile (Chrome devtools throttling with a 4× CPU slowdown)
- [ ] Science facts match `06-content-bible.md` sources
- [ ] No emoji used as art

## 7. Risks
| Risk | Mitigation |
|---|---|
| AI-generated art drifts off-model | Lock model sheets first. Always use reference images in prompts, and the director approves every asset against the sheet |
| Child voice actors: consent and law | Use a young-sounding adult for Luna if needed. Parental consent and a work permit for any minor |
| Rive learning curve | Hire a Rive freelancer for the first rig; Claude Code integrates through the state-machine inputs only |
| App too big | Per-world asset packs, WebP/AVIF, compressed audio (Opus/AAC at 64-96 kbps for voice) |
| Scope creep | Ship the Moon world remaster first, then one world at a time |
