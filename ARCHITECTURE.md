# Interactive Lessons — Technical Architecture & Stack Map

This document defines the unified architecture, skills, workflows, and tools used to build **Ajyal Almawaheb Interactive Lessons** across multiple AI models.

## 1. Repository Layout

```text
interactive-lessons/
├── AGENTS.md                 # Universal entrypoint for all models
├── PEDAGOGY.md               # Single Source of Truth for learning flow, components, adaptation & mastery
├── CLAUDE.md                 # Claude Code entrypoint -> AGENTS.md + PEDAGOGY.md
├── GEMINI.md                 # Antigravity / Gemini entrypoint -> AGENTS.md + PEDAGOGY.md
├── ARCHITECTURE.md           # This file (technical repository layout & tooling map)
├── CHANGELOG.md              # Append-only shared evolution log
├── STATE.json                # Machine-readable stack manifest
├── .gitignore                # Ignores .claude/, .cursor/, dist/, __pycache__/
├── .agents/
│   ├── rules/                # 6 non-pedagogical technical/protocol rules
│   └── skills/               # 28 canonical interactive-lessons skills (1-level deep)
│       ├── lab-module-skill/ # Technical SCORM 1.2, single-HTML, intro iframe & voice scripts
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

## 2. Technical Pipeline & Tool Routing

> All **pedagogical structure, stage sequence, component behavior, adaptive rules, and voice/feedback policies** live solely in **[PEDAGOGY.md](./PEDAGOGY.md)**.

### Stage A: Technical Packaging, Intro Bridge & Voice Utilities (`lab-module-skill`)
- Follow [INSTRUCTIONS.md](./.agents/skills/lab-module-skill/INSTRUCTIONS.md) for viewport contracts, Three.js camera docking, `window.INTRO` / `postMessage` bridge (`assets/intro/`), SCORM 1.2 (`make_scorm.py`, `scorm.js`), offline single HTML (`bundle_single_html.py`), and batch audio scripts (`process_voice.py`, `openrouter_tts_runner.js`, `voice_review_template.html`).

### Stage B: UI Design, RTL & Motion Libraries
- **Design System & Palettes:** Use `ui-ux-pro-max` (`python .agents/skills/ui-ux-pro-max/scripts/search.py ... --rtl` for Arabic lessons) alongside `.agents/rules/school-identity.md` and `.agents/rules/arabic-rtl-direction.md`.
- **Micro-Interactions & Motion Choreography:** Apply `emil-design-eng`, `choreograph`, and the 8 `gsap-*` skills (using local `vendor/gsap.min.js` offline bundles).

### Stage C: 3D Scenes & Games
- **3D WebGL / WebGPU:** Use the 13 `threejs-*` skills.
- **2D & Browser Games:** Use `game-development`, `web-games`, and `2d-games`.

### Stage D: Media & Voice Tool Workflows
- **Audio Generation Tools:** Follow `.agents/rules/audio-tts-workflow.md` (`generate-speech` + `ffmpeg` `-16 LUFS`, or `elevenlabs` MCP).
- **Image & Video Tools:** Follow `.agents/rules/media-generation-workflow.md` (`canva` MCP or Gemini / AI Studio / Google Flow via `custom-browser` MCP).

### Stage E: Automated Verification Stack
- Headless Playwright suite using HTTP/1.1 local static serving + `window.API` SCORM mock + reduced-motion parity checks across `1366x768` and `1024x768`.

---

## 3. Connected Tools & Runtime Dependencies
- **MCP Servers:** `custom-browser` (active Chrome profile), `canva`, `elevenlabs`
- **Antigravity Plugins:** `canva`, `figma`, `gsheets`
- **Local CLI Runtimes:** `python` (3.13+), `git`, `node` / `npx`, `ffmpeg`
