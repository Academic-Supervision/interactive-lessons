# Interactive Lessons — Cross-Model Engineering Hub

> Canonical entrypoint for **all AI models and coding agents** (Codex, Cursor, Antigravity/Gemini, Claude Code, and web assistants).

## 1. Mandatory Startup Routine
Before building a new interactive lesson or modifying shared infrastructure:
1. Read `./STATE.json`, the latest entries in `./CHANGELOG.md`, and `./ROADMAP.md` (what phase the work is in).
2. Read **`./PEDAGOGY.md`** (the single canonical source of truth for learning flow, stage order, screen components, adaptation, teacher voice pedagogy, and mastery checks).
2a. **Find the subject.** Work for one subject happens under `subjects/<subject>/` (layout and the global-vs-subject rule: `subjects/README.md`). Read that subject's `README.md` before touching its lessons. Global files (`.agents/`, `scripts/`, the root docs) serve every subject: a change there must not assume one subject's language.
3. **English lessons:** before storyboarding or auditing, run `python3 subjects/english/knowledge/build_index.py --query <target_topic>` and consult: (a) the matching `subjects/english/knowledge/grammar/` card for Workman CCQs, timelines, and phonetic traps; (b) `subjects/english/knowledge/l1-arabic/arabic-l1-error-bank.md` and `subjects/english/knowledge/standards/arabic-pronunciation-and-spelling-profile.md` for realistic distractors, Sulafat audio cues, and Noro diagnostic hints; and (c) the 7 `subjects/english/knowledge/standards/` guardrails plus 2–3 distinct blueprints from `subjects/english/knowledge/mechanics/` (rotating across units).
4. Read `./ARCHITECTURE.md` for tool, skill, and technical packaging routing.
5. Follow technical workflow rules in `./.agents/rules/` (`00-shared-evolution-protocol.md`, `school-identity.md`, `arabic-rtl-direction.md`, `audio-tts-workflow.md`, `media-generation-workflow.md`, `custom-browser-portals.md`).
6. Respect the strict scope boundary: this repository is for **interactive lessons only** — never mix in exams or academic reports.

## 2. Skill Routing Matrix (`.agents/skills/`)
Select and read the relevant `SKILL.md` before writing code:
- **Technical Packaging, SCORM 1.2 & Audio Pipeline Scripts:** `lab-module-skill` (`INSTRUCTIONS.md`)
- **Guide character (Guide Spark v3.3 — Noro, borderless, varied praise) for any lesson or subject:** `lab-module-skill/assets/guide-spark/` (README) — `ARCHITECTURE.md` §4.12, `PEDAGOGY.md` A7
- **ELT Pedagogy Knowledge Library (Waves 1 & 2, English only):** `subjects/english/knowledge/` (`python3 subjects/english/knowledge/build_index.py --query <topic>`) — 91 cards across `standards/`, `l1-arabic/`, `grammar/`, `mechanics/`, and `prompts/`
- **Shared files rule:** files that come from a shared source — global ones in `.agents/skills/lab-module-skill/assets/…`, subject ones in `subjects/<subject>/components/…` (today `res/js/guide-spark.js`, `res/css/guide-spark.css`, `res/js/vendor/compa.scorm.js`, `res/js/scorm.js`, `res/js/lesson-kit.js`, `res/css/lesson-kit.css`, `res/js/lesson-engine.js`, `res/js/lesson-frame.js`, `res/css/lesson-frame.css`, `res/css/lesson-theme.css` (from `subjects/<subject>/theme/`), `res/js/speech-engine-router.js`, `res/js/ajyal-reader.js`, `res/css/ajyal-reader.css`, `res/js/writing-workshop.js`, `res/css/writing-workshop.css`, `res/js/writing-workshop-engine.js`, and since 2026-12-20 also `res/js/sim-board-3d.js` + css, `res/js/telemetry.js`, `res/js/vendor/gsap.min.js`, `res/fonts/lexend-latin-wght.woff2` + licence, `res/assets/logo.png`, `res/intro/intro.html` and the portal videos — the list in `scripts/sync_shared.py` is the authority; a lesson keeps only its own `res/intro/intro-config.js`) are never edited inside a lesson. Edit the source (global: `.agents/skills/lab-module-skill/assets/…`; English Writing Workshop: `subjects/english/components/writing-workshop/`; Arabic writing checker: `subjects/arabic/components/arabic-writing/`), run `python scripts/sync_shared.py`, and keep `python scripts/sync_shared.py --check` clean before delivery.
- **Visual identity of every lesson screen (16:9 canvas, tokens, slide templates, subject colour):** `lab-module-skill/assets/lesson-frame/` (README, *Adding a template*; showcase `showcase/index.html`) — `ARCHITECTURE.md` §4.19
- **UI/UX & Design System Intelligence:** `ui-ux-pro-max` (run `python .agents/skills/ui-ux-pro-max/scripts/search.py "<query>" --design-system` or `--domain` / `--stack`, pass `--rtl` for Arabic UI)
- **UI Interaction Polish & Motion Choreography:** `emil-design-eng`, `choreograph`
- **DOM / SVG / Scroll Motion:** `gsap-core`, `gsap-timeline`, `gsap-scrolltrigger`, `gsap-plugins`, `gsap-react`, `gsap-frameworks`, `gsap-performance`, `gsap-utils`
- **3D WebGL / WebGPU Scenes:** `threejs-fundamentals`, `threejs-materials`, `threejs-lighting`, `threejs-geometry`, `threejs-animation`, `threejs-interaction`, `threejs-loaders`, `threejs-shaders`, `threejs-postprocessing`, `threejs-textures`, `threejs-asset-pipeline`, `threejs-performance`, `threejs-react-three-fiber`
- **Educational Games:** `game-development` (orchestrator), `web-games`, `2d-games`
- **Motion Craft & Review:** `animate`, `design-motion-principles`, `review-animations`, `find-animation-opportunities`, `improve-animations`, `animation-performance`, `apple-design`
- **Lesson words, questions and the LMS report:** `PEDAGOGY.md` A6 (report), A8 (task line, guide line, feedback, titles, buttons), A9 (questions and options); technical side `ARCHITECTURE.md` §4.13–4.14. **Lesson data contract:** a lesson's `lesson-data.js` must pass `.agents/skills/lab-module-skill/contract/lesson.schema.json` (core screen types + approved exceptions; `ARCHITECTURE.md` §4.20) — never add a screen type or an exception entry without the user's approval. GitHub runs the same checks on every pull request (`.github/workflows/lesson-checks.yml`); a red run is never merged. **Before delivery:** `python scripts/lesson_check.py subjects/<subject>/lessons/<lesson> --browser` must show 0 errors. For any isolated/ZIP edit, run a **Mandatory Pre-Delivery Headless Browser Gate** (`ARCHITECTURE.md` Stage E): verify 0 `pageerror`/`console.error`, visible `.card-footer` + `Continue →` in both initial and completed states on every screen, and 0 overflow at `1366×768` and `1024×768` before packaging. `lesson_check.py --browser` now runs this gate itself (`scripts/gate_audit.py`, desktop + tablet profiles, Chromium + WebKit — `ARCHITECTURE.md` §4.16), together with `scripts/media_check.py` (clips, timings, package size, outside hosts). Devices, connection and load budget: `ARCHITECTURE.md` §4.16.
- **Plan and open work:** `ROADMAP.md` (phases, approved decisions, what is next).
- **Explainer Video Clips for video screens (never to build a lesson):** `video-explainer` — read `media-generation-workflow.md` §3 and `ARCHITECTURE.md` §4.11 first; do not edit the skill's own files

