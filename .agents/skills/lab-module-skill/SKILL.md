---
name: lab-module-skill
description: >-
  Technical packaging, SCORM 1.2, single-HTML bundler, intro iframe messaging,
  audio processing scripts, and Playwright/SCORM verification pipeline for Ajyal
  Almawaheb interactive lessons. Follow PEDAGOGY.md at the repository root for all
  instructional design, component flow, teacher voice rules, and assessment.
---

# Lab Module Skill (Technical Packaging & Runtime Pipeline)

> **Pedagogy Prerequisite:** All instructional design, stage ordering, component behavior, adaptive routing, color coding, teacher voice rules, and mastery report requirements live exclusively in **[PEDAGOGY.md](../../../PEDAGOGY.md)**. Do not invent or override pedagogical rules here.

## Scope of This Skill (`lab-module-skill`)
This folder provides the **technical implementation scripts and templates** for building and packaging interactive modules:

- [INSTRUCTIONS.md](./INSTRUCTIONS.md) — Technical SCORM 1.2 contract, intro iframe API, 3D docking, voice-kit helper script CLI specs, single-HTML bundling, and Playwright verification checks.
- [assets/intro/](./assets/intro/) — Portal intro iframe template (`intro.html`, `ajyal_portal.mp4`, `img/tri.webp`).
- [scripts/scorm.js](./scripts/scorm.js) — SCORM 1.2 LMS bridge (`res/js/scorm.js`).
- [scripts/make_scorm.py](./scripts/make_scorm.py) — Builds SCORM 1.2 zip (`imsmanifest.xml` targeting `res/index.html`).
- [scripts/process_voice.py](./scripts/process_voice.py) — Silence-trims, normalizes (`-16 LUFS`), and converts audio clips to mono 24 kHz 48 kbps MP3 + speech-rate check.
- [scripts/openrouter_tts_runner.js](./scripts/openrouter_tts_runner.js) — Optional Chrome DevTools batch runner for OpenRouter TTS generation.
- [scripts/voice_review_template.html](./scripts/voice_review_template.html) — Teacher audio QA review template.
- [scripts/bundle_single_html.py](./scripts/bundle_single_html.py) — Bundles assets into a standalone offline single HTML file via blob URLs.
