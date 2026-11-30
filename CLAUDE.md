# Luna & Nova Space Adventures

An astronomy game for kids aged 6-12, for web (PWA) and Android (Google Play Families). Owner: Sahyam Labs. Director: lahas.

## Read first
`handoff/README.md`, then the files it lists. The plan in `handoff/02-master-plan.md` is the source of truth for scope and phases.

## Layout
- `game/` is the game and becomes the app (Vite, TypeScript strict, React 19 shell, Phaser 4 scenes).
- `src/`, `public/`, root `package.json`: the original web app. Its art in `public/_cdn/static/` is the founders' reference art; its pages are content sources for later worlds. Don't build new features there.
- `android/`: Capacitor project. CI builds the game with `CAP_WEB_DIR=game/dist`.
- `handoff/`: plan, bibles, prompts, QA notes, science reviews.

## Commands (run in `game/`)
- `npm run dev`: dev server
- `npm run build`: typecheck and build
- Playwright playthroughs: `npx vite preview --port 4173`, then `node tests/playthrough.cjs explorer|navigator` and `node tests/phone.cjs`

## Rules that always apply
1. **Use the founders' cast exactly:** Luna (coral suit, curly two puffs), Nova (mint robot, screen face, star antenna), Orbit (teal star with a ringed belt), Captain Cosmo (grandma astronaut, teal suit, glasses). Never draw characters with code shapes; use the delivered art or a labelled placeholder.
2. **No emoji as art, no code-drawn "finished-looking" art.** Missing assets show a placeholder card with the asset ID.
3. **Design tokens and library components only.** No raw hex values, ad-hoc radii, or font sizes outside the scale.
4. **Science is the mechanic.** No quiz gates. Facts must match `handoff/06-content-bible.md` sources.
5. **Kids-first UX:** touch targets of at least 64 dp (main) / 48 dp (other), text of at least 18 px after scaling, every instruction voiced and captioned, drag or tap for every action, reduced motion respected.
6. **Fair play and privacy:** no ads, purchases, lives, punishing timers, streaks, accounts, analytics or network calls at runtime. Everything works offline.
7. **Voice:** no browser speech synthesis. Every line has a line ID; audio files are named by ID. Never generate child-like AI voices.
8. **Phaser:** sprites and atlases, not per-frame `Graphics` redraws. Each scene checks reduced motion.
9. **Test hooks** (`window.__lnGame`) exist only in dev/test builds.
10. **Secrets** (ElevenLabs key, signing keys) come from env or GitHub secrets, never the repo.

## Every PR
- Small (one day of work or less), with screenshots at 19.5:9, 16:9 and 4:3 for any visual change.
- Typecheck, Vitest and Playwright pass for both Explorer and Navigator.
- Check the "Definition of done" in `handoff/02-master-plan.md`.
