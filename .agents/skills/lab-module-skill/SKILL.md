---
name: lab-module-skill
description: >-
  Interactive primary/elementary lesson and science lab module builder for Ajyal
  Almawaheb Schools (SCORM 1.2 for res/index.html 4:3 iframe or standalone
  offline single HTML). Covers constructivist station design, Three.js / 2D
  simulations, Gemini / Studio teacher-voice TTS pipeline (ffmpeg normalization
  and voice review), Playwright playthrough verification, and packaging scripts.
  Use whenever creating, updating, or packaging an interactive school lesson or
  lab module.
---

# Lab Module Skill (Interactive Lessons & SCORM Pipeline)

> **Mandatory Entry Rule:** Before planning or editing any lesson module, read [INSTRUCTIONS.md](./INSTRUCTIONS.md) completely in this directory and follow its workflow, pedagogical constraints, SCORM `res/` structure, and testing checklist.

## Key Files in This Skill

- [INSTRUCTIONS.md](./INSTRUCTIONS.md) — Complete pedagogy, layout, 3D/2D simulation, TTS voice pipeline, SCORM 1.2, and Playwright testing spec.
- [README.md](./README.md) — Quick overview for teachers and multiple AI tools.
- [assets/intro/](./assets/intro/) — Ready Ajyal portal intro template (`intro.html`, `ajyal_portal.mp4`, `img/tri.webp`, `img/world.jpg`).
- [scripts/scorm.js](./scripts/scorm.js) — SCORM 1.2 bridge (`res/js/scorm.js`).
- [scripts/make_scorm.py](./scripts/make_scorm.py) — Builds the Ajyal LMS SCORM zip (`imsmanifest.xml` pointing to `res/index.html`).
- [scripts/process_voice.py](./scripts/process_voice.py) — Trims silence, normalizes (`loudnorm`), and outputs mono 24 kHz 48 kbps MP3 clips + rate report.
- [scripts/openrouter_tts_runner.js](./scripts/openrouter_tts_runner.js) — Browser runner for batch TTS generation.
- [scripts/voice_review_template.html](./scripts/voice_review_template.html) — Teacher audio review sheet template.
- [scripts/bundle_single_html.py](./scripts/bundle_single_html.py) — Bundles assets into a single offline HTML file via blob URLs.
