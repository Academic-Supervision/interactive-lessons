# Ajyal SimBoard 3D (Global Reusable Simulation Engine)

## Global Engine (Shared — Edit Here, Sync via `sync_shared.py`)
- `sim-board-3d.js` — Bundled offline Three.js + OrbitControls 360° diorama viewport, lighting/shadows, sky-level projected barrier triggers, non-overlapping side option drawer, voice-synced `cues[]` spotlighting, proportional motion-to-time physics (`MS_PER_MIN`), live instrument HUD, reduced-motion support, and lesson callback API (`onRun`, `onOutcome`, `onGoalReached`).
- `sim-board-3d.css` — `PEDAGOGY.md` A4 type-floor and zero-scroll layout styles.

## Lesson-Specific Scenario (Lives Inside Each Lesson)
- `res/js/scenario-<unit>.js` — Grade-appropriate labels, barrier choices, evaluation/failure rules, causal coaching text, and `audioCues[]` timestamps synced to that lesson's Sulafat MP3s.
- `res/audio/sim_*.mp3` — Sulafat (`en-GB`, `-16 LUFS`) inquiry & outcome coaching clips.
