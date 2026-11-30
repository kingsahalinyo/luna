# Review of the Moon world slice (PR #3)

Written 2026-11-30, after the director played it. **Verdict:** the gameplay loop works and is worth keeping. The graphics, UI and voice are prototype quality and must be rebuilt before any child sees them. Every problem below is something Claude Code must fix or replace.

Status key: **KEEP** = reuse as is, **REBUILD** = keep the idea and redo it properly, **REPLACE** = throw away.

## 1. What to keep

| Area | Why it works | Status |
|---|---|---|
| Mission loop: kid question, Pause & Predict, play, result, reveal, new word, stars, journal | Matches the research (clue, predict, reveal narration and intrinsic learning) | KEEP |
| Six Moon mechanics: orbit drag, phase camera, Moon month board, tidal-lock spin, gravity hop plus lander, crater lab | The science *is* the action, and both age levels finish them | KEEP the logic, REBUILD the visuals |
| Explorer (6-8) and Navigator (9-12) levels | Different text, tolerances and hint behaviour per level | KEEP |
| Hint ladder: nudge, then show where; auto-hint for Explorers when stuck | No punishment, no lives | KEEP |
| Fair rewards: 3 stars (solved / few hints / bonus), cosmetics unlocked by stars, no ads, IAP, timers or streaks | Google Play Families and dark-pattern research | KEEP |
| Science helpers (`science/moonPhase.ts`, `science/today.ts`) and their tests | Correct geometry, verified in play | KEEP |
| Playwright playthrough tests | Catch broken missions | KEEP and extend |

## 2. Graphics: why it looks sloppy

