# Changelog — Interactive Lessons Architecture

> Every AI model (Gemini / Antigravity, Claude Code, Cursor, Codex) must read the latest entries at session start and prepend an entry whenever it modifies shared skills, rules, scripts, templates, or architecture.

---

## [2026-12-02] | Model: Gemini / Antigravity | Scope: assets/ + lessons/ew5-u3-grammar (v2.3) + lessons/ew5-u3-reading + ARCHITECTURE.md
- **Creative Ajyal Guide Character & Pointing Hand (`assets/guide_character.png`, `assets/pointing_hand.png`, copied into `lessons/ew5-u3-grammar/res/assets/`, `lessons/ew5-u3-reading/res/assets/`, `imsmanifest.xml`, `ARCHITECTURE.md`):** Designed via Canva (`generate-image` + `remove-background` + transparent `export-design`) a 3D Pixar-style Ajyal Al-Mawaheb guide mascot (`#0a1544` navy + `#ffd91a` gold + `#039a79` emerald emblem) and matching navy-and-gold-cuffed white-gloved `pointing_hand.png`. Replaced the static `🧑‍🏫 Guide` label pill (`#guideReplayBtn`) across both interactive lessons with an expressive animated Guide Character badge (`Listen` -> emerald `Speaking…` with animated equalizer bars) and updated `.ptr-img` sizing for the new pointing hand (`256x132`). Documented as shared SSOT in `ARCHITECTURE.md` §4.5.
- **Slide 11 (`scr_v3_lab`) Stage 1 & Stage 2 Audio + Highlighted Instructions (`ew5-u3-grammar`):**
  - Added Stage 2 instruction clip `guide_scr_v3_lab_finder.mp3` (*"Now let us hunt for all six third forms!"*, sliced via `ffmpeg silencedetect` from Alice British RP `v3_lab_hook_ready.mp3` & normalized to `-16 LUFS`, `24 kHz`, mono, `48 kbps`; registered in `STUDIO_AUDIO_IDS`, `audio-timings.js` [106 clips], `imsmanifest.xml`, `VOICE_SCRIPT.md`).
  - Updated `triggerScreenGuide(scr, force)` to track Stage 1 (`_hook`) vs Stage 2 (`_finder`) keys and unlock blocked autoplay (`onBlocked`), so Stage 2 speaks automatically on entry and replays via `#guideReplayBtn` or inline `#v3FinderListenBtn`.
  - Added prominent highlighted instruction callout bars (`v3lab-prompt-bar.is-callout`, `v3lab-finder-bar.is-callout`) with dark navy `🔊 Hear` buttons in both stages of Slide 11.
  - Upgraded `.cue-pill` across `ew5-u3-grammar` and `ew5-u3-reading` from muted text into a high-contrast golden-amber action pill (`.is-action-cue` / `.is-done-cue`) and adjusted `.sz-stage` / compact Reading header sizing so no screen regresses.
- **Verified (Playwright HTTP/1.1):** Both manifests OK (`155` grammar files, `73` reading files); Grammar Slide 11 Stage 1 & Stage 2 audio playback, highlights, Character Guide (`256x256`), and Pointing Hand (`256x132`) verified; Grammar `42`-screen type & overflow audit passed (`0 issues` at `1366x768` and `1024x768`); Reading `22`-screen sweep passed (`0` runtime/asset errors; no new overflow — `scr_hook_predict` fits `<= 768px`, leaving only pre-existing tall reading passages).

---

## [2026-12-02] | Model: Gemini / Antigravity | Scope: lessons/ew5-u3-grammar (v2.2) + scripts/type_audit.py
- **Concept-card & MCQ hint audio (`lesson-data.js`, `lesson-player.js`, `res/audio/`):** Added per-option `hintAudio` override support in `renderConceptCard` and `renderMcqScreen` so slides no longer collide on `hint_passive_focus.mp3`. Slide 3 (`scr_warmup_ccq`) now plays `hint_warmup_no_workers.mp3` (*"Look at the beginning of the sentence, are there any workers mentioned?"*), Slide 7 (`scr_ccq_2`) plays `hint_ccq2_workers.mp3` (*"Who does the work? Look at the end of the sentence: by workers."*), and `scr_hots_eval` plays `hint_hots_eval_focus.mp3`.
- **Slide 10 drag-and-drop & focused recipe (`scr_rule_anchor`):** Generalized `enableTileDrag` (attaching move/up listeners on `window` so fast drags never drop capture) to support multi-slot drop targets, slot-to-slot swapping, and drag-back-to-tray removal on `scr_rule_anchor` (plus drag support on `scr_tile_builder`). Removed the passive `#v3Grid` from Slide 10 so Slide 10 stays focused on building the 4-block recipe (plays `praise_formula.mp3`).
- **New Slide 11 — Interactive V3 Noticing & Finder (`scr_v3_lab`, `type: 'v3_lab'`):** Moved the 6 passive verbs (`design`, `build`, `make`, `dig`, `fly`, `grow`) into a 2-stage interactive slide before Guided Practice:
  - *Stage 1 (Noticing Hook):* 6-verb chart (`V1 → V2 → V3`) with per-card `🔊` audio buttons; learner taps the 2 verbs where `V3 ≠ V2` (`fly → flew → flown`, `grow → grew → grown`) with targeted hint (`hint_v3_hook_same.mp3`) on `V2 = V3` picks.
  - *Stage 2 (12-Tile V3 Finder):* 12 shuffled tiles (6 real V3 forms + 6 learner-error traps: `design`/`make` V1, `builded`/`digged` fake `-ed`, `flew`/`grew` V2) with targeted feedback (`hint_v3_trap_v1/fake_ed/v2.mp3`), a 6-slot `V3 Ready` tray (`V1 → V3`, no numeric counters per PEDAGOGY A6), GSAP fly-to-tray animation, and a 3-second `Check Chart (3s)` peek overlay.
