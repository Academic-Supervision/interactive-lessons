# Interactive Lessons — Cross-Model Engineering Hub

> Canonical entrypoint for **all AI models and coding agents** (Codex, Cursor, Antigravity/Gemini, Claude Code, and web assistants).

## 1. Mandatory Startup Routine
Before building a new interactive lesson or modifying shared infrastructure:
1. Read `./STATE.json` and the latest entries in `./CHANGELOG.md`.
2. Read `./ARCHITECTURE.md` for the full tool, skill, and pipeline routing map.
3. Follow all rules in `./.agents/rules/` (especially `00-shared-evolution-protocol.md`).
4. Respect the strict scope boundary: this repository is for **interactive lessons only** — never mix in exams or academic reports.

## 2. Skill Routing Matrix (`.agents/skills/`)
Select and read the relevant `SKILL.md` before writing code:
- **Interactive School Module / SCORM / Single HTML Pipeline:** `lab-module-skill` (must read `INSTRUCTIONS.md` completely)
- **UI/UX & Design System Intelligence:** `ui-ux-pro-max` (run `python .agents/skills/ui-ux-pro-max/scripts/search.py "<query>" --design-system` or `--domain` / `--stack`, pass `--rtl` for Arabic UI)
- **UI Interaction Polish & Motion Choreography:** `emil-design-eng`, `choreograph`
- **DOM / SVG / Scroll Motion:** `gsap-core`, `gsap-timeline`, `gsap-scrolltrigger`, `gsap-plugins`, `gsap-react`, `gsap-frameworks`, `gsap-performance`, `gsap-utils`
- **3D WebGL / WebGPU Scenes:** `threejs-fundamentals`, `threejs-materials`, `threejs-lighting`, `threejs-geometry`, `threejs-animation`, `threejs-interaction`, `threejs-loaders`, `threejs-shaders`, `threejs-postprocessing`, `threejs-textures`, `threejs-asset-pipeline`, `threejs-performance`, `threejs-react-three-fiber`
- **Educational Games:** `game-development` (orchestrator), `web-games`, `2d-games`

## 3. Shared Rules Summary (`.agents/rules/`)
- `00-shared-evolution-protocol.md` — Sync on startup, edit SSOT only, log every improvement to `CHANGELOG.md` + `STATE.json` + Git.
- `school-identity.md` — Ajyal Almawaheb naming (`مدارس أجيال المواهب` without tashkeel / `Ajyal Almawaheb Schools`) and brand colors.
- `arabic-rtl-direction.md` — Strict RTL rules (`dir="rtl"`, `unicode-bidi: embed`, `Alexandria` / `IBM Plex Sans Arabic`, INT eLearning tokens).
- `interactive-teacher-guidance.md` — Teacher studio voice leads learning (instructions, CCQs, guiding hints); **never** use browser `speechSynthesis` or jarring synthetic `SND.*` buzzers.
- `audio-tts-workflow.md` — Primary: Google AI Studio (`generate-speech`) + `ffmpeg` trim & `-16 LUFS` normalization; Fallback: `elevenlabs` MCP (or `openrouter_tts_runner.js` in `lab-module-skill`).
- `media-generation-workflow.md` — Images via `canva` MCP or Google AI Studio / Gemini via `custom-browser`; video via Gemini AI or Google Flow via `custom-browser`.
- `custom-browser-portals.md` — Always use `custom-browser` MCP for authenticated external web portals/dashboards, never isolated headless browser subagents.

## 4. Shared Evolution Rule (Critical)
When **any model** improves a skill, rule, template, or script in this repo:
1. Edit the canonical file inside this repo (never an isolated copy).
2. Prepend the change summary to `./CHANGELOG.md` and update `./STATE.json`.
3. Commit with `git commit -m "[<ModelName>] <scope>: <summary>"`.
4. Run `pwsh/powershell -File ./scripts/setup-links.ps1` only if new top-level skills were added and need linking into `.claude/`, `.cursor/`, or global agent directories.
