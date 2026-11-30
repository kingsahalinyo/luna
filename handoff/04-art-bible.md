# Art bible

The reference art already exists: the 14 founder images in `public/_cdn/static/`, from the original app (also in project files: `luna-nova-app/public/_cdn/static/`). **Everything new must look like it belongs next to those images.**

## 1. Style in one line
A soft, glossy, toy-like 3D-render look: rounded shapes, gentle rim light, pastel-saturated colours, deep violet night skies with teal and coral accents. Think "premium plastic toy under studio light", rendered to 2D images for the game.

**Rules:**
- **Big, simple silhouettes.** A child must recognise every character from the silhouette alone.
- **Soft lighting**:
  - a warm key light from the Sun's side
  - a cool violet fill
  - a thin cyan rim light on the night side
- **No hard black outlines.** Separate shapes with value and colour.
- **Science accuracy wins over style.**
  - The Sun lights exactly half of every body.
  - Phases match the geometry.
  - Craters are bowl-shaped with raised rims.
  - Earth's continents are real (simplified, but recognisable).
- **Never use emoji as art.** Draw every icon in the house style.

## 2. Cast (lock these first)

| Character | Role | Look (from the founder art) | Personality in poses |
|---|---|---|---|
| **Luna** | Brave young explorer, the child's guide | Brown skin, dark curly hair in two puffs, coral/orange space suit with lilac gloves, cuffs and boots, crescent badge, clear bubble helmet (often off in the ship) | Curious, leans forward, points, thinks with a finger on her chin, celebrates with both fists up |
| **Nova** | Little robot rover, data lover | Mint-green rounded body, black screen face with big cyan eyes, star-tipped antenna, small heart on the chest, tank treads, stubby arms | Literal and precise, sometimes over-confident. The screen eyes change shape (happy arcs, X-X for oops, spirals for dizzy, data bars when measuring) |
| **Orbit** | Silly star sidekick | Teal five-point star with violet eyes and a ringed-planet belt, soft plush look | Floats, spins, does puns, gets things comically wrong, then laughs |
| **Captain Cosmo** | Grandma astronaut, mission guide | White curly hair, round glasses, teal suit with coral trim, holds her helmet | Warm, calm, proud of the kids. Delivers the mission and the closing line |