- **Audio & manifest (`res/audio/`, `audio-timings.js`, `imsmanifest.xml`, `VOICE_SCRIPT.md`):** Because Google AI Studio returned `403` (`verify-account` required), generated the 11 new British RP teacher clips via `elevenlabs` (`Alice`, `-16 LUFS`, `24 kHz`, mono, `48 kbps`), updated `audio-timings.js` (105 clips), `STUDIO_AUDIO_IDS`, `imsmanifest.xml`, and `VOICE_SCRIPT.md`.
- **Type audit & compact fit (`scripts/type_audit.py`, `lesson.css`):** Registered `v3lab` meta/label selectors in `scripts/type_audit.py`, enforced `var(--fs-en)` on `v3lab` verb forms and `.v3lab-frame-cue .m-block`, and tightened `remedial-steps-list` spacing at `<= 1100px`.
- **Verified (Playwright HTTP/1.1):** Manifest check OK; Slide 3/7/10/11 & `scr_hots_eval` audio verified; Slide 10 & `scr_tile_builder` drag-and-drop verified; Slide 11 Stage 1 + Stage 2 + 3s Peek verified; full 42-screen (`39 screens + 3 boosters`) type-floor & overflow audit passed with **0 issues** at `1366x768` and `1024x768` (`reduced-motion` also verified on Slides 10–11).
- **Action for Other Models:** `enableTileDrag` now accepts either a single drop element or `() => targetDescriptors[]` with `window` listeners; `scr_v3_lab` is Slide 11 (`39` lesson screens total).

---

## [2026-12-02] | Model: Claude Code | Scope: lesson v2.1 (ew5-u3-grammar) + PEDAGOGY type floor
- **Intro:** the story picture now appears in its own place and size through a widening opening at the tunnel end; no zoom in or out at the handoff. The rest of the first screen settles in after the portal fades.
- **Sign:** one tap moves the camera from the car straight to the readable sign in one continuous move (no second tap, no visible picture swap).
- **Slide numbers:** a small fixed number in each footer (boosters continue after the lesson screens).
- **Pictures:** concept cards show a large photo beside the sentence; the speaking screen thumbnail is larger.
- **Type floor (PEDAGOGY A4):** key sentence 32–40 px; other learner English ≥ 24 px (≥ 22 at 1024); prompts/labels/feedback ≥ 18; navigation ≥ 14. Applied to every screen; tunnel matching now runs in two parts of three, the Writer's Studio shows one step at a time, the factory and the recipe were re-laid out; long on-screen cues shortened.
- **New tool:** `scripts/type_audit.py` checks every screen at 1366 and 1024 for small text and scrolling (result: 0 problems).
- **Names:** "Ajyal Al-Mawaheb" in `PEDAGOGY.md`, `ARCHITECTURE.md`, `AGENTS.md`.
- **Not changed on purpose:** spoken feedback clips (mismatch on the stone-bridge concept card) wait for a proper fix with the teacher's recordings.
- **Verified:** full flow to `mastered_after_remedial`, 36 queue screens at 1366 and 1024 (reduced motion) with no errors; tunnel and Writer's Studio played through; type audit 0 problems.
- **Action for Other Models:** run `scripts/type_audit.py` before delivering any lesson; when text does not fit, show less at a time instead of shrinking it.

---

