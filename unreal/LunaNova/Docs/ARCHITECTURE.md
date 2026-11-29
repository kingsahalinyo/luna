# Architecture

One runtime module, `LunaNova`. C++ owns rules and data; Blueprints, UMG and Sequencer own presentation. Text and science facts live only in data tables, so a fact is written once and shows up in dialogue, the HUD and the journal alike.

```
Source/LunaNova/
  Public|Private/Core/         LNGameMode, LNGameSettings (Project Settings > Game > Luna Nova)
  Public|Private/Data/         LNContentTypes (row structs, enums), LNEpisodeDefinition (data asset)
  Public|Private/Gameplay/     LNPlayerCharacter, LNInteractableComponent, LNInteractorComponent
  Public|Private/Progression/  LNSaveGame, LNProgressionSubsystem, LNMissionSubsystem
  Private/Tests/               Automation tests
Content/Data/                  JSON sources for the DataTables
Tools/validate_content.py      Content checks (runs anywhere, no engine needed)
```

## How the pieces talk

- `ALNGameMode` starts the level's episode (its `EpisodeId`) on `ULNMissionSubsystem`.
- `ULNMissionSubsystem` reads `DT_Objectives`, keeps the active episode's objectives in table order, and exposes the current one for the HUD. Objectives can be finished in any order, so exploring is never blocked.
- `ULNInteractableComponent` on any actor can complete an objective, unlock a discovery or add a collectible with no Blueprint. Blueprints listen to `OnInteracted` for anything richer (a puzzle, a cutscene).
- `ULNInteractorComponent` on the player picks the best target ten times a second, weighting facing against distance.
- `ULNProgressionSubsystem` owns the save: three slots, async autosave after every change, versioned for migrations, and no personal data beyond an optional first name capped at 24 characters that never leaves the device.

## Systems still to build (planned names)

| System | Class | Notes |
| --- | --- | --- |
| Dialogue | `ULNDialogueSubsystem` + `DT_Dialogue` | Speaker, mood, subtitle, voice asset, facial pose curve |
| Audio | `ULNAudioSubsystem` | Applies the three volumes from `FLNPlayerSettings` to Sound Classes through a Sound Mix |
| UI | Common UI widgets `WBP_MainMenu`, `WBP_EpisodeMap`, `WBP_Journal`, `WBP_Pause`, `WBP_Settings`, `WBP_HUD` | Gamepad and keyboard focus through Common UI |
| Companions | `ALNCompanionCharacter` | Nova, Orbit and Cosmo follow, point at discoveries, react with expressions |
| Puzzles | `ALNMoonOrbitPuzzle`, `ALNRelayPuzzle`, `ALNTransitPuzzle`, `ALNStarPatternPuzzle`, `ALNTelescopeBench` | One actor per hands-on challenge, each completing its objective |

## Performance targets

| Preset | Hardware | Target |
| --- | --- | --- |
| High | GTX 1660 / RX 5600, 16 GB RAM | 60 fps at 1080p, Lumen on |
| Medium | GTX 1050 Ti class | 60 fps at 1080p, Lumen off, baked light |
| Low | Intel Iris Xe integrated | 30 fps at 720p |

These are targets, not measurements. They get measured in Phase 9.