## 3. Non-Pedagogical Workspace Rules (`.agents/rules/`)
- `00-shared-evolution-protocol.md` — Sync on startup, edit SSOT only, log every improvement to `CHANGELOG.md` + `STATE.json` + Git.
- `school-identity.md` — Ajyal Al-Mawaheb naming, brand colors and Noro's colours.
- `arabic-rtl-direction.md` — RTL in Arabic lessons (`lang="ar" dir="rtl"`, isolating English and numbers, logical CSS); type and colour come from the Lesson Frame and `school-identity.md`.
- `audio-tts-workflow.md` — TTS generation tools (Google AI Studio / `elevenlabs` MCP), one generated teacher voice (videos included), audio normalization, and word timings (`scripts/audio_timings.py`).
- `media-generation-workflow.md` — Image & video generation tools (`canva` / Gemini / Google Flow via `custom-browser`), code-rendered explainer clips (`video-explainer`), hybrid real-footage + 2.5D programmatic lesson videos (`ARCHITECTURE.md` §4.11b), and mandatory Islamic cultural visual screening.
- `custom-browser-portals.md` — External authenticated portal access via `custom-browser` MCP.

## 4. Shared Evolution Rule (Critical)
When **any model** improves a skill, rule, template, or script in this repo:
1. Edit the canonical file inside this repo (never an isolated copy).
2. Prepend the change summary to `./CHANGELOG.md` and update `./STATE.json`.
3. Commit with `git commit -m "[<ModelName>] <scope>: <summary>"`.
4. Deliver through a pull request, never by pushing to `main`.
5. **Never merge on red (2026-12-18, the user's rule).** An agent never merges a pull request, never asks the user to merge it, and never bypasses branch protection while any *Lesson checks* job on its latest commit is red or still running. Fix the cause and push again; if the failure is not the change's own, say so in the pull request with the evidence and leave the merge to the user. GitHub on this plan shows a red check but does not lock the merge button, so this rule is the lock.
6. Run `pwsh/powershell -File ./scripts/setup-links.ps1` only if new top-level skills were added and need linking into `.claude/`, `.cursor/`, or global agent directories.