## [2026-12-01] | Model: Claude Code | Scope: lesson v2.0 (ew5-u3-grammar) + identity + architecture + pedagogy
- **Identity:** the approved English name is now `Ajyal Al-Mawaheb Schools` (with the hyphen), approved by the school. `.agents/rules/school-identity.md` updated.
- **Title card:** subject · unit · lesson · Start only (no logo, no school name). Start fades the card, enters full screen on the parent page, then plays the portal. A top-right control toggles *Exit full screen / Full screen*.
- **Portal:** the story scene emerges from the end of the tunnel from 5.6 s and fills by 8.6 s (`emergeStart` / `emergeFull` / `finishAt` in `intro.html`).
- **Sign slide:** one continuous camera zoom until the three lines fill the stage as a crisp board (32–40 px); the photo and the board share one affine path.
- **Concept cards** replace paragraph-style check slides: sentence strip → short question → picture cards; feedback appears inside the sentence with a misconception tag.
- **Sentence Stage** replaces the transformation machine: active and passive lines, one grammar move per tap, spotlight dimming, words travel on an arc.
- **New:** words light up as spoken (`res/js/audio-timings.js`), drag-to-build tiles with tap fallback, one-time "watch me" demos, mission map (Discover · Practise · Use · Check), soft synthesized sounds, speaking screen (record → compare sound shapes → self-check; nothing stored or sent; optional on-device word check).
- **Assets added:** Lexend font (OFL), GSAP Flip + SplitText 3.15.1; manifest updated. 38 screens.
- **Docs:** `ARCHITECTURE.md` §4.9 (v2 interface system + ui-ux-pro-max usage limits), `PEDAGOGY.md` (target English largest with fixed role colours; speaking recordings stay on the device), `VOICE_SCRIPT.md` now 15 lines.
- **Verified:** 36 queue screens at 1366×768 and 1024×768 (reduced motion), no overflow, no console errors; full flow to `mastered_after_remedial`; SCORM mock suspend/resume; motion audit clean (no `scale(0)`, no ease-in on UI).
- **Action for Other Models:** build new lessons on the §4.9 components; regenerate `audio-timings.js` after re-recording clips; LMS frames need `allow="fullscreen; microphone"` for full screen and speaking.

---

## [2026-12-01] | Model: Claude Code | Scope: skills (motion & design skills added from GitHub)
- **Added 7 skills** (MIT, each folder carries its upstream LICENSE), reviewed before adding — plain Markdown/HTML, no scripts:
  - From `emilkowalski/skills`: `animate` (build a motion from scratch: should it animate → purpose → tool → properties → curve/duration → interruption → reduced motion), `review-animations` (strict review against STANDARDS.md), `find-animation-opportunities`, `improve-animations` (audit + implementation plans), `animation-performance`, `apple-design`.
  - From `kylezantos/design-motion-principles`: `design-motion-principles` (Create / Audit modes; weights Emil Kowalski, Jakub Krehel, Jhey Tompkins by project type).
- **Checked, already current:** `choreograph`, `emil-design-eng`, `gsap-core`, `gsap-timeline`, `gsap-plugins`, `gsap-performance`, `gsap-utils` match the latest upstream versions (`emilkowalski/skills`, `greensock/gsap-skills`).
- **Action for Other Models:** for lesson motion, use `design-motion-principles` with the **Kids app / Educational** weighting (Jakub primary, Jhey secondary, Emil only for high-frequency taps); build with `animate` + `choreograph` + `gsap-plugins` (Flip, SplitText); check every slide with `review-animations` before delivery. Known findings to fix in `lessons/ew5-u3-grammar`: `scale(0)` entrances (finale stars, mission trophy) and an ease-in second keyframe in the question-morph FLIP.
- **Files:** `.agents/skills/{animate, review-animations, find-animation-opportunities, improve-animations, animation-performance, apple-design, design-motion-principles}/**`, `CHANGELOG.md`, `STATE.json`.

---

