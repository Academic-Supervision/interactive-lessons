# Interactive Lessons — Ajyal Al-Mawaheb Schools

Interactive SCORM 1.2 lessons for several subjects (English first, Arabic next). Start with [`AGENTS.md`](./AGENTS.md); pedagogy lives in [`PEDAGOGY.md`](./PEDAGOGY.md), technique in [`ARCHITECTURE.md`](./ARCHITECTURE.md).

## Folder layout

The repository has two halves: **global** files that serve every subject, and **subject** folders that hold
what belongs to one subject only. Full rules and how to add a subject: [`subjects/README.md`](./subjects/README.md).

### Global — every subject

| Folder | What lives there | Rule |
|---|---|---|
| `AGENTS.md`, `PEDAGOGY.md` Part A, `ARCHITECTURE.md`, `ROADMAP.md`, `CHANGELOG.md`, `STATE.json` | Entry point, general teaching rules, technique, plan, log | One copy for all subjects. |
| `.agents/skills/lab-module-skill/assets/` | Sources of the shared modules every subject may load: Lesson Frame (the one look: 16:9 canvas, tokens, slide templates, showcase), Guide Spark (Noro), Lesson Kit, Lesson Engine, Reading Stage (AjyalReader), Sim Board, Speech Engine, telemetry, the portal intro and its videos, GSAP and the school logo | Single source of truth; copied into lessons by `sync_shared.py`. |
| `.agents/skills/`, `.agents/rules/`, `.agents/presets/` | Agent skills, workflow rules, presets | See `AGENTS.md` §2 and the `lesson-authoring` skill. |
| `scripts/` | Checks and build tools (`new_lesson.py` to start a lesson, `tool_index.py` for the toolbox list, `lesson_check.py`, `sync_shared.py`, `doc_check.py` for the instructions, `audio_timings.py`, `make_scorm.py` in the skill) | Work on any lesson in any subject. `lesson_check.py --browser` = 0 errors before delivery. |
| `design/` | Character design sources (the Noro kit) | Not shipped in lessons. |
| `archive/skill-imports/` | The outside sources PEDAGOGY adopted (UX Writing, ID Skills, Web Typography), kept as downloaded | Reference only. |
| `dist/` | Built SCORM zips | Ignored by git. |

### Subject — one subject only (`subjects/<subject>/`)

| Folder | What lives there | Rule |
|---|---|---|
| `subjects/<subject>/README.md` | The subject sheet: language, teacher voice, its lessons, components and sources | Read before working on that subject. |
| `subjects/<subject>/lessons/<id>/` | One lesson: `imsmanifest.xml`, its `PLAN.md` and `REVIEW.md` (stages 2 and 5 of the `lesson-authoring` skill), `VOICE_SCRIPT.md`, `voice_lines.json`, `res/` (the SCO), optional `video-src/` | A lesson lives **only** here. No lesson files at the root. |
| `subjects/<subject>/lessons/<id>/res/js/` shared copies | every file in the `SHARED` list of `scripts/sync_shared.py`: `guide-spark.js` + `vendor/compa.scorm.js` (Noro), `scorm.js`, `lesson-kit.js`, `lesson-frame.js`, `speech-engine-router.js`, the reading stage `ajyal-reader.js`, the sim board `sim-board-3d.js`, `telemetry.js`, GSAP, the Lexend font, the logo, the portal page `intro/intro.html` and its videos (+ their css), the subject's `lesson-theme.css` and its own components. A lesson's portal settings are its own `intro/intro-config.js` | Never edit in a lesson: edit the source, run `python scripts/sync_shared.py`. |
| `subjects/<subject>/theme/lesson-theme.css` | The subject's one colour for the Lesson Frame (English: blue, Arabic: terracotta) | Five values only; copied only into that subject's lessons. |
| `subjects/<subject>/components/` | Modules that only make sense in that subject's language (English: Writing Workshop with Harper; Arabic: the writing checker with Ayaspell) | Copied only into that subject's lessons. |
| `subjects/<subject>/knowledge/` | The subject's teaching sources (English: ELT cards, `build_index.py --query <topic>`) | Read before storyboarding. |

Subjects today: **English** (`subjects/english/`, three EW5 Unit 3 lessons) and **Arabic** (`subjects/arabic/`: the Arabic writing checker with its pilot page; ready for its first lesson).

`scripts/tidy-workspace.ps1` moves an older local folder into this layout (dry run first, then `-Apply`).