**Model sheet per character** (deliver before anything else):
- Turnaround: front, three-quarter, side, back
- 8 expressions: happy, wow, thinking, oops, cheer, worried, sleepy, giggling
- 6 key poses: idle, point, wave, celebrate, think, oops
- Colour swatches with hex values, and a scale chart (Luna = 1.0; Nova is 0.55 of Luna's height; Orbit is 0.35; Captain Cosmo is 1.25)

## 3. Palette tokens

| Token | Hex | Use |
|---|---|---|
| `night-900` | #120c3a | deepest sky |
| `night-700` | #2a1f6e | sky gradient top |
| `violet-500` | #7b5cff | UI primary, nebula |
| `teal-400` | #2fd1c5 | Nova, Orbit, positive actions |
| `coral-500` | #ff7a59 | Luna, call-to-action buttons |
| `sun-300` | #ffd36b | Sun, stars, rewards |
| `cream-50` | #fff7e6 | cards, speech bubbles |
| `moon-200` | #e8e4d6 | the Moon's lit side |
| `ink-900` | #1d1640 | text on light surfaces |

Measure the final values from the model sheets and update this table.

## 4. UI kit (designer or AI-generated, then rebuilt in code)
Deliver one style tile containing everything below; the director approves it before anything is built.
- **Buttons:**
  - primary: coral, 3D pill with a soft bottom bevel
  - secondary: violet
  - ghost
  - icon button: round, 72 px
  - big play button
- **Card:** cream, 28 px radius, soft drop shadow, optional teal glow when new.
- **Speech bubbles:**
  - one style per speaker: a coloured tail and a name tab in the character's colour
  - narrator caption bar
  - kid postcard
- **HUD:**
  - back button
  - mission title plate
  - progress constellation (dots joined by lines that light up)
  - hint bulb
  - pause button
- **Icons, drawn as 3D-style glyphs:** star, lock, journal, workshop, map, sound on and off, music, settings, hint, camera, check, retry.
- **Fonts:**
  - Display: **Baloo 2** or **Fredoka** (rounded, chunky)
  - Body: **Nunito**
  - Both self-hosted
- **Type scale (1920-wide design):** 96 / 64 / 44 / 34 / 28 px. Nothing below 28 px.
- **Spacing:** 8 px grid. Radii only 12, 20, 28 and 999 px.

## 5. Asset list: Moon world (Phase 1)

**Export rules for every asset:**
- 2560×1080 for full backgrounds (the safe area is the centre 1920×1080)
- Layered PNG, converted to WebP by the build
- Characters come as Rive files; all sprites come as PNG with transparency

| ID | Asset | Spec |
|---|---|---|
| `bg.ship.bridge` | Skylark bridge interior: round window to space, consoles, star map table | 3 parallax layers: far space, room, foreground console |
| `bg.ship.journal` | Cosy journal nook with shelves and a glowing book | 2 layers |
| `bg.ship.workshop` | Workshop bay with tools and a paint booth for Nova | 2 layers |
| `bg.ship.sandbox` | Play deck with toy planets | 2 layers |
| `bg.space.orbit` | Deep space for top-down orbit scenes: nebula wisps, distant stars, no planets | 3 layers, tileable horizontally |
| `bg.moon.surface` | Lunar surface side view: grey regolith, boulders, Earth in a black sky | 3 layers |
| `bg.earth.meadow` | Earth surface for the comparisons (jump and craters) | 3 layers |
| `bg.map.moon` | Moon world map: a large curved Moon with 6 mission landing spots | 1 image plus a separate pin sprite |
| `bg.map.star` | Bridge star map: destinations as small glowing worlds | 1 image plus destination sprites |
| `spr.sun` | The Sun: glowing disc, corona, animated flare frames | 512 px plus 8-frame glow loop |
| `spr.earth.top` | Earth seen from above the north pole: real continents, half lit | 512 px, day and night halves as separate layers |
| `spr.moon.top` | The Moon from above, half lit | 256 px |
| `spr.moon.face` | Moon disc as seen from Earth, high detail (maria, Tycho) | 1024 px; phases are made in code with a mask/shader |
| `spr.rock.*` | Space rocks: small, medium, big | 3 sprites |
| `spr.crater.*` | Crater decals: 4 sizes, with ejecta rays for the largest | 4 sprites |
| `spr.lander` | Nova's lander with a thruster nozzle | 1 sprite plus a flame atlas |
| `spr.camera` | Nova's Moon camera device | 1 sprite |
| `spr.card.phase` | Phase-card frame (the phase art itself is generated in code) | 1 sprite |
| `fx.*` | Stars, sparkles, dust, confetti, comet trail | atlas |
| `ui.*` | Everything in section 4 | atlas plus 9-slice |
| `key.title` | Title key art: all four characters in front of the Moon | 2560×1080 |
| `key.complete` | Celebration frame for mission complete | 1920×1080, transparent centre |

## 6. AI image prompt template (for the founders)
Always attach the character model sheet as a reference image and keep the seed and style settings fixed.

```
[SUBJECT], in the exact style of the attached reference images:
glossy toy-like 3D render, soft studio lighting with warm key light from the left (the Sun),
cool violet fill, thin cyan rim light, pastel-saturated colours, deep violet night sky,
rounded shapes, no outlines, children's animated film quality, clean background,
high detail, consistent with the Luna & Nova character designs.
Composition: [WIDE/MEDIUM/CLOSE], [ASPECT 2560x1080 / transparent PNG], safe area centred.
Avoid: text, logos, extra characters, realistic humans, scary faces, emoji.
```

**Examples:**
- `bg.ship.bridge`:
  `[SUBJECT] = the bridge of a small friendly spaceship called the Skylark, a large round window showing stars and a distant Earth, curved mint and violet consoles with glowing buttons, a round holographic star-map table in the middle, empty of characters`
- `spr.earth.top`:
  `[SUBJECT] = planet Earth seen from directly above the North Pole, accurate simplified continents, exactly half lit from the left, night side dark blue with tiny city lights, transparent background`

## 7. Animation list (Rive)
- **Each character:** idle loop, talk (visemes A-H plus rest, driven by input), the 8 expressions as blend states, triggers `cheer`, `oops`, `point_left`, `point_right`, `wave`, `think`, `walk` (Luna and Cosmo), `roll` (Nova), `spin` (Orbit).
- **Nova only:** a screen-face swap state for "measuring" (scrolling data bars).
- Export one `.riv` per character with a state machine named `Main`.
