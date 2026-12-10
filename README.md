# Interactive Lessons — Ajyal Al-Mawaheb Schools

Interactive SCORM 1.2 lessons (English, Grade 5 first). Start with [`AGENTS.md`](./AGENTS.md); pedagogy lives in [`PEDAGOGY.md`](./PEDAGOGY.md), technique in [`ARCHITECTURE.md`](./ARCHITECTURE.md).

## Folder layout

| Folder | What lives there | Rule |
|---|---|---|
| `lessons/<id>/` | One lesson: `imsmanifest.xml`, `VOICE_SCRIPT.md`, `voice_lines.json`, `res/` (the SCO), optional `video-src/` | A lesson lives **only** here. No lesson files at the root. |
| `lessons/<id>/res/js/` shared copies | `guide-spark.js`, `scorm.js`, `lesson-kit.js`, `speech-engine-router.js` (+ css) | Never edit in a lesson: edit the source, run `python scripts/sync_shared.py`. |
| `.agents/skills/lab-module-skill/assets/` | Sources of every shared module (Guide Spark, Lesson Kit, Reading Stage, Sim Board, Writing Workshop, Arabic writing checker, **Speech Engine**) | Single source of truth. |
| `.agents/skills/`, `.agents/rules/`, `.agents/presets/` | Agent skills, workflow rules, presets | See `AGENTS.md` §2–3. |
| `knowledge/` | ELT pedagogy cards (`build_index.py --query <topic>`) | Read before storyboarding. |
| `scripts/` | Checks and build tools (`lesson_check.py`, `sync_shared.py`, `audio_timings.py`, `make_scorm.py` in the skill) | `lesson_check.py --browser` = 0 errors before delivery. |
| `design/` | Character and brand design sources (Noro kit, legacy guide images) | Not shipped in lessons. |
| `archive/skill-imports/` | Downloaded upstream skill packs not installed yet | Reference only. |
| `dist/` | Built SCORM zips | Ignored by git. |

`scripts/tidy-workspace.ps1` moves an older local folder into this layout (dry run first, then `-Apply`).