## [2026-12-01] | Model: Claude Code | Scope: lessons/ew5-u3-grammar v1.5 (learning-effectiveness upgrade) + PEDAGOGY/ARCHITECTURE
- **Final check now covers every objective:** 5 items (O1 ×2 choose, O2 typed V3, O3 build-with-trap-tiles, O4 choose); mastered only if all are correct. Missed objectives are recorded (`missed_objectives`), the remedial screen highlights only the matching steps (plus a question tip for O4), and the second check gives one new item per missed objective (`recheckBank`) instead of one 4-option guess.
- **More production:** practice item 4 is now typed (V1/V2/-ed/-ing hints, first-letter hint after 2 misses); new **Passive Sentence Factory** (choose thing + is/are + V3 + ending; checked for grammar AND meaning; 3 different sentences).
- **Fluency + spaced retrieval:** a no-score speed round of familiar items and a 4-item memory round that opens Mission 2 (logged as `fluency_response` / `retrieval_response`, not counted in mastery %).
- **Flow:** new O4 discovery screen (statement → question, step by step, with a CCQ) before the Q&A; video moved after practice; values screen shows a passive-voice safety sign; lesson split into **Mission 1 (16 screens) / Mission 2 (19)** with a save point (`cmi.suspend_data`) and a "Continue Mission 2" banner on return.
- **Motion:** one motion-token set (8 bounce variants → 1); discovery machine pauses before each beat until the learner taps ▶ Next Step, with a spotlight dimming everything but the moving words; FLIP animation for questions; ambient scenes capped at 30 fps and frozen under reduced motion; short-screen spacing removes the old overflow on the sign and machine screens.
- **Audio:** 11 new lines are silent (text only) until recorded — see `lessons/ew5-u3-grammar/VOICE_SCRIPT.md` + `voice_lines.json`. No new voice was mixed in (ElevenLabs downloads are blocked here and would not match Sulafat).
- **Verified (Playwright, local server, 1366x768 + 1024x768 reduced motion):** all 35 screens, zero page errors, zero overflow; machine pauses after beat 1; typed hints and 2nd-miss booster; question morph; factory feedback; fluency/retrieval; mastered-first-try and missed-O2 → remedial → second check → mastered paths; resume banner; interruption mid-animation leaves no orphans; mock SCORM: incomplete → suspend_data saved → completed, name "Hassan, Omar" → "Omar Hassan". Not tested inside the real LMS.
- **Rules:** PEDAGOGY A3 (missions for long lessons), A4 (learner-paced teaching animations), A5 (final check covers every objective, mixed formats, second check on missed parts only); ARCHITECTURE §4.3/4.5/4.7/4.8.
- **Files:** `lessons/ew5-u3-grammar/res/{index.html, css/lesson.css, js/lesson-player.js, js/lesson-data.js, js/telemetry.js, js/scorm.js}`, `lessons/ew5-u3-grammar/VOICE_SCRIPT.md`, `voice_lines.json`, `PEDAGOGY.md`, `ARCHITECTURE.md`, `.agents/skills/lab-module-skill/scripts/scorm.js`, `CHANGELOG.md`, `STATE.json`.
- **Teacher review needed:** (1) the tile-builder sentence "English is spoken by many people" is labelled "Workbook p. 30" — check it is not a Workbook item; (2) confirm the new words *vegetables, cakes, bakery* fit the book's level.

---

## [2026-12-01] | Model: Claude Code | Scope: lessons/ew5-u3-grammar (PEDAGOGY v1.4 alignment, v1.4.1)
- **No results on the student screen (PEDAGOGY A6):** removed the Stars/Likes/Streak top-bar counters (`index.html`), the "+2 ⭐ +1 👍" praise pop-up (`showPraise` now shows the praise text only), and all scores from the mastery gate (`renderMasteryGate`) and the second-check feedback.
- **Finale (`renderFinale`):** celebration stars + star-burst only when mastery is reached (`mastered_first_try` / `mastered_after_remedial`); not mastered → warm encouragement only. Removed the score banner, per-objective % grid and the red flag from the student view. Workbook invitation kept.
- **Teacher-only view:** telemetry drawer, event badge and "Teacher Report" button appear only with `?teacher=1` (`body.teacher-mode`, `.teacher-only` in `lesson.css`). Telemetry/SCORM data unchanged.
- **Remedial trigger (PEDAGOGY A5):** `maybeInjectAdaptiveBooster` now opens `boost_*` on the 2nd miss within the same objective group (`STATE.groupMisses`), not the 1st.
- **Wording (`lesson-data.js`):** removed "score/streak" language from challenge, gate and finale text. Finale voice uses `mast_pass_praise` when mastered; the old `guide_scr_finale` clip is bypassed.
- **Verified (Playwright, local server):** 1366x768 booster path (1st miss → no booster, 2nd miss → `boost_o1`, correct option glows); mastered first try; 1024x768 reduced-motion after-remedial and not-mastered paths; teacher mode. Zero page errors, zero overflow (only a local `favicon.ico` 404). Not tested inside the LMS.
- **Rule update (teacher decision):** celebration stars only when the final check is completed *with mastery*; updated `PEDAGOGY.md` A6 and `ARCHITECTURE.md` §4.7 to match.
- **Files:** `PEDAGOGY.md`, `ARCHITECTURE.md`, `lessons/ew5-u3-grammar/res/index.html`, `res/css/lesson.css`, `res/js/lesson-player.js`, `res/js/lesson-data.js`, `CHANGELOG.md`, `STATE.json`.
- **Action for Other Models:** Phase 2 items are listed in `STATE.json` → `pending`.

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
