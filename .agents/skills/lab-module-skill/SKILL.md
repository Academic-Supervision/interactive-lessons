---
name: lab-module-skill
description: >-
  Technical packaging, SCORM 1.2, single-HTML bundler, intro iframe messaging,
  audio processing scripts, and Playwright/SCORM verification pipeline for Ajyal
  Al-Mawaheb interactive lessons. Follow PEDAGOGY.md at the repository root for all
  instructional design, component flow, teacher voice rules, and assessment.
---

# Lab Module Skill (Technical Packaging & Runtime Pipeline)

> **Pedagogy Prerequisite:** All instructional design, stage ordering, component behavior, adaptive routing, color coding, teacher voice rules, and mastery report requirements live exclusively in **[PEDAGOGY.md](../../../PEDAGOGY.md)**. Do not invent or override pedagogical rules here.

## The toolbox at a glance

[`TOOLS.md`](./TOOLS.md) lists every shared tool with what it is for, when to use it and when not, what it reads
from the lesson, how a lesson loads it, and the rules and checks behind it. It is generated from each tool's
`tool.json` by `python scripts/tool_index.py`; GitHub fails a change that leaves a shared file without a tool or
the list out of date. Choose a lesson's tools from it.

## Scope of This Skill (`lab-module-skill`)
This folder provides the **technical implementation scripts and templates** for building and packaging interactive modules:

- [INSTRUCTIONS.md](./INSTRUCTIONS.md) — Technical SCORM 1.2 contract, intro iframe API, 3D docking, voice-kit helper script CLI specs, single-HTML bundling, and Playwright verification checks.
- [assets/intro/](./assets/intro/) — Portal intro iframe template (`intro.html`, `ajyal_portal.mp4`, `img/tri.webp`).
- [assets/guide-spark/](./assets/guide-spark/) — Guide Spark v3.3, Noro, the lesson guide character for every subject: `guide-spark.js` (the bridge), `guide-spark.css`, `vendor/compa.scorm.js` (the Noro engine) and wiring steps (`README.md`).
- [assets/lesson-frame/](./assets/lesson-frame/) — Lesson Frame (shared): the fixed 16:9 canvas, design tokens, header/progress/footer and the nine registered slide templates; subject colour in `subjects/<subject>/theme/`; showcase page and *Adding a template* in its README (`ARCHITECTURE.md` §4.19).
- [assets/lesson-kit/](./assets/lesson-kit/) — Lesson Kit (shared): answer-option order with the anti-streak rule, the task line under the title, progress slots (`ARCHITECTURE.md` §4.13).
- [scripts/scorm.js](./scripts/scorm.js) — SCORM 1.2 LMS bridge v2, a shared source copied to `res/js/scorm.js` by `scripts/sync_shared.py`: four contact points, save guard, final report with colour-banded objectives (`ARCHITECTURE.md` §4.14).
- [scripts/make_scorm.py](./scripts/make_scorm.py) — Checks the lesson, then builds the SCORM 1.2 zip (`imsmanifest.xml` targeting `res/index.html`, identifier kept from the lesson); `--check` only checks.
- [scripts/process_voice.py](./scripts/process_voice.py) — Silence-trims, normalizes (`-16 LUFS`), and converts audio clips to mono 24 kHz 48 kbps MP3 + speech-rate check.
- [scripts/openrouter_tts_runner.js](./scripts/openrouter_tts_runner.js) — Optional Chrome DevTools batch runner for OpenRouter TTS generation.
- [scripts/voice_review_template.html](./scripts/voice_review_template.html) — Teacher audio QA review template.
- [scripts/bundle_single_html.py](./scripts/bundle_single_html.py) — Bundles assets into a standalone offline single HTML file via blob URLs.

Before delivery, run `python scripts/lesson_check.py subjects/<subject>/lessons/<lesson> --browser` from the repository root (0 errors in all four QA layers).
