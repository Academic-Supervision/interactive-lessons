# Changelog — Interactive Lessons Architecture

> Every AI model (Gemini / Antigravity, Claude Code, Cursor, Codex) must read the latest entries at session start and prepend an entry whenever it modifies shared skills, rules, scripts, templates, or architecture.

---

## [2026-12-01] | Model: Gemini (Antigravity) | Scope: lessons/ew5-u3-grammar (First Reference Model)
- **Added:** Upgraded `ew5_u3_grammar_v2` into `lessons/ew5-u3-grammar/` as the first reference interactive lesson model applying `ui-ux-pro-max`, `emil-design-eng`, `choreograph`, `gsap-core`, `gsap-timeline`, and `gsap-performance`.
- **Design & Accessibility Upgrades (`lesson.css`, `intro.html`):**
  - Replaced all `transition: all` rules with explicit property transitions using custom easing tokens (`--ease-out: cubic-bezier(0.23, 1, 0.32, 1)`, `--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1)`).
  - Added tactile `:active` press feedback (`scale(0.97)`), touch-safe `@media (hover: hover) and (pointer: fine)` wrappers, `:focus-visible` keyboard outlines, `tabular-nums` on HUD/progress counters, origin-aware tooltips (`scale(0.96)` entry), softened `intro.html` dissolve flash, and full `@media (prefers-reduced-motion: reduce)` fallbacks.
- **Animation & Choreography Upgrades (`lesson-player.js`, `res/js/vendor/gsap.min.js`):**
  - Bundled GSAP `3.15.1` offline (`res/js/vendor/gsap.min.js`, registered in `imsmanifest.xml`) with zero external CDN reliance.
  - Replaced `left`/`top` CSS transitions in `flyCapsule` with GPU-composited GSAP `x`/`y`/`scale`/`autoAlpha` transforms.
  - Replaced nested `setTimeout` chains in the 3rd Form Machine with a labeled, interruptible `gsap.timeline()` supporting live `Slow-Mo` `timeScale` switching and clean cancellation (`activeMachineTl.kill()` / `activeFlightTl.kill()`).
  - Added first-visit non-uniform entrance choreography (`choreographFirstEntrance`) for Hero, Rule Anchor, and Finale cards, subtle HUD delta pulses (`pulseHudCounter`), and removed dead `SND` / `playSuccessChime` / `playForgeTone` stubs.
- **Verified:** Automated Playwright playthrough across all 27 screens on `1366x768` (desktop) and `1024x768` (`prefers-reduced-motion: reduce`), zero console/page/HTTP errors, zero overflow, interruption safety, and mock SCORM 1.2 (`incomplete -> completed`).
- **Files:** `lessons/ew5-u3-grammar/*`.
- **Action for Other Models:** Use `lessons/ew5-u3-grammar/` (local GSAP 3.15.1 bundle, custom CSS motion tokens, interruptible `gsap.timeline()`, and reduced-motion guards) as the baseline blueprint for all subsequent interactive lessons.

---

## [2026-12-01] | Model: Gemini (Antigravity) | Scope: repository-bootstrap
- **Added:** Initialized the unified cross-model Interactive Lessons repository with strict scope isolation (interactive lessons only; exams and academic reports remain excluded).
- **Skills Bundled (28):**
  - Extracted `lab-module-skill` from `lab-module-skill-updated.zip` and added standardized `SKILL.md` frontmatter.
  - Added `ui-ux-pro-max`, `emil-design-eng`, `choreograph`, `gsap-*` (8), `threejs-*` (13), and `game-development` + `web-games` + `2d-games` (3).
- **Rules Added (7):** `00-shared-evolution-protocol.md` plus `school-identity.md`, `arabic-rtl-direction.md`, `interactive-teacher-guidance.md`, `audio-tts-workflow.md`, `media-generation-workflow.md`, `custom-browser-portals.md`.
- **Automation & Linking:** Created `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `ARCHITECTURE.md`, `STATE.json`, `scripts/setup-links.ps1`, and `scripts/export-web-bundle.ps1`, and linked the 28 interactive-lessons skills across `.agents`, `.claude`, `.cursor`, and `~/.gemini/config/skills`.
- **Files:** Root docs, `.agents/skills/*`, `.agents/rules/*`, `scripts/*`.
- **Action for Other Models:** Always read `STATE.json` and this file before proposing or modifying shared interactive-lesson tooling, and log every update here with a Git commit.
