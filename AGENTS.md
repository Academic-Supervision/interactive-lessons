# Interactive Lessons — the one entry point for every AI model

> For Claude Code, Antigravity/Gemini, Cursor, Codex and web assistants alike. `CLAUDE.md` and `GEMINI.md`
> only point here.

This repository builds **interactive lessons only** (SCORM 1.2 packages for the school's LMS): never exams or
academic reports.

## 1. Read the skill first

Before you plan, build, review or change a lesson, read
**[`.agents/skills/lesson-authoring/SKILL.md`](./.agents/skills/lesson-authoring/SKILL.md)** in full and follow it.
It says what to read next, the six stages and the file each one hands over, what is required and what is free,
when to stop for the supervisor's approval, and how to prove the work is done. If your tool does not load
skills by itself, open the file and read it: the instructions are the same for every model.

## 2. Where everything lives

| What | Where |
|---|---|
| What to do and when (behaviour, stages, guards) | `.agents/skills/lesson-authoring/` |
| The tools and how each works (Lesson Frame, Noro, engine, kits, contract, SCORM, voice scripts) | `.agents/skills/lab-module-skill/` (list: `TOOLS.md`) |
| Which skills are the system and which are general references | `.agents/skills/README.md` |
| How lessons teach (rules with ids such as `A9.4`) | `PEDAGOGY.md` |
| How lessons are built technically | `ARCHITECTURE.md` |
| Voice, media, RTL, school identity, outside portals | `.agents/rules/` |
| A subject's language, voice, colour, components and lessons | `subjects/<subject>/README.md` (rules: `subjects/README.md`) |
| What changed, what is open, current versions | `CHANGELOG.md`, `ROADMAP.md`, `STATE.json` |

## 3. Rules every model keeps

1. **Shared files are edited at their source only.** A file that `scripts/sync_shared.py` copies into lessons
   is never edited inside a lesson: edit the source, run `python scripts/sync_shared.py`, and keep
   `python scripts/sync_shared.py --check` clean. The list in `sync_shared.py` is the authority.
2. **Log every improvement.** A change to a skill, rule, pedagogy doc, template or script is added at the top of
   `CHANGELOG.md`, recorded in `STATE.json`, and committed as `[<ModelName>] <scope>: <summary>`.
3. **Deliver through a pull request**, never by pushing to `main`. GitHub runs *Lesson checks* on it
   (`.github/workflows/lesson-checks.yml`).
4. **Never merge on red (2026-12-18, the supervisor's rule).** An agent never merges a pull request, never asks
   for it to be merged, and never bypasses branch protection while any *Lesson checks* job on its latest commit
   is red or still running. Fix the cause and push again; if the failure is not the change's own, show it with
   the same check on `main`, say so in the pull request, and leave the merge to the supervisor. GitHub on this
   plan shows a red check but does not lock the merge button, so this rule is the lock.
5. **Docs stay true.** `python scripts/doc_check.py` must pass: every `PEDAGOGY.md` rule has a guard, and every
   path the instructions name exists.
6. Run `pwsh -File ./scripts/setup-links.ps1` only when a new top-level skill folder must be linked into
   `.claude/`, `.cursor/` or global agent directories.
