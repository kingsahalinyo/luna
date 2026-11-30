# Luna & Nova: handoff kit for Claude Code

This folder is everything Claude Code needs to rebuild Luna & Nova into a finished, voice-acted astronomy game for ages 6-12.

## Files, in reading order

| File | What it is |
|---|---|
| `01-review-of-moon-slice.md` | Honest review of the current Moon slice: what to keep, and every graphics, UI, voice and code problem to fix |
| `02-master-plan.md` | Product, non-negotiables, architecture, team, phases with gates, definition of done, risks |
| `03-claude-code-prompts.md` | The prompts to paste into Claude Code, one per phase, plus a QA prompt |
| `04-art-bible.md` | Style rules, cast, palette, UI kit, Moon asset list with IDs, AI image prompt template, Rive animation list |
| `05-voice-and-audio.md` | Casting, line-ID format, recording spec, mix, SFX list, music cues |
| `06-content-bible.md` | Every world and mission: mechanic, misconception, reveal, space word, sources |
| `../CLAUDE.md` | Standing rules Claude Code reads in every session |

Also read: the research report `Kids space game design research.md` (project files, `research/`).

## How to start
1. Open Claude Code on `kingsahalinyo/luna`.
2. Paste **Prompt 0** from `03-claude-code-prompts.md`. Answer its questions.
3. Paste **Prompt 1** (Phase 0). Approve the style tile.
4. Meanwhile, start Phase 1 (below) with people and tools.

## What people must supply (Claude Code can't make these)

| Item | Who | Spec |
|---|---|---|
| Character model sheets for Luna, Nova, Orbit, Captain Cosmo | Founders, with the AI image tool used for the original art | `04-art-bible.md` section 2 |
| Moon world backgrounds and props | Founders | `04-art-bible.md` section 5 |
| Rive rigs (4 characters) | Freelance Rive animator | `04-art-bible.md` section 7 |
| Voice recordings | Voice actors (Luna: young-sounding adult or a child with consent) | `05-voice-and-audio.md` |
| Music (theme, ship, Moon, stings) | Composer, with an app-use licence | `05-voice-and-audio.md` section 6 |
| ElevenLabs API key (scratch VO, adult voices only) | Founders, stored as a secret | — |
| Android signing key | Founders, stored as GitHub secrets | — |
| Science review per world | A teacher or astronomer | `06-content-bible.md` |
| Child playtesters | 5 per age band per gate | `02-master-plan.md` section 5 |

## Rough timeline
Phase 0: 1 week. Phase 1 (art and voice, in parallel): 2-4 weeks. Phase 2 (Moon remaster): 2 weeks. Each new world: about 2 weeks. Release: 1 week.
