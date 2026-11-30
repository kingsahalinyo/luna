# Content bible

Every world, every mission, the science it teaches, the misconception it tests, and where the facts come from. Claude Code builds missions from this file. A science reviewer checks each world against it.

## 1. Mission template (every mission follows this)

| Beat | What happens | Length |
|---|---|---|
| 1. Kid question | A postcard from a child on Earth ("Why does the Moon change shape? From Amani, age 7") | 10-15 s |
| 2. Hook | Cosmo briefs; Luna and Nova react. One of them states a real misconception. | 20-40 s |
| 3. Pause & Predict | The child picks one of 2-3 illustrated predictions. No right or wrong is shown yet. | free |
| 4. Play | The child *does* the science with a hands-on mechanic. Hint ladder: nudge, then show where. Explorers get an auto-hint after 20 s stuck. | 2-5 min |
| 5. Reveal | The world shows the answer. The character with the misconception says "I was wrong, and that's how science works!" | 20-30 s |
| 6. Space word | One new word, voiced, with a picture (e.g. "phase", "transit") | 10 s |
| 7. Stars + Journal | 3 stars: solved / used ≤ 1 hint / scene bonus. A Star Journal page is filled in with the child's own evidence (their photo, their light curve). | 15 s |
| 8. Real-sky mission (optional) | "Tonight, look for..." with a parent tip. Uses `science/today.ts` for the real Moon phase. | — |

**Tiers:** Explorer (6-8) gets voice-first text, wider tolerances, fewer steps. Navigator (9-12) gets numbers, an extra step or a bonus measurement, and longer text.

**Never:** a multiple-choice quiz that gates progress, a timer that punishes, a lost life.

## 2. World order and unlocks

