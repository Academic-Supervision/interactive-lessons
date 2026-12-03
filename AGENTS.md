# Interactive Lessons — Cross-Model Engineering Hub

> Canonical entrypoint for **all AI models and coding agents** (Codex, Cursor, Antigravity/Gemini, Claude Code, and web assistants).

## 1. Mandatory Startup Routine
Before building a new interactive lesson or modifying shared infrastructure:
1. Read `./STATE.json`, the latest entries in `./CHANGELOG.md`, and `./ROADMAP.md` (what phase the work is in).
2. Read **`./PEDAGOGY.md`** (the single canonical source of truth for learning flow, stage order, screen components, adaptation, teacher voice pedagogy, and mastery checks).
3. Read `./ARCHITECTURE.md` for tool, skill, and technical packaging routing.
4. Follow technical workflow rules in `./.agents/rules/` (`00-shared-evolution-protocol.md`, `school-identity.md`, `arabic-rtl-direction.md`, `audio-tts-workflow.md`, `media-generation-workflow.md`, `custom-browser-portals.md`).
5. Respect the strict scope boundary: this repository is for **interactive lessons only** — never mix in exams or academic reports.

## 2. Skill Routing Matrix (`.agents/skills/`)
Select and read the relevant `SKILL.md` before writing code:
- **Technical Packaging, SCORM 1.2 & Audio Pipeline Scripts:** `lab-module-skill` (`INSTRUCTIONS.md`)
- **Guide character (Guide Spark) for any lesson or subject:** `lab-module-skill/assets/guide-spark/` (README) — `ARCHITECTURE.md` §4.12, `PEDAGOGY.md` A7
- **Shared files rule:** files that come from a shared source (today `res/js/guide-spark.js`, `res/css/guide-spark.css`, `res/js/scorm.js`, `res/js/lesson-kit.js`, `res/css/lesson-kit.css`) are never edited inside a lesson. Edit the source in `.agents/skills/lab-module-skill/assets/…`, run `python scripts/sync_shared.py`, and keep `python scripts/sync_shared.py --check` clean before delivery.
- **UI/UX & Design System Intelligence:** `ui-ux-pro-max` (run `python .agents/skills/ui-ux-pro-max/scripts/search.py "<query>" --design-system` or `--domain` / `--stack`, pass `--rtl` for Arabic UI)
- **UI Interaction Polish & Motion Choreography:** `emil-design-eng`, `choreograph`
- **DOM / SVG / Scroll Motion:** `gsap-core`, `gsap-timeline`, `gsap-scrolltrigger`, `gsap-plugins`, `gsap-react`, `gsap-frameworks`, `gsap-performance`, `gsap-utils`
- **3D WebGL / WebGPU Scenes:** `threejs-fundamentals`, `threejs-materials`, `threejs-lighting`, `threejs-geometry`, `threejs-animation`, `threejs-interaction`, `threejs-loaders`, `threejs-shaders`, `threejs-postprocessing`, `threejs-textures`, `threejs-asset-pipeline`, `threejs-performance`, `threejs-react-three-fiber`
- **Educational Games:** `game-development` (orchestrator), `web-games`, `2d-games`
- **Motion Craft & Review:** `animate`, `design-motion-principles`, `review-animations`, `find-animation-opportunities`, `improve-animations`, `animation-performance`, `apple-design`
- **Lesson words, questions and the LMS report:** `PEDAGOGY.md` A6 (report), A8 (task line, guide line, feedback, titles, buttons), A9 (questions and options); technical side `ARCHITECTURE.md` §4.13–4.14. **Before delivery:** `python scripts/lesson_check.py lessons/<lesson> --browser` must show 0 errors.
- **Plan and open work:** `ROADMAP.md` (phases, approved decisions, what is next).
- **Explainer Video Clips for video screens (never to build a lesson):** `video-explainer` — read `media-generation-workflow.md` §3 and `ARCHITECTURE.md` §4.11 first; do not edit the skill's own files

## 3. Non-Pedagogical Workspace Rules (`.agents/rules/`)
- `00-shared-evolution-protocol.md` — Sync on startup, edit SSOT only, log every improvement to `CHANGELOG.md` + `STATE.json` + Git.
- `school-identity.md` — Ajyal Al-Mawaheb naming and brand colors.
- `arabic-rtl-direction.md` — Technical RTL markup (`dir="rtl"`, `unicode-bidi`, Arabic typography).
- `audio-tts-workflow.md` — TTS generation tools (Google AI Studio / `elevenlabs` MCP), one generated teacher voice (videos included), audio normalization, and word timings (`scripts/audio_timings.py`).
- `media-generation-workflow.md` — Image & video generation tools (`canva` / Gemini / Google Flow via `custom-browser`) and code-rendered explainer clips (`video-explainer`).
- `custom-browser-portals.md` — External authenticated portal access via `custom-browser` MCP.

## 4. Shared Evolution Rule (Critical)
When **any model** improves a skill, rule, template, or script in this repo:
1. Edit the canonical file inside this repo (never an isolated copy).
2. Prepend the change summary to `./CHANGELOG.md` and update `./STATE.json`.
3. Commit with `git commit -m "[<ModelName>] <scope>: <summary>"`.
4. Run `pwsh/powershell -File ./scripts/setup-links.ps1` only if new top-level skills were added and need linking into `.claude/`, `.cursor/`, or global agent directories.
