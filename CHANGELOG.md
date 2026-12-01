# Changelog — Interactive Lessons Architecture

> Every AI model (Gemini / Antigravity, Claude Code, Cursor, Codex) must read the latest entries at session start and prepend an entry whenever it modifies shared skills, rules, scripts, templates, or architecture.

---

## [2026-12-01] | Model: Gemini (Antigravity) | Scope: lesson (lessons/ew5-u3-reading, v1.5.0)
- **Built EW5 Unit 3 Lesson 1 Reading & Vocabulary (`lessons/ew5-u3-reading/`)** for *"Building for travel"* (`PB pp. 40–42`), strictly complying with `PEDAGOGY.md` (`v1.4.0`) and `ARCHITECTURE.md` §4:
  - **Before Reading:** Valley panorama (`story_travel_hook.jpg`) + smooth push-in to `TRAVEL GUIDE` signboard (`travel_sign_front.jpg`) with Norway 24.5 km world record (`read_norway_fact.mp3`) and prediction capture; `<= 5` blocking vocabulary pre-teach (`enormous, bore, piers, arch, cables`) with Meaning -> Form -> Use cards & CCQs; task-first Gist scan.
  - **While Reading:** Verbatim passages kept visible beside 1-at-a-time text-order questions, authentic `EWC5_U03_025.mp3` Track 25 read-along slices, animated Cut-and-Cover Method 1/2 Canvas simulation, 3-hotspot TBM cutaway (`tbm_machine.jpg`), Beam/Arch (`arch_33_iran.jpg`)/Suspension span comparator, diagram literacy ICQ & Ex. 3 matcher (`diagram, labels, caption`), and fluency True/False round.
  - **Adaptive, After Reading & Mastery:** Dynamic Amber `boost_scan` or Purple `challenge_crossing` injection, prediction recall + PB p. 42 Ex. 2 HOTS evaluation, affective care/heritage reflection, 3 hint-free Mastery checks + action gate + conditional remedial coaching & rematch, end-only celebration stars (`scr_finale`), Workbook pp. 22–23 isolation & closing invite, and Teacher-only Report drawer (`#telemetryDrawer`).
- **Verification & Packaging:** Playwright E2E passed on `1366x768` Desktop (Mastered + Challenge) and `1024x768` Tablet reduced-motion (Remedial + `not_mastered` Teacher Report) with `0` console/HTTP errors and `72`-file SCORM 1.2 `imsmanifest.xml`.
- **Note on TTS Fallback:** AI Studio TTS (`HTTP 403` requiring paid API key) and ElevenLabs Free Tier (`disabled`) were unavailable; 28 British educator voice clips were generated with Microsoft Neural `en-GB-SoniaNeural` (`edge-tts`) alongside 7 sliced PB Track 25 audio clips (`24 kHz`, mono, `48 kbps`, `-16 LUFS`).

---

## [2026-12-01] | Model: Claude Code | Scope: architecture (PEDAGOGY.md restructure, v1.4.0)
- **Restructured [PEDAGOGY.md](./PEDAGOGY.md)** from a grammar-only blueprint into two parts: **Part A** general rules for every lesson (intake, fidelity, 7-stage spine, screens, feedback/adaptation, motivation, teacher voice) and **Part B** strand rules (Grammar, Vocabulary, Reading, Listening, Speaking, Writing, Phonics & Pronunciation), plus references with a section that settles where sources disagree.
- **Motivation rule (teacher decision):** no scores, stars, counters or percentages on screen during the lesson; only celebration stars at the end for completing the final check. Detailed mastery status goes to the teacher report only. This replaces the earlier `⭐ Stars / 👍 Likes / 🔥 Streak` live counters.
- **Moved every technical detail** (intro timings, push-in easing, GSAP simulation specs, path colour table, pointer sprite, audio unlock, `maxAttempts`, telemetry/SCORM fields, Playwright checks) into new [ARCHITECTURE.md](./ARCHITECTURE.md) §4 "Lesson Build Conventions".
- **Files:** `PEDAGOGY.md`, `ARCHITECTURE.md`, `CHANGELOG.md`, `STATE.json`.
- **Action for Other Models:** Read PEDAGOGY Part A plus the Part B section for the lesson's strand; implement via ARCHITECTURE §4. Remove any live star/like/streak counters from lessons (`lessons/ew5-u3-grammar` still shows them and needs updating).

---