| # | World | Comes from | Missions | Unlock |
|---|---|---|---|---|
| 1 | The Moon | Moon slice (PR #3) | 6 | Start |
| 2 | Exoplanet Observatory | Episode 2 "Exoplanet Detective" | 5 | 6 Moon stars |
| 3 | Constellation Dome | Episode 3 "Constellation Detective" | 5 | 12 stars |
| 4 | Dark-Sky Camp | Episode 4 "Stargazing Detective" | 5 | 20 stars |
| 5 | Telescope Workshop | Episode 5 "Telescope Detective" | 5 | 28 stars |
| 6 | Cosmic Challenge | Final challenge page | 1 long finale (5 stages) | All worlds done |
| Later | Sun Station, Planet Tour | New | — | Phase 5 |

Stars unlock worlds and Workshop cosmetics only. Nothing is ever bought.

## 3. World 1: The Moon (keep the logic from `game/src/data/moonWorld.ts`)

| ID | Mission | Mechanic | Misconception tested (who says it) | Truth revealed | Space word |
|---|---|---|---|---|---|
| `moon.m1` | Moon Shapes | Drag the Moon around Earth (or tap a spot on the orbit); the phase view updates live | "Earth's shadow covers part of it" (Nova) | The Sun lights half the Moon; we see different amounts of that half | phase |
| `moon.m2` | Phase Camera | Move the Moon to 8 spots and snap a photo of each; sort the album | "The shapes come in any order" (Luna) | Phases always run in the same order | waxing / waning |
| `moon.m3` | Moon Month | Lay phase cards on a 30-day board; a day dial advances the Moon | "A week" or "a year" (Nova) | About 29.5 days; the word "month" comes from Moon | lunar month |
| `moon.m4` | Same Face | Spin dial: set the Moon's spin so the same crater always faces Earth | "The far side is always dark" (Luna) | It spins once per orbit; the far side gets sunlight too | tidal locking |
| `moon.m5` | Moon Hop | Jump on Earth and Moon, then land Nova's lander softly | "Same height" (Nova) | Gravity is about 1/6, so jumps are about 6× higher | gravity |
| `moon.m6` | Crater Maker | Throw small and big rocks at Earth and the Moon; watch weather erase Earth's craters | "More rocks hit the Moon" (Luna) | No air or weather to burn up rocks or erase craters | crater |

Moon facts: synodic month 29.53 days; sidereal 27.32 days; surface gravity 1.62 m/s² (0.165 g); mean distance 384,400 km; diameter 3,474 km. Sources: NASA Moon facts (science.nasa.gov/moon/facts), NASA SVS Moon Phase and Libration.

## 4. World 2: Exoplanet Observatory

The crew visits a mountaintop observatory. Story: a kid asks "Are there planets around other stars?"

| ID | Mission | Mechanic | Misconception | Truth | Word |
|---|---|---|---|---|---|
| `exo.m1` | The Blinking Star | Watch a star's brightness meter; tap when it dips | "The star is broken / blinking" (Nova) | A planet passed in front and blocked a little light | transit |
| `exo.m2` | Tiny Space Shadow | Slide planets of different sizes across a star; a light curve draws live | "Big dip = close planet" (Luna) | A bigger planet makes a deeper dip | light curve |
| `exo.m3` | Light Clues | Match 3 recorded light curves to 3 planets (size and orbit speed) | "All dips look the same" (Nova) | Depth tells size; how often it repeats tells the orbit time | orbit period |
| `exo.m4` | Repeat to Be Sure | Watch a fast-forwarded week; mark every dip; the planet is "confirmed" after 3 equal gaps | "One dip is enough" (Luna) | Scientists wait for repeats to rule out other causes | evidence |
| `exo.m5` | Discovery! | Build your planet card: size, orbit time, distance; name it (from a safe word list) and file it in the Journal | — | Thousands of exoplanets are known; most were found this way | exoplanet |

Navigator extra: read the dip depth as a percentage and compare to Jupiter (~1%) and Earth (~0.01%) around a Sun-like star.
Sources: NASA Exoplanet Archive and NASA "What is the transit method?" (science.nasa.gov/exoplanets); count of confirmed exoplanets must be read from the archive at build time, not hard-coded.

## 5. World 3: Constellation Dome

The Skylark docks at a planetarium dome. Real star positions come from `src/helpers/stars.ts` in the original app (J2000 coordinates); keep them.

| ID | Mission | Mechanic | Misconception | Truth | Word |
|---|---|---|---|---|---|
| `con.m1` | Connect the Stars | Drag between bright stars to trace a pattern (Orion, Big Dipper, Southern Cross) | "The stars in a constellation are joined in space" (Nova) | They are patterns people imagine | constellation |
| `con.m2` | Same Sky, Many Stories | See the same stars as drawn by 3 cultures (e.g. Orion; Maasai/Swahili, Greek, Aboriginal Australian sky stories, checked with a cultural reviewer) | "There's one right picture" (Luna) | Every culture made its own stories | asterism |
| `con.m3` | Turning Sky | Drag time forward; stars wheel around the pole star / south celestial pole | "Stars move by themselves" (Nova) | Earth spins, so the sky seems to turn | rotation |
| `con.m4` | Find the North (or South) | Use the Dipper or Southern Cross to find direction | "The North Star is the brightest" (Nova) | Polaris is medium-bright; it matters because it barely moves | pole star |
| `con.m5` | 3D Fly-Through | Fly sideways through Orion; the stars pull apart into different distances | "The stars are all the same distance" (Luna) | The pattern only exists from Earth's view | light-year |

Important: Kenya is near the equator, so both Polaris (low on the north horizon) and the Southern Cross are visible. Offer both hemispheres.
Sources: IAU constellation list (iau.org), Yale Bright Star Catalogue / HYG database for positions and distances.

## 6. World 4: Dark-Sky Camp

A camping trip on a hill outside a city. Story: "Why can't I see many stars from my house?"

| ID | Mission | Mechanic | Misconception | Truth | Word |
|---|---|---|---|---|---|
| `dark.m1` | Turn Down the Glow | Switch off and shield street lights in a little town; count the stars that appear | "Stars go away in cities" (Nova) | Light pollution hides them; shielded lights help | light pollution |
| `dark.m2` | Eyes in the Dark | Wait (with a gentle animation, no timer pressure) while the eyes adapt; red torch vs white torch | "White light is fine" (Luna) | Eyes take about 20-30 minutes to adapt; red light keeps night vision | dark adaptation |
| `dark.m3` | Star Colours | Sort stars by colour and match to temperature on a thermometer | "Red stars are hottest" (Luna, because red = hot on taps) | Blue stars are hottest, red coolest | temperature |
| `dark.m4` | Sky Time Machine | Light-beam race from stars at different distances; see the "light left in year X" label | "We see stars as they are now" (Nova) | Starlight is old; we see the past | light-year |
| `dark.m5` | Sky Journal | Draw what you see in a guided night-sky log (real-sky mission) | — | Scientists record observations | observation |

Sources: DarkSky International (darksky.org), NASA "Star colours/temperatures", the Bortle scale.

## 7. World 5: Telescope Workshop

| ID | Mission | Mechanic | Misconception | Truth | Word |
|---|---|---|---|---|---|
| `tel.m1` | Bend the Light | Place a lens; move a screen until the image is sharp | "Telescopes make things bigger only" (Nova) | They collect light and focus it | lens |
| `tel.m2` | Bigger Bucket | Choose small vs big mirror; watch faint stars appear | "Magnification is what matters" (Luna) | Aperture (light-collecting size) matters most | aperture |
| `tel.m3` | Build a Telescope | Assemble tube, objective, eyepiece; focus on the Moon | — | Two lenses: one collects, one magnifies | eyepiece |
| `tel.m4` | Eyes Beyond Light | Switch views of the same nebula: visible, infrared, X-ray | "Only visible light matters" (Nova) | Different light shows hidden things (JWST sees infrared) | infrared |
| `tel.m5` | Space Telescope | Launch a telescope above the wobbly air; stars stop twinkling | "Stars really twinkle" (Luna) | Air makes them twinkle; space telescopes see clearly | atmosphere |

Safety line that must appear (voiced): "Never look at the Sun through a telescope or binoculars." Sources: NASA Webb (science.nasa.gov/mission/webb), ESA Hubble.

## 8. World 6: Cosmic Challenge (finale)

One long mission with 5 stages, each using a mechanic from a previous world, tied together by a story (Orbit gets lost; the crew uses all their skills to find him): set the Moon phase to light the way, find a transit to locate Orbit's planet, follow a constellation to navigate, shield lights to see him, and build a telescope to spot him. Ends with a certificate (keep `helpers/sahyamCertificate.tsx` idea, redrawn in house style) and a credits roll with the founders' names.

## 9. Writing rules

- Explorer lines: 12 words or fewer. Navigator lines: 25 words or fewer (see `05-voice-and-audio.md`).
- Every number is rounded for Explorer ("about 6 times") and exact-ish for Navigator ("about 6 times, because Moon gravity is 1.62 m/s²").
- Say "about" when rounding. Never say "always" or "never" unless it is true.
- Mistakes rotate between Luna and Nova. Orbit jokes; he never explains the science. Cosmo never makes mistakes.
- Use "we" and questions ("What do you think?"), never lectures.
- Avoid scary space (no black holes eating planets, no asteroid doom) for Explorer.
- Each world gets a science review sign-off recorded in `handoff/science-review/<world>.md`.

## 10. Sources page
The original app already has a science sources page; carry it over and add each world's sources from this file. Every fact used in a line must trace to a source listed here.