### 2.1 The characters are off-model (the biggest problem)
- **Wrong characters.** Sahyam Labs already has a cast with a finished look: polished 3D-render style, soft lighting, glossy materials (the 14 images in `public/_cdn/static/`). The slice ignored it and drew new flat vector versions. **REPLACE.**

  | Character | Real design (from the founders' art) | What the slice drew |
  |---|---|---|
  | Luna | Coral/orange suit, lilac gloves, curly hair in two puffs | Lilac suit and a different face |
  | Nova | Mint-green robot with a screen face, star antenna, heart on the chest, tank treads | Grey/white six-wheel rover |
  | Orbit | Teal star sidekick wearing a ringed-planet belt | Missing |
  | Captain Cosmo | Grandma astronaut in a teal suit with glasses, the mission guide | Missing |

- **No real animation.** Characters only bob, blink and flap the mouth through CSS. They have no body acting, no poses, no turning, no walking, and no hand gestures that match the line.
- **Fake lip sync.** Mouth shapes are random every 110 ms, not driven by the audio.
- **Construction is crude.** Arms are rotated rectangles, the hands are circles floating away from the arms, the helmet is a flat circle over the head, and there is no line weight or shading.
- **Inside the missions** Nova is a separate, cruder rover drawn in Phaser, so the character looks different in every scene.

### 2.2 The worlds are programmer art
- Earth is a two-tone circle with three green dots for continents.
- The Sun is a flat yellow half-circle stuck to the left edge. Its "rays" are dashed grey lines that read as notebook ruling.
- The Moon is a flat disc with four transparent dots for craters, and has no terminator softness, limb darkening or texture.
- Backgrounds are a plain vertical gradient with white dots. There are no nebulae, no depth layers, no parallax and no atmosphere.
- Moon Hop and Crater Maker ground is a flat grey rectangle under a pale ellipse, with no rocks, horizon detail or lighting. Earth's surface is green with triangle "trees".
- Locked destinations on the star map are plain coloured circles with a 🔒 emoji.
- Emoji are used as art (🔒, ☁). They render differently on every Android phone and look cheap.
- The lander, rocks and craters are basic shapes. Craters are stacked ellipses, and big impacts get stick-line "rays".

### 2.3 No single art direction
- Two rendering systems with different looks sit side by side. React/CSS screens use soft gradients and rounded cards. Phaser scenes use hard flat shapes and outlined text.
- Text inside Phaser uses a thick dark stroke (outline) style. Text in the menus has none.
- Phaser buttons have a glossy highlight strip. DOM buttons have a bottom shadow. They look like two different games.
- There is no colour script per world, no lighting model, and no consistent corner radius, stroke width or shadow.

### 2.4 No polish, motion or feel ("juice")
- Screens hard-cut. There are no transitions, wipes, zooms or camera moves.
- There is no loading screen or app splash. It goes straight to the title.
- Success is a burst of star particles and a beep, with no character reaction in the scene and no screen-wide celebration moment.
- There is no ambient motion in the worlds: no drifting dust, twinkling depth or slowly rotating planets.

## 3. UI and UX problems

### 3.1 Layout and sizing
- **Fixed 1024×576 letterboxed stage.** On modern 19.5:9 phones this leaves wide black bars, and everything shrinks to about 0.6 scale.
- **Text far too small on phones.** Design sizes of 15-18 px end up around 9-11 px on a real phone. The minimum should be about 16 px *after* scaling, so 26 px or more in a 1024-wide design.
  - Too small now: star reasons on the complete screen, journal evidence, sky-choice labels, node "Need ★" labels and the parent area.
- **Overlaps:**
  - The coach speech bubble covers the bottom of the orbit in missions 1, 2 and 4. It now fades after 4.5 s, which is a patch, not a layout.
  - The Phase Camera album sits right under the HUD title.
  - The Moon Month day counter collided with the progress dots before it was moved.
  - The Crater panel covers the horizon.
- **Clipped text:** the journal "found" card cuts its evidence off mid-sentence, and the Crater Maker label wrapped.
- The world map path is a straight dashed polyline drawn across the curved ground.

### 3.2 Consistency
- Corner radii mix 6, 10, 14, 18, 20, 22, 26 and 28 px. Button heights mix 44, 52, 64, 68, 76 and 80 px. There is no spacing scale.
- Three different "speech bubble" styles: dialogue, coach and ship Nova.
- The back button, top chip, gear (a ⚙ text glyph) and switch-player button all look different.
- Labels repeat in the Sky Log ("Half Moon" twice, "Crescent" twice, "Gibbous" twice) and rely on the pictures to tell them apart.

### 3.3 Flow
- There is no onboarding or tutorial hand. The first drag in mission 1 is explained only by text.
- Dialogue advances on "tap anywhere", which is easy to skip by accident. It has no per-line replay button and no back button.
- "Skip" is the same size and place in every cutscene, so 6-year-olds tap it by habit.
- No pause menu inside missions, only "back to ship" with a confirm dialog.
- Parent gate: a times-table sum such as 6×7 is solvable by many 8-9 year olds. Use a press-and-hold plus a sum, or a spelled-out number.
- Portrait phones get only a "turn sideways" screen. Android must lock landscape in the manifest.

### 3.4 Accessibility
- Captions are always on (good). There is no text-size option, no dyslexia-friendly font option, and no colour-blind check on the red/green speed meter in the lander.
- Reduced motion only shortens CSS animations. The Phaser tweens still shake the camera unless each scene checks the setting, and a few don't.

## 4. Voice and audio problems

### 4.1 Voice (the second biggest problem)
- It uses the **browser speech engine**, so the voice is robotic and **different on every device**. On many Android WebViews it is silent.
- **Character voices are faked by raising the pitch.** Nova at pitch 1.9 sounds like a chipmunk, and Luna at 1.35 sounds strained. There is no casting, acting, emotion or comic timing.
- It reads "Beep" and "Beep boop" literally instead of playing a robot sound effect.
- The typewriter text and the voice run on separate clocks, so the text finishes before or after the voice.
- No ducking: the music doesn't dip under speech.
- The kid's postcard messages are read in the same synthetic voice, with no child-like warmth. Note: ElevenLabs bans child-like voices, so kid lines need human actors or an adult narrator reading them.

### 4.2 Sound effects and music
- All SFX are synthesised beeps and noise bursts. They are thin, lack character, and get repetitive within a minute.
- Every mission plays the same success sound, and there is no unique "signature" sound per mechanic (camera shutter, orbit whoosh, lander thrust).
- The music is one generated chord pad on loop for the whole game: no theme song, no per-world music, no tension or celebration cues.
- No audio mix: no master, music, SFX and voice buses with separate volumes.

## 5. Code and architecture issues to fix in the rebuild
- Phaser drawing is done with `Graphics` every frame, redrawing whole scenes in `update()`. Use pre-rendered textures and sprites instead.
- There is no asset pipeline: no atlases, no preloading or loading bar, and no asset manifest.
- Dialogue lines are hard-coded TypeScript objects without line IDs, so they can't be linked to audio files or translated.
- `window.__lnGame` is a test hook that ships in production. It should only exist in dev or test builds.
- One big CSS file with no design tokens beyond a few variables.
- The app opens at 1.7 MB of JS (Phaser plus React, one chunk) and needs code-splitting per world.

## 6. Order of fixes
1. Lock the **real cast** (Luna, Nova, Orbit, Captain Cosmo) as model sheets and rigs.
2. Record or generate **real voices** with line IDs and lip-sync data.
3. Build a **design system** (tokens, components) and a **responsive full-bleed layout**.
4. Re-skin the six Moon missions with painted assets, sprites and juice.
5. Only then build the next worlds.
