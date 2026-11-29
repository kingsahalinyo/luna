# Development report

Updated 2026-11-29. The full plan, with the decisions waiting on the founders, is in the project's "Luna & Nova UE5: audit and development plan" doc.

## Completed

- Phase 1 audit of the web game (React, 5 episodes, 4 characters, 25 clues, 10 final questions).
- All 25 objectives, 25 journal facts and 10 report questions ported to `Content/Data` from the web source, with the NASA or IAU page for each episode.
- C++ foundation: data types, episode data asset, save game, progression and mission subsystems, interaction components, third-person character with Enhanced Input, game mode, scalability config, and 4 automation tests.

## Tested

| What | How | Result |
| --- | --- | --- |
| Episode data | `Tools/validate_content.py` | Passes: order 1 to 5 per episode, no empty text, every fact sourced from NASA or IAU, Sun safety fact present |
| C++ code | Not compiled | No Unreal Engine is available where this was written |
| Automation tests | Not run | Same reason |

## Current

- Waiting for a Windows PC with Unreal Engine 5.5 to compile, fix and run the tests.

## Outstanding

- Dialogue, audio, UI, companions and puzzle actors (see ARCHITECTURE.md).
- All levels: observatory hub, lunar surface, observatory deck, constellation zone, rooftop, laboratory.
- Characters: model sheets, models, rigs, animation, voices, music. These need artists, a composer and voice actors.

## Known risks

- The test helper creates a bare `UGameInstance`; if `Init()` needs a world context in 5.5, the tests switch to a PIE-based latent test.
- `ULNMissionSubsystem` loads tables synchronously at startup. That is fine at this size (60 rows) and should move to async if tables grow.

## Decisions requiring approval

Platform (PC first), Nova stays a rover, Episode 2 stays exoplanets, who makes art and audio, engine version 5.5, where builds run.
