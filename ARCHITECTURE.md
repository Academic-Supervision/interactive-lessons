# Interactive Lessons — Technical Architecture & Stack Map

This document defines the unified architecture, skills, workflows, and tools used to build **Ajyal Almawaheb Interactive Lessons** across multiple AI models.

## 1. Repository Layout

```text
interactive-lessons/
├── AGENTS.md                 # Universal entrypoint for all models
├── CLAUDE.md                 # Claude Code entrypoint -> AGENTS.md
├── GEMINI.md                 # Antigravity / Gemini entrypoint -> AGENTS.md
├── ARCHITECTURE.md           # This file
├── CHANGELOG.md              # Append-only shared evolution log
├── STATE.json                # Machine-readable stack manifest
├── .gitignore                # Ignores .claude/, .cursor/, dist/, __pycache__/
├── .agents/
│   ├── rules/                # 7 interactive-lessons rules
│   └── skills/               # 28 canonical interactive-lessons skills (1-level deep)
│       ├── lab-module-skill/ # SCORM 1.2 & single-HTML pipeline + intro + scripts
│       ├── ui-ux-pro-max/    # Design intelligence + Python BM25 search
│       ├── emil-design-eng/  # UI polish & micro-interaction craft
│       ├── choreograph/      # Multi-element animation sequencing
│       ├── gsap-*/ (8)       # GreenSock animation suite
│       ├── threejs-*/ (13)   # Three.js WebGL/WebGPU suite
│       ├── game-development/ # Game orchestrator (web-games & 2d-games)
│       ├── web-games/        # Browser 2D/3D/hybrid DOM+canvas game patterns
│       └── 2d-games/         # Sprites, tilemaps, 2D physics, cameras, genres
├── .claude/skills/           # Local NTFS Junction -> ../.agents/skills (gitignored)
├── .cursor/skills/           # Local NTFS Junction -> ../.agents/skills (gitignored)
├── lessons/                  # Interactive lesson source & build workspaces
└── scripts/
    ├── setup-links.ps1       # Recreates project & optional global NTFS junctions
    └── export-web-bundle.ps1 # Generates dist/INTERACTIVE_LESSONS_BUNDLE.md for web chats
```

> **Isolation Rule:** School exam and academic report skills (`academic-report-designer`, `ajyal-exams`, `exam-paper`) are strictly **excluded** from this repository and remain isolated in global user configuration.

---

## 2. Functional Pipeline & Skill Selection

### Stage A: Pedagogy, Structure & Packaging (`lab-module-skill`)
- Follow [INSTRUCTIONS.md](./.agents/skills/lab-module-skill/INSTRUCTIONS.md) for constructivist primary/elementary lessons, fixed 16:9 (`1280x720`) viewport scaling, SCORM 1.2 (`res/index.html` inside `imsmanifest.xml`), or single offline HTML (`bundle_single_html.py`).
- Intro template lives in `.agents/skills/lab-module-skill/assets/intro/`.
- Core packaging & audio scripts:
  - `scripts/scorm.js`
  - `scripts/make_scorm.py`
  - `scripts/process_voice.py`
  - `scripts/openrouter_tts_runner.js`
  - `scripts/voice_review_template.html`
  - `scripts/bundle_single_html.py`

### Stage B: UI Design, RTL & Craft
- **Design System & Palettes:** Use `ui-ux-pro-max` (`python .agents/skills/ui-ux-pro-max/scripts/search.py ... --rtl` for Arabic lessons) alongside `school-identity.md` and `arabic-rtl-direction.md`.
- **Micro-Interactions & Polish:** Apply `emil-design-eng` and `choreograph` for snappy transitions (`< 300ms`), custom `cubic-bezier` curves, interruptible state transitions, and origin-aware popovers.
- **DOM / Timeline / Scroll Motion:** Use `gsap-core`, `gsap-timeline`, `gsap-scrolltrigger`, `gsap-plugins`, `gsap-react`, `gsap-frameworks`, `gsap-performance`, `gsap-utils`.

### Stage C: 3D Simulations & Educational Games
- **3D Scenes (WebGL / WebGPU / R3F):** Use the 13 `threejs-*` skills (`threejs-fundamentals`, `threejs-materials`, `threejs-lighting`, `threejs-geometry`, `threejs-animation`, `threejs-interaction`, `threejs-loaders`, `threejs-shaders`, `threejs-postprocessing`, `threejs-textures`, `threejs-asset-pipeline`, `threejs-performance`, `threejs-react-three-fiber`).
- **2D & Browser Games / Hybrid DOM+Canvas Challenges:** Use `game-development`, `web-games`, and `2d-games`.

### Stage D: Teacher Voice & Visual Media
- **Teacher Voice (`interactive-teacher-guidance.md` + `audio-tts-workflow.md`):**
  - Studio/recorded teacher voice leads instructions, CCQs, and hints. Never use `speechSynthesis` or jarring synthetic `SND.*` buzzers.
  - Primary generation: Google AI Studio (`generate-speech`) via active Chrome session (`custom-browser`) + `ffmpeg` trim & `-16 LUFS` normalization (`process_voice.py`).
  - Secondary / batch alternatives: `elevenlabs` MCP or `openrouter_tts_runner.js`.
- **Images & Video (`media-generation-workflow.md`):**
  - Images: `canva` MCP or Google AI Studio / Gemini AI via `custom-browser`.
  - Video: Gemini AI or Google Flow via `custom-browser`.

### Stage E: Verification Before Delivery
- Full automated Playwright playthrough (zero console/page errors, no clipping/overflow at `1366x768` and iPad/mobile landscape, screenshots per step).
- Complete audio coverage check (every runtime line mapped, no duplicates).
- Mock `window.API` SCORM playthrough (`LMSInitialize -> incomplete -> completed` + student name on certificate).

---

## 3. Connected Tools & Runtime Dependencies
- **MCP Servers:** `custom-browser` (active Chrome profile), `canva`, `elevenlabs`
- **Antigravity Plugins:** `canva`, `figma`, `gsheets`
- **Local CLI Runtimes:** `python` (3.13+), `git`, `node` / `npx`, `ffmpeg`