## [2026-12-01] | Model: Gemini (Antigravity) | Scope: repository-reorganization (Single Pedagogical SSOT)
- **Added Canonical File:** Created [PEDAGOGY.md](./PEDAGOGY.md) as the single authoritative document collecting all pedagogical rules governing interactive lesson components, stage sequence, flow, teacher voice guidance, adaptive color-coded routing, and mastery assessment/remedial logic.
- **Removed Contradictions & Duplicates:**
  - Removed obsolete/conflicting pedagogical rules from `.agents/skills/lab-module-skill/INSTRUCTIONS.md` (`"No scores on screen"`, fixed `1280x720 fit() zoom`, `"golden warp burst -> world.jpg"`, conflicting `Gemini 3.8 Flash TTS Achird` notes), narrowing `lab-module-skill` strictly to technical packaging, intro messaging, audio scripts, and Playwright/SCORM checks.
  - Deleted duplicate stubs/files: `.agents/skills/lab-module-skill/AGENTS.md`, `GEMINI.md`, `README.md`, and `.agents/rules/interactive-teacher-guidance.md` (converted global `~/.gemini/config/rules/interactive-teacher-guidance.md` to a concise pointer to `PEDAGOGY.md`).
  - Updated shared `.agents/skills/lab-module-skill/assets/intro/intro.html` to use the tunnel-center portal emerge reveal (`#portalPhotoStage`) without `#flashOverlay` or hardcoded Grade-3 lesson defaults.
  - Deduplicated rule summaries in `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, and `ARCHITECTURE.md`; updated `scripts/export-web-bundle.ps1` and `STATE.json` (`v1.3.0`).
- **Action for Other Models:** Always treat `PEDAGOGY.md` as the sole pedagogical authority; never duplicate or override instructional flow rules inside individual skills or tool rules.

---

## [2026-12-01] | Model: Gemini (Antigravity) | Scope: lessons/ew5-u3-grammar (Pedagogical, Visual & Adaptive Overhaul v1.2.0)
- **Added / Updated Assets & Studio Audio (`res/assets/`, `res/audio/`, `imsmanifest.xml`):**
  - Added straight-on eye-level Stone Bridge signboard photo (`res/assets/bridge_sign_front.jpg`) generated via Gemini in continuity with `story_omar_dad.jpg`.
  - Extracted transparent cartoon pointing hand sprite (`res/assets/pointing_hand.png`) replacing the previous SVG pointer.
  - Added 10 studio `Sulafat` voice clips (`bridge_b1_line..b4_line`, `formula_arrange_instr`, `formula_arrange_demo`, `hots_create_instr`, `challenge_unlock_praise`, `mast_gate_prompt`, `mast_pass_praise`), all normalized (`24 kHz`, mono, `48 kbps`, `-16 LUFS`) and registered in `imsmanifest.xml`.
- **Story Intro & Opener UX (`res/intro/intro.html`, `res/js/lesson-player.js`, `res/css/lesson.css`):**
  - Replaced the bright overlay flash in `intro.html` with a centered circular portal emerge animation (`#portalPhotoStage`) zooming `story_omar_dad.jpg` smoothly out of the space tunnel center (`t = 7.15s–9.05s`).
  - Converted `scr_situation_1` into a full-slide visual scene (`.situation-full-stage`) with a bottom frosted floating speaker caption bar, smooth `1.25s` sign push-in zoom, removal of `"Zoomed In"`/`"Zoomed View"` text, eye-level straight-on sign alignment on `scr_situation_2`, and authentic Grade 5 ESL teacher titles/cues across `lesson-data.js`.
- **Simulations, Bridges Media & Formula Interactivity:**
  - Upgraded `flyCapsule` + `activeMachineTl` with arched GSAP coordinate flight, visible mid-flight capitalization flip, `"by "` lowercase attachment, and target slot glow.
  - Upgraded `scr_rule_anchor` to require arranging the 4 passive blocks first, playing a synchronized GSAP auto-arrange simulation onto a live model sentence (`Engineers design bridges.` -> `Bridges are designed by engineers.`) when incorrect, before unlocking the 6 V3 verb tiles.
  - Fixed `scr_interactive_video` (`How Real Bridges Are Built`) to showcase genuine bridge footage & animations (`hero_stone_bridge.jpg`, `bridge_build.mp4`, `suspension_bridge.jpg`, `hero_bridge_tunnel.jpg` + `drawBridgeTrainStage`) instead of tunnel scenes, and smoothed excavator/bulldozer easing in `drawTunnelConstructionStage`.
- **HOTS Upgrade, Adaptive Color Coding & Mastery Gate (`telemetry.js`, `lesson-player.js`, `lesson-data.js`):**
  - Upgraded `scr_hots_create` into a 4-step Active → Passive transformation & `"by..."` keep/omit evaluation studio (`Fresh bread is baked in ovens every morning.`, `These colourful maps are drawn by talented Grade 5 students.`).
  - Added path color coding (`theme-core` Blue, `theme-remedial` Amber, `theme-challenge` Purple, `theme-mastery` Emerald), dynamic `challenge_o3` stretch unlock on strong Guided Practice performance, and adaptive scaffolding on `scr_hots_create`.
  - Added `scr_mastery_gate`, conditional `scr_mastery_remedial` (video + 4-step guide), conditional `scr_mastery_recheck`, and explicit `final_mastery_report` status persistence (`mastered_first_try`, `mastered_after_remedial`, `not_mastered`) rendered in `scr_finale` and logged via `MASTERY_VERIFIED` / `MASTERY_UNMET_REPORTED`.
- **Verified:** Automated Playwright regression across `1366x768` (`DESKTOP_MASTERED_OK`, 29 screens including `challenge_o3`) and `1024x768` reduced-motion (`TABLET_REMEDIAL_REPORT_OK`, 31 screens including remedial & `Not Mastered` report path) with zero console/page/HTTP errors, zero overflow, and visual screenshot verification.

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
