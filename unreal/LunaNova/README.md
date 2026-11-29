# Luna & Nova Space Adventure (Unreal Engine 5)

The 3D adventure version of Luna & Nova by Sahyam Labs. Unreal Engine 5.5, C++ plus Blueprints, Windows PC first.

**Status: Phase 3 foundation, not yet compiled.** The C++ systems and episode data are written; no Unreal Editor has opened this project yet. See [Docs/DEV_REPORT.md](Docs/DEV_REPORT.md) for what is done and tested.

## Open and build

1. Install Unreal Engine 5.5 from the Epic Games Launcher, and Visual Studio 2022 with the "Game development with C++" workload.
2. Right-click `LunaNova.uproject` and choose **Generate Visual Studio project files**.
3. Open `LunaNova.sln`, set the configuration to **Development Editor | Win64**, and build.
4. Open `LunaNova.uproject`. The editor builds the module on first open if step 3 was skipped.

## Import the episode content

The text of all five episodes lives in `Content/Data/*.json`, ported from the web game and checked by `python3 Tools/validate_content.py`.

In the editor, drag each JSON file into `Content/Data/` and pick the row type:

| File | Row type |
| --- | --- |
| `DT_Objectives.json` | `LNObjectiveRow` |
| `DT_Discoveries.json` | `LNDiscoveryRow` |
| `DT_ReportQuestions.json` | `LNReportQuestionRow` |

Then set the three tables in **Project Settings > Game > Luna Nova**.

## Run the tests

- In the editor: **Tools > Session Frontend > Automation**, filter `LunaNova`, run all.
- Headless: `UnrealEditor-Cmd.exe LunaNova.uproject -ExecCmds="Automation RunTests LunaNova; Quit" -unattended -nullrhi -log`
- Content: `python3 Tools/validate_content.py`

## Package a Windows build

`RunUAT.bat BuildCookRun -project="%CD%\LunaNova.uproject" -platform=Win64 -clientconfig=Shipping -build -cook -stage -pak -archive -archivedirectory="%CD%\Build"`

More: [Docs/ARCHITECTURE.md](Docs/ARCHITECTURE.md).
