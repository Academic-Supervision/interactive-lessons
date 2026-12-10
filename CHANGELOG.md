# Changelog — Interactive Lessons Architecture

> Every AI model (Gemini / Antigravity, Claude Code, Cursor, Codex) must read the latest entries at session start and prepend an entry whenever it modifies shared skills, rules, scripts, templates, or architecture.

---

## [2026-12-10] | Model: Claude Code | Scope: Offline Arabic writing checker (shared module, pilot page)
- **New shared module `.agents/skills/lab-module-skill/assets/arabic-writing/`** (ARCHITECTURE §4.18, README there): the Arabic counterpart of the Writing Workshop checker, offline on `file://` and http.
  - **Spelling:** Hunspell 1.7 in WebAssembly (npm `hunspell-wasm` 0.3.0) + the Ayaspell dictionary (465,928 stems), both MPL-1.1, as two classic-script bundles (0.65 MB + 2.05 MB) loaded on demand and ready in ~0.5 s. nspell was tried first and cannot read Ayaspell (alias flags, two-level prefixes). `tools/build-vendor.mjs` rebuilds the bundles; `vendor/LICENSES.md`.
  - **Ajyal rule pack (`arabic-writing-rules.js`), 35 rules under four codes:** `ترقيم` (Latin , ? ; · spaces around marks · doubled marks · question mark after a question word · end mark), `إملاء` (ة/ه/ت · ى/ي · ا الفارقة · tanween shapes · اللام الشمسية · joined و and ال · repeated word · هذا/لكن/ذلك · الذي · إن شاء الله · plain spelling with «كلمتي صحيحة»), `همزة` (وصل/قطع · seats · شيء/الشاطئ), `نحو` (sound plural after a preposition or إنّ, after كان · tens after a preposition · هذا/ذلك + feminine · feminine + الذي · ٣–١٠ + feminine plural). Dictionary-gated: a rule speaks only when the child's word is rejected and the variant accepted.
  - **Ladder (`arabic-writing-ladder.js/.css`):** RTL writing box with the PR 3 ladder in Arabic (code → clue without the answer → «أرني الإجابة» after two tries → rule + fix), `onSupport` log, `getSupport()`.
  - **Online layer:** interface only (`registerOnlineLayer`, `checkAll`, `normalizeExternal` validates spans, codes and clue leaks) for the planned Gemini Edge Function.
  - **Pilot:** `demo/index.html` (school-trip paragraph, sample with errors, teacher log). No Arabic writing lesson exists yet.
- **`scripts/sync_shared.py`:** the four module files, plus the two bundles whenever a lesson loads `js/arabic-spell.js` (new optional third field: the file that triggers a copy).
- **PEDAGOGY:** global guardrail *Arabic writing feedback*. **README / ARCHITECTURE layout:** module listed.
- **Verification:** `tests/run-tests.mjs` in Chromium from `file://` with the real dictionary: 49/49 child errors flagged with the right code, rule and answer; 52/52 correct school sentences with no flag; 0 clue leaks; 1,287 words checked in 4 ms. `tests/run-ladder-test.mjs`: ladder end to end at 1366×768 and 1024×768, reveal only after two tries, `answer_revealed` logged, 0 overflow, 0 console errors. `sync_shared.py --check`: no drift. Not run on WebKit (not installed here): Safari needs 16.4+ for `DecompressionStream`; older browsers fall back to the text rules.
## [2026-12-10] | Model: Claude Code | Scope: Writing Workshop — hint first, answer last
- **Why:** Revise & Edit showed the fix (*Quick fix*) as soon as a highlight was tapped, so learners could click without noticing or repairing anything. Indirect feedback (code + clue) is kept as the default; the fix becomes the last step.
- **Ladder (`assets/writing-workshop/writing-workshop.js`, synced to `lessons/ew5-u3-writing`):** 1) the highlight shows its code only; 2) tapping gives a short clue that never contains the fix (`clueFor()`: rule clues for every Ajyal rule, the checker's own hint only when no suggestion appears in it, a code clue for Harper lints); 3) after two tries on the same highlight (same highlight, changed words) *Show me the answer* reveals the rule and the fix. Same behaviour for Harper and nspell lints. No counters on screen.
- **Logging:** each reveal → `onSupport` → telemetry `hint_requested` (`level: answer_revealed`, code, rule, word) in `lessons/ew5-u3-writing/res/js/lesson-player.js`; publish payload `revisionSupport` (hints opened, answers revealed, list); SCORM save point `rv`/`rvc`. Final LMS report unchanged.
- **Docs:** PEDAGOGY global guardrail (Writing Workshop) gains the hint-first rule; writing-workshop README; STATE `writing_checker.feedback_ladder`.
- **Verification:** Playwright (Harper on): tapping *The train take* shows *Grammar* + "Look at the verb in … one thing or more than one?" with no fix; two edits (*go*, *make*) unlock *Show me the answer*, which shows *The train makes* and fires one `answer_revealed` event; SP and Harper P clues contain no fix; 0 console errors. `sync_shared.py --check`: no drift.

---

## [2026-12-10] | Model: Claude Code | Scope: Writing Workshop — Harper also runs when the lesson is opened from disk
- **Cause:** the Revise & Edit legend in `lessons/ew5-u3-writing` showed *Offline nspell (en-GB) + Ajyal Rules* because `harper-adapter.js` returned `false` on any `file://` page (browsers block `fetch()` of a local `.wasm`), so opening `res/index.html` from the folder never tried Harper. Served over http, Harper already loaded.
- **Fix:** new `res/js/vendor/harper/harper-wasm-gz.js` (gzip + base64 copy of the binary, ~11 MB) is loaded on demand only on `file://`, unpacked with `DecompressionStream`, and given to Harper as a `blob:` URL; `harper-adapter.js` v1.2.0 accepts `blob:`/`data:` URLs on `file://`. `harper_wasm_bg.wasm` → `harper.wasm` (the old name made harper.js probe a missing slim binary: one 404 per load). Legend now reads *Harper (en-GB) + Ajyal Rules*, *Loading Harper… (nspell meanwhile)*, or *nspell (en-GB) + Ajyal Rules*; nspell stays the fallback. `imsmanifest.xml` lists both files.
- **Shared module:** same change in `.agents/skills/lab-module-skill/assets/writing-workshop/writing-workshop.js` and its README. (The lesson copy still differs from the source in two older Plan-step lines; not touched here.)
- **Verification:** Playwright on http and file://: Harper ready in ~1.5 s, marks *The train take* (G), *i* (P), *teh* (SP), 0 console errors; with `harper-wasm-gz.js` removed the legend falls back to nspell. `lesson_check.py --browser`: same error list as before the change (23 older errors), package check 0 problems.

---

## [2026-12-09] | Model: Claude Code | Scope: Marker-sentence speaking step + shared Speech Engine Router v1.1.0 + folder layout
- **Safety first:** the local folder had six days of work (3–9 Dec) that was never committed; it is now on branch `claude/project-thread-mhhnr1` as one snapshot commit before any change (line endings LF; six 0-byte media files on the device kept their committed content).
- **Grammar lesson (`lessons/ew5-u3-grammar`):** new screen `scr_say_marker` after `scr_interpret_1` (Meaning → **Pronunciation** → Form): listen to the teacher 3× (listen slots), then record; the recording is matched on the device and *be* + V3 (`keyWords`) must be clear to pass; word chips, no numbers; after two tries the learner may move on; *I said it aloud* when there is no microphone. `scr_speak` uses the same matching. Stress bar raised to the reading floor; both speaking screens fit 1366×768 and 1024×768 with the footer visible. Lint fixes on the game screens (G1, T3, H1) and the `scr_by_with` hint (Q7). Two new clips in `VOICE_SCRIPT.md` §E.
- **Shared module:** `speech_engine_router.js` (root) → `.agents/skills/lab-module-skill/assets/speech-engine/speech-engine-router.js` v1.1.0, synced by `sync_shared.py`: `privacy: 'on-device'` by default (built-in recognition only when it runs locally, else local Whisper after consent, else self-check), `en-GB`, `evaluateAudio()` (Whisper on the one recording), `keyWords`, `probe()`, contractions. ARCHITECTURE §4.15; PEDAGOGY B1; AGENTS shared-files list.
- **Layout:** `README.md` map; `new spark character/` → `design/noro-character/`, `assets/` → `design/legacy-guide-images/`, `skill resources/` → `archive/skill-imports/`; removed the grammar `.rar` backup and unused vendor files; **Harper** now ships inside `lessons/ew5-u3-writing` (its `index.html` loaded it, but the files were only in the stray root `res/` copy); `.gitattributes`; `.gitignore` for root strays, lesson zips and `_trash/`; `scripts/tidy-workspace.ps1` for the local folder.
- **Verification:** Playwright (fake microphone): consent card → decline → self-check path; stubbed engine: *design* fails on the key word, *designed* passes, second sentence opens; 0 page/console errors. `type_audit.py`: both speaking screens clean at 1366 and 1024. `lesson_check.py`: instructional 0, editorial 0 errors; functional errors are 3 unrecorded clips (G5). `sync_shared.py --check`: 16 copies, no drift. Remaining type-audit findings are older (games, factory, Q&A placeholder, value, remedial).

---

## [2026-12-09] | Model: Gemini | Scope: Flexible Factual/Documentary Lesson Video Standard & Mandatory Islamic Cultural Visual Screening
- **Pedagogy (`PEDAGOGY.md`):**
  - Updated **A4 (Video screens)** to keep short hooks/reviews/remedial clips concise (~60 s or less) while allowing multi-beat factual/documentary input videos with embedded checkpoints up to ~2 minutes, requiring `↺ Replay this part` at each checkpoint and forbidding overlapping spoken praise over resuming video audio.
  - Added two Global Production & Quality Guardrails: **Flexible Factual, Documentary & Conceptual Lesson Video Standard** (real open-license video clips of any scene-appropriate duration + 2.5D programmatic animations across any subject/concept + per-scene Sulafat audio-first lockstep + `1.5–1.6 s` silent checkpoint holds) and **Mandatory Islamic Cultural Visual Screening** (visual inspection of all media; strict exclusion of immodestly dressed women, pigs, or culturally inappropriate imagery).
- **Architecture (`ARCHITECTURE.md`):**
  - Updated **Stage D** and split **§4.11** into **§4.11a (`video-explainer`)** and **§4.11b (Hybrid Real-Footage + 2.5D Programmatic Lesson Videos)** documenting per-scene Sulafat audio-first assembly, `1.5–1.6 s` silent hold buffers (`pauseAt = sceneEnd - 0.80 s`), WebVTT generation, transparent RGBA overlay capture (`canvas.toDataURL('image/png')` + `center_alpha == 0` check to prevent black-screen overlays), FFmpeg `filter_complex` normalization, and checkpoint audio gating.
- **Rules & Entrypoint (`.agents/rules/media-generation-workflow.md`, `AGENTS.md`):**
  - Added **§4 (Hybrid Real-Footage + 2.5D Programmatic Lesson Videos)** and **§5 (Mandatory Islamic Cultural Visual Screening)** to `.agents/rules/media-generation-workflow.md` and updated its summary in `AGENTS.md`.
- **Two-Tier Text Vocabulary Standard (`AjyalReader` v1.5 — `PEDAGOGY.md`, `ARCHITECTURE.md`, `.agents/skills/lab-module-skill/assets/reading-stage/ajyal-reader.{js,css}`):**
  - Formalized the distinction between pre-taught **target vocabulary** (`.ar-kw`, warm amber highlight) and non-target **comprehension blockers** (`.ar-kw-blocker`, quiet dotted underline only — not pre-taught in Reading/Writing, never tested in mastery, supported inline via dedicated 16:9 illustration + ≤ 8-word level-appropriate explanation + Sulafat audio; listening blockers keep a brief pre-listen gloss).
  - Applied `AjyalReader` v1.5 to `lessons/ew5-u3-writing` (`scr_model_read`) with 4 dedicated culturally vetted blocker illustrations (`blocker_total.jpg`, `blocker_instead.jpg`, `blocker_caves.jpg`, `blocker_emergency.jpg`), crisp Grade 5 explanations, and updated `imsmanifest.xml`.
- **Multi-Step Clarity & Drag-First Matching Standard (`PEDAGOGY.md`, `ARCHITECTURE.md`, `lessons/ew5-u3-writing`):**
  - Added rules forbidding static `"…, then …"` task lines when Step 2 controls are hidden, banning extra instructions in sub-panel titles and `P1.1`/jargon shorthand, and standardizing **Drag-first + Tap-fallback + Lock-correct-on-retry** via Pointer Events.
  - Redesigned `ew5-u3-writing` Slide 4 (`scr_para_architect`) with visible `Paragraph 1 — Overview` / `Paragraph 2 — Design & Safety` cards, plain-English semantic slot hints, dynamic step task lines, Pointer-Event drag-and-drop with tap fallback in both steps, and green lock-in on retry.
- **Mandatory Pre-Delivery Headless Browser Gate (`AGENTS.md`, `ARCHITECTURE.md` Stage E):**
  - Added a hard pre-delivery browser verification gate for all lesson edits (including isolated/ZIP edits): every screen—in both initial and interactive completed states—must pass headless Chrome/Playwright at `1366×768` and `1024×768` with `0` runtime/console errors, visible `.card-footer` + `Continue →`, and `0` overflow before packaging.
- **Files:** `PEDAGOGY.md`, `ARCHITECTURE.md`, `.agents/rules/media-generation-workflow.md`, `AGENTS.md`, `CHANGELOG.md`, `.agents/skills/lab-module-skill/assets/reading-stage/ajyal-reader.{js,css}`.

---

## [2026-12-08] | Model: Gemini | Scope: EW5 Unit 3 Writing (`lessons/ew5-u3-writing`) framework upgrade & shared module fixes
- **Shared Assets (`.agents/skills/lab-module-skill/assets/` + `sync_shared.py`):**
  - Synced `guide-spark/guide-spark.js` to `v3.2.0-noro` matching `guide-spark.css` (`v3.2.0`) and synced shared copies (`python scripts/sync_shared.py --check`: `checked 15 lesson copies: no drift`).
  - Updated `writing-workshop/writing-workshop.js` (synced to `lessons/ew5-u3-writing/res/js/writing-workshop.js`): replaced missing `SCORM.set` calls with `SCORM.saveProgress` (guarded by `!(SCORM.done && SCORM.done())` and `<= 4096` chars) and replaced student-facing `"SCORM"` text with `"for teacher review"` / `"in this browser"`.
  - Updated `reading-stage/ajyal-reader.js` (synced to `lessons/ew5-u3-writing/res/js/ajyal-reader.js`): glossary popover pronunciation button now supports `g.start`/`g.end` or falls back to `playSingleWord(sec, -1, { textContent: g.word })` (`AJYAL_WORDBANK`) when `g.audio` is omitted.
  - Updated `sim-board/sim-board-3d.js` `mountChannelTunnel` (synced to `lessons/ew5-u3-writing/res/js/sim-board-3d.js`): switched shadow maps to on-demand (`autoUpdate = false`), capped `pixelRatio <= 1.25`, added software-renderer shadow fallback & adaptive render throttling (`>= 40ms` / `180ms`), froze animation under `prefers-reduced-motion: reduce`, and cached cutaway pin DOM writes.
- **Tooling (`scripts/spark_audit.py`):**
  - Updated selectors/labels to recognize Guide Spark v3.2.0 Noro (`<luminous-sprite class="gs-noro">`, `'Hear Noro again'`, `'Noro lesson companion'`) alongside legacy `.gs-svg`.
- **Lesson (`lessons/ew5-u3-writing` — EW5 Unit 3 Writing, PB p. 46: *The Channel Tunnel Feature*):**
  - Built canonical shell (`res/index.html`, `res/intro/intro.html`, `ajyal_portal.mp4`, bundled `Lexend` font, `gsap.min.js`, `LessonKit`, `GuideSpark`, `AjyalTelemetry`, `SCORM` 1.2 v2.0.1, `res/report-map.json`, `imsmanifest.xml`).
  - Authored complete 6-stage interactive writing sequence across 15 screens (`lesson-data.js`, `lesson-player.js`, `ew5-u3-writing-config.js`, `lesson.css`): Stage 1 Channel Tunnel 3D hook + audience check; Stage 2 `AjyalReader` v1.4 Lærdal model + Paragraph Architect 2-step Seikan Tunnel ordering/role tagging; Stage 3 passive micro-focus + 3-round Punctuation/Clause Combiner lab + Red-Pen `P`/`SP`/`G` clinic; Stages 4–6 `WritingWorkshop` v1.3 (Plan, Draft with nonsense gate, Revise self-check, Share/Publish); Affective reflection; 4 hint-free Mastery Checks (`EW5.U3.WRIT.O1..O4`, `mcq` / `mast_order` / `mast_type`) + non-numeric Mastery Gate + targeted Remedial/Recheck + gated `scr_finale` + `?teacher=1` drawer + `?test=1` `window.__T`.
  - Generated `res/js/audio-timings.js` (8 existing Sulafat clips aligned with Parakeet; `0` failures) + 12-word `res/audio/read_ar_wordbank.mp3` & `res/js/wordbank.js`, and documented the remaining 15 Sulafat guide/model clips + 42 isolated wordbank words in `VOICE_SCRIPT.md` and `voice_lines.json` (blocked only by disconnected Google AI Studio / `elevenlabs` MCP in this environment).
- **Verification:** `type_audit.py --a11y` -> `0 problems, 0 reading-comfort warnings` (`1366x768`, `1024x768`, `683x384`); `spark_audit.py` -> `0 problems, 0 console errors`; `sync_shared.py --check` -> `no drift`; `scorm_bridge_test.js` -> `34 passed, 0 failed`; `report_map.py --check` -> `up to date`; `make_scorm.py --check` -> `41 files, 0 problems`; Playwright E2E first-try 4/4 (`passed`, `score: 100`) and remedial 3/4 -> recheck (`passed`, `score: 75`) -> `0` HTTP/console errors; `lesson_check.py --browser` -> `0` instructional/editorial/accessibility errors, `0` warnings, `14` functional `G5` errors strictly for unrecorded Sulafat `.mp3` clips.

---

## [2026-12-07] | Model: Gemini | Scope: Precision audio word alignment (`audio_timings.py`), sample-accurate `AjyalReader` playback, and `ew5-u3-reading` timing sync
- **Alignment pipeline (`scripts/audio_timings.py`):**
  - Added Needleman–Wunsch script alignment (`align_to_script()` + `extract_lesson_scripts()`) so Parakeet ASR tokens map 1-to-1 onto rendered lesson DOM tokens (merging hyphenated compounds like `cut-and-cover`, numeric ranges like `25–30`, parenthetical `(TBM).`, and extraneous ASR tokens such as `"or"` in `read_ar_tbm` without skipping words).
  - Added 10 ms PCM RMS waveform boundary refinement (`decode_pcm()` + `refine_words_with_pcm()` + `--refine` CLI flag) using `CORE_THR = 0.018` and an intra-word stop-closure guard (`silent_run >= 22` / 220 ms or tail cutoff) so pause/breath bleed is trimmed without slicing stop closures (`cut-and-cover`, `Tunnel`).
  - Added Windows environment helpers (`_runtime_env()`, `_ffmpeg_exe()` ShareX fallback, cached `hyperframes.mjs` invocation, `NODE_OPTIONS=--use-system-ca`) and regenerated `lessons/ew5-u3-reading/res/js/audio-timings.js` across all 73 clips (`0` overlaps, `100%` passage word parity: `60` / `68` / `67`).
- **`AjyalReader` (`.agents/skills/lab-module-skill/assets/reading-stage/ajyal-reader.js` & `lessons/ew5-u3-reading/res/js/ajyal-reader.js`):**
  - Added `countSectionWords()` parity validation in `getRealWordTimings()`, `findActiveWordIndex()` with `0.02s` lookahead and `<= 0.14s` intra-sentence gap bridging, dynamic `getSentenceBounds()`, tight non-bleed single-word margins in `playSingleWord()`, and non-blocking Web Audio API (`AudioContext` + `AudioBufferSourceNode` with 6 ms fade-in / 10 ms fade-out) slicing when buffered plus `<audio>` fallback (`playHtmlAudioSlice` reusing in-flight loads).
- **`ew5-u3-reading` Cue Sync (`lesson-data.js`, `scenario-u3-reading.js`, `lesson-player.js`):**
  - Synced `sec.sentences` `{start, end}` bounds across all three passages and updated `vocab_mpf_card` `visualCues` and `SIM_SCENARIO_U3_READING.audioCues.sim_intro` against aligned word/waveform timings.
  - Updated `lesson-player.js` (`startWordSync` non-overlapping winner + gap bridge, audio-driven `requestAnimationFrame` in `runStep1GuideCues()` and `playWordWithSyllableSweep()`).
- **Verification:** Playwright browser verification confirmed 0 console/page errors, 100% word parity and 0 overlaps on all 3 passages, tap-any-word highlighting, and `🔊 Listen` passage/word sync across all 3 tabs; `lesson_check.py lessons/ew5-u3-reading --browser` matched pre-existing baseline (`scorm bridge v2.0.1: 34 passed, 0 failed; package check: 126 files, 0 problems`).

---

## [2026-12-02] | Model: Claude Code | Scope: Phase 2 — EW5 U3 grammar fixed against the new checks (code + words) + Lesson Kit + bridge v2.0.1
- **Result:** `lesson_check.py lessons/ew5-u3-grammar --browser` went from 82 errors / 46 warnings to **13 errors / 16 warnings, all of them voice clips** (G5 missing, G3 optional). Instructional, editorial and accessibility layers: 0 errors.
- **New shared Lesson Kit** (`lab-module-skill/assets/lesson-kit/lesson-kit.{js,css}` v1.0.0, in `sync_shared.py`): `LessonKit.order()` shuffles answer options once per page with the anti-streak rule (checked over 3 runs: never three in a row, places balanced); `placeTaskLine()` / `watchTaskLines()` move the old `.cue-pill` element (ids kept) under the title as `.task-line`; `slotsHtml()` draws progress slots.
- **Player (`lesson-player.js`):** options on all 8 sites go through `orderedOptions()`; task line under the title on every screen (state-dependent lines rewritten: no "Step 1 of 2", "Completed ✓", emoji or quotes; Q&A step prompts removed; the stage caption no longer repeats the instruction); tunnel slots instead of "0 / 6 built"; final report on the finale; save point carries item scores and is restored on resume; after the report saves stay on the device and no resume is offered; `?test=1` hook; teacher drawer shows English objective titles; button labels in sentence case. **`telemetry.js`:** `itemScores()` and `restoreItemScores()`.
- **Words (`lesson-data.js`):** all task lines, titles, stems (`___` blanks), hints and feedback rewritten to PEDAGOGY A8–A9; `meta.lang = 'en'`; `title_ar` removed from objectives; stage badges lose their "n of m"; `noGuide` on the story screen; the gate and challenge screens play `mast_gate_prompt` / `challenge_unlock_praise` as guide lines; one hint that gave the answer rewritten.
- **CSS:** question text line height 1.4; sign stage and remedial steps make room for the task line (no scrolling at 1366 / 1024); 62 unused machine / sign rules removed (screenshots of all 41 screens unchanged beyond run-to-run noise).
- **SCORM bridge v2.0.1:** `SCORM.done()`; test now 34 checks. Browser run with a fake LMS: start + save point + report = 3 commits, + exit; objectives O1 green 100, O2 amber 65, untouched ones grey.
- **Voice:** `VOICE_SCRIPT.md` and `voice_lines.json` rebuilt from the data — 16 missing clips and 4 to re-generate (wording changed), plus one to listen to; `PENDING_STUDIO_AUDIO` lists the missing ones.
- **Tools:** `instruction_lint.py` (Q7 counts a one-word answer of ≤ 3 letters only when the hint points to it; challenge `tasks` are linted; T4 allows "…, then …"); `type_audit.py` opens lessons with `?test=1` and treats `.task-line` as a label.
- **Files:** `lessons/ew5-u3-grammar/{imsmanifest.xml,VOICE_SCRIPT.md,voice_lines.json,res/index.html,res/report-map.json,res/js/{lesson-player.js,lesson-data.js,telemetry.js,scorm.js,lesson-kit.js},res/css/{lesson.css,lesson-kit.css}}`; `.agents/skills/lab-module-skill/{assets/lesson-kit/*,scripts/scorm.js,SKILL.md,INSTRUCTIONS.md}`; `scripts/{instruction_lint.py,type_audit.py,sync_shared.py,scorm_bridge_test.js}`; `ARCHITECTURE.md`, `AGENTS.md`, `ROADMAP.md`, `STATE.json`.
- **Action for Other Models:** new lessons load the Lesson Kit and draw options through `LessonKit.order()`. The next step for EW5 U3 is the voice (VOICE_SCRIPT.md), then `lesson_check.py --browser` must reach 0 errors.

---

## [2026-12-02] | Model: Claude Code | Scope: Phase 1 of the roadmap — instruction and question rules, LMS report, SCORM bridge v2, lesson checks
- **Why (user request):** organise the whole system before fixing lessons — consistent professional on-screen instructions, missing guide audio, answer-order rules, SCORM safety, and a teacher report in the LMS — reusing outside skills instead of reinventing them. Approved decisions are listed in the new `ROADMAP.md`.
- **Outside resources reviewed (`skill resources/`):** adopted UX Writing limits (verb-first, instruction length, feedback patterns), ID Skills for Claude (CC BY 4.0: on-screen text vs narration, three-option items, option-length and position rules, feedback rubric, four QA layers) and Web Typography quick checks (line height, line length, 200 % zoom). Not adopted: master-instructional-design (licence forbids organisational use), mafs (React maths), awesome-rive (link list), edu-role-play (needs a live AI), scorm-again (not needed now), the "teach" skill (personal tutoring).
- **PEDAGOGY:** new **A8** (task line under the title and nowhere else; guide line; feedback; titles; buttons; progress slots, no numbers) and **A9** (stems, 2–4 options with three as default, similar length, shuffled with an anti-streak rule, one hint per wrong option, no hints in final checks). **A6:** the teacher report in the LMS (first-try final-check score; passed / completed, never failed; objectives in colour bands green ≥ 85, amber 45–84, red < 45, grey skipped). **A7:** one language per lesson, report included; English lessons keep brief Arabic remedial hints only with teacher approval. A4 instructions line and references updated.
- **ARCHITECTURE:** new §4.13 (instruction system: data fields `cue`, `guideIntro`, `noTask`, `noGuide`, `fixedOrder`, `meta.lang`; `.task-line` rendering; shuffle helper; `?test=1` hook) and §4.14 (four LMS contact points, save guard, final report mapping, `report-map.json`, package rules, the WordPress side). Stage E is now one command; §4.7, §4.8 and the layout updated.
- **SCORM bridge v2.0.0** (`lab-module-skill/scripts/scorm.js`, now a shared file in `sync_shared.py`): `report()` + `buildReport(snapshot)`; `saveProgress` refuses text over 4,096 characters instead of cutting it at 4,000; nothing written in review mode; no commits except at the four contact points; `ev('cert')` kept for older lessons.
- **New scripts:** `scorm_bridge_test.js` (strict fake SCORM 1.2 LMS: 32 checks pass on v2; the lessons' current bridges fail 9 and 7), `instruction_lint.py` (rule ids T1–T6, H1, G1–G5, Q1–Q12, L1–L2), `report_map.py`, `lesson_check.py` (functional · instructional · editorial · accessibility). **Changed:** `make_scorm.py` (checks first, keeps the lesson's manifest identifier instead of a random `hash()`, `--check`, re-reads the zip), `type_audit.py --a11y`, `sync_shared.py`.
- **Verified:** `lesson_check.py lessons/ew5-u3-grammar --browser` runs end to end: 82 errors, 46 warnings, which is the Phase 2 fix list (15 missing guide clips, task-line wording, Title Case titles, a hint that gives the answer, Arabic objective titles, old bridge, no report call, no report map); type floor and Guide Spark audits 0 problems; 200 % zoom clean; 3 line-height warnings. Reading lesson lint: 56 errors, 47 warnings.
- **Not changed on purpose:** no lesson file was edited — the lessons still carry the old bridge, so `sync_shared.py --check` reports drift for `res/js/scorm.js` until Phase 2.
- **Files:** `ROADMAP.md` (new), `PEDAGOGY.md`, `ARCHITECTURE.md`, `AGENTS.md`, `STATE.json`, `.agents/skills/lab-module-skill/{SKILL.md,INSTRUCTIONS.md,scripts/scorm.js,scripts/make_scorm.py}`, `scripts/{lesson_check.py,instruction_lint.py,report_map.py,scorm_bridge_test.js,type_audit.py,sync_shared.py}`.
- **Action for Other Models:** read `ROADMAP.md` at session start. Write every task line, guide line, question and option to PEDAGOGY A8–A9. Never call the LMS outside `js/scorm.js`; send the report once with `SCORM.report(SCORM.buildReport(telemetry.getSnapshot()))`. Deliver a lesson only when `python scripts/lesson_check.py lessons/<lesson> --browser` shows 0 errors.

---

## [2026-12-02] | Model: Claude Code | Scope: Guide Spark v1.1 (home button, visibility) + shared-source tooling + lesson v2.3 + PEDAGOGY A7
- **Why (user review of v1):** the spark was hard to see (pale facets, 26 px inline pointer, gone after three pulses), and the old "🧑‍🏫 Guide" pill did the job the spark should do. Approved plan: the spark takes over the Guide button; visibility fixes; one shared source so no lesson repeats the work.
- **Home button:** the spark now lives in the screen header as `#guideReplayBtn.gs-home` ("Hear the guide again", 64 × 52 px, focus ring) in place of the Guide pill; tapping replays the screen's guide line. Shown only where a recorded guide line exists (`screenHasGuideLine`). It rests still, comes alive while the guide speaks, and **stays home**: it folds a dart off itself that flies to the pointer. The perch remains only as a fallback for lessons without a home.
- **Visibility:** deep-aqua palette on light surfaces (edge `#027a60`, 5.3:1 on white, 1.6 px) through CSS variables; light palette kept for dark surfaces (`[data-surface="dark"]`, `.sz-board`, `.top-bar`). Pointers one size up (44 / 34 inline / 56 cue px). Ripple ring when the pointer lands. Idle reminder: 8 s without a tap or key → one pulse + ripple, at most twice per screen. Reduced motion: none of these motions.
- **Data over code:** `GuideSpark.formFor()` (rules moved into the shared module) takes overrides from lesson data — `guideForm` on a screen or `LESSON_DATA.guideForms = { clipId: form }`; a `mastery` override outside the finale becomes `praise`.
- **Shared source (stage 1):** `lab-module-skill/assets/guide-spark/` is the only place to edit `guide-spark.js` (v1.1.0) and `guide-spark.css`. New `scripts/sync_shared.py` copies them into every lesson that loads them; `--check` exits 1 on drift (tested: clean, edited copy caught, repaired). Lesson CSS moved out of `lesson.css` into `res/css/guide-spark.css` (linked after it; added to `imsmanifest.xml`). AGENTS.md: shared-files rule. Stage 2 (shared player core) is planned, not started.
- **PEDAGOGY A7:** the spark lives in the header as the replay button, comes alive only with the guide's voice, sends a dart; idle reminder after ~8 s, at most twice.
- **ARCHITECTURE:** §4.12 rewritten for v1.1; §4.5 pointer sizes; Stage A shared-source note; Stage E `sync_shared.py --check`; layout. **Identity rule:** both palettes. **lab-module-skill:** README rewritten, INSTRUCTIONS updated, `forms/*.svg` re-exported in the v1.1 colours.
- **spark_audit.py:** checks the home button (label, no old pill, no overlap), tap-to-replay and the idle reminder once, plus the v1 checks.
- **Verified:** spark_audit 0 problems (36 screens × 1366 / 1024 / reduced motion; spark on 22; replay and reminder checks passed); type_audit 0 problems (copy with the `__T` hook); 0 console errors; screenshots of the tunnel screen: home spark speaking → dart leaving home → pointer above "Beginning" with ripple.
- **Files:** `lessons/ew5-u3-grammar/res/js/{guide-spark.js,lesson-player.js}`, `res/css/{guide-spark.css,lesson.css}`, `res/index.html`, `imsmanifest.xml`; `.agents/skills/lab-module-skill/assets/guide-spark/{guide-spark.js,guide-spark.css,README.md,forms/*.svg}`, `INSTRUCTIONS.md`; `scripts/{sync_shared.py,spark_audit.py}`; `PEDAGOGY.md`, `ARCHITECTURE.md`, `AGENTS.md`, `.agents/rules/school-identity.md`, `CHANGELOG.md`, `STATE.json`.
- **Action for Other Models:** never edit `res/js/guide-spark.js` or `res/css/guide-spark.css` inside a lesson — edit the source under `lab-module-skill/assets/guide-spark/` and run `python scripts/sync_shared.py`. Give each new lesson a home button via `GuideSpark.attachHome()`. Set forms in data (`guideForm`, `guideForms`) when the rules guess wrong. Run `sync_shared.py --check` and `spark_audit.py` before delivery.

---

## [2026-12-02] | Model: Claude Code | Scope: Guide Spark (guide character) + lesson v2.2 (ew5-u3-grammar) + PEDAGOGY A7 + architecture + identity + lab-module-skill
- **Guide Spark (approved by the user):** one folded aqua sheet with simple eyes (not a living thing), designed in Figma "Ajyal Guide Spark" v1. Replaces the hand and gives the guide's voice a presence on screen, in every subject. Forms, one job each: speaking, question, insight, encourage, praise, mastery star (final screen after mastery only), plus pointer and dart.
- **Lesson v2.2:** new `res/js/guide-spark.js`; `lesson.css` styles at the end; `index.html` + `imsmanifest.xml` load it. `lesson-player.js`: `modernPointerHtml()` renders the spark pointer (13 places unchanged), the tap/drag demo uses it, `speakText()` / `playMp3()` show the spark only for `role: 'narrator'` lines (`sparkFormFor()` picks the form), `stopAllAudio()` / `clearAsyncVisuals()` clear it, two guide-intro replay buttons now pass `role: 'narrator'`. The endless hand bob is replaced by three soft pulses (direction-neutral).
- **Behaviour:** perch straddles the card's top-right corner (runtime collision check against every text box, control and media item, with fallbacks); the sheet's fold flexes with the clip's loudness (`AUDIO_ENV`); when the line ends it looks at the target, folds into a dart, flies 0.7 s on an arc and the pointer snaps in. Pointers are held only while a guide line plays. Reduced motion: no flex, flight or pulses; pointers stay visible.
- **PEDAGOGY A7:** the guide on screen is the Guide Spark; it appears only with the guide's voice, never covers text or controls, carries no extra message; star only after mastery (A6).
- **ARCHITECTURE:** new §4.12 (spec), §4.5 pointer line, Stage A/E, layout. **Identity rule:** Guide Spark colours; aqua belongs to the guide only. **AGENTS.md:** routing line.
- **lab-module-skill:** `assets/guide-spark/` (module, CSS, `forms/*.svg` for documents and slides, README with wiring steps) so any lesson or subject can use it; SKILL.md and INSTRUCTIONS.md list it.
- **New tool `scripts/spark_audit.py`:** walks every screen at 1366, 1024 and with reduced motion; leaves every third screen mid-line to check for leftovers.
- **Verified:** spark_audit 0 problems (36 screens × 3 runs; spark on 22 screens: speaking 12, question 8, insight 2); scenario: wrong answer → encourage, right answer → praise → dart lands on the Continue pointer's centre; mastery star renders; 0 console errors; type_audit 0 problems (run on a copy with the `__T` hook — the lesson does not expose it).
- **Not changed on purpose:** `pointing_hand.png` stays as a fallback; insight lines for the stage machines play once their clips are recorded (they are still pending).
- **Files:** `lessons/ew5-u3-grammar/res/js/guide-spark.js`, `res/js/lesson-player.js`, `res/css/lesson.css`, `res/index.html`, `imsmanifest.xml`; `.agents/skills/lab-module-skill/assets/guide-spark/**`, `SKILL.md`, `INSTRUCTIONS.md`; `scripts/spark_audit.py`; `PEDAGOGY.md`, `ARCHITECTURE.md`, `AGENTS.md`, `.agents/rules/school-identity.md`, `CHANGELOG.md`, `STATE.json`.
- **Action for Other Models:** never draw a new guide or hand; use `GuideSpark` from `lab-module-skill/assets/guide-spark/`. Pass `role: 'narrator'` for guide lines only. Keep one form per job; the star only after mastery. Run `scripts/spark_audit.py` before delivering a lesson.

---

## [2026-12-02] | Model: Claude Code | Scope: skill (video-explainer) + word-timing script + PEDAGOGY A4/A7 + rules + architecture
- **New skill `video-explainer`** (`petergyang/video-explainer`, MIT, unmodified, LICENSE inside): renders short animated explainer clips (MP4) with captions and aligned narration. Approved by the user for **lesson video screens only, never to build a lesson**. Its files stay as upstream so it can be updated; every lesson limit lives in our docs.
- **PEDAGOGY A4:** video screens have four places only (hook, in-context input with checkpoints, mission review, remedial replay), ≤ 60 s, never replace the learner's discovery of a rule, always pause for or end with a learner decision.
- **PEDAGOGY A7 (teacher voice policy, approved by the user):** one high-quality, native-sounding generated voice made with the approved tools; staff do not record lesson audio; the same voice narrates every lesson video.
- **ARCHITECTURE §4.11:** video-screen spec (`script.md` header, source folder `lessons/<lesson>/video-src/<slug>/`, role colours, 2 words/s, 64 px captions shown ≥ 720 px wide, 720p ≤ 3 MB, re-normalise to −16 LUFS, checks, what needs approval). Stage D routing, Stage E contact-sheet + fresh-eyes check, §4.6/§4.9 word timings, repository layout (36 skills, presets, scripts).
- **Preset:** `.agents/presets/video-explainer/ajyal-lesson.json` + Lexend (OFL) — loads in the skill's `load_style` (tested).
- **New tool `scripts/audio_timings.py`:** regenerates `res/js/audio-timings.js` (there was no generator before). `AUDIO_ENV` reproduces the v2 envelope (16 kHz RMS, 20 ms; tested on 3 clips: 2 identical, 1 differs in 1 frame of 268). Adds `AUDIO_WORDS` (Parakeet word start/end via `hyperframes transcribe`) when Parakeet is installed; keeps going without it. `--clips` redoes only changed clips. **Parakeet path not run end to end yet** (model download was blocked in the build sandbox).
- **Lesson player:** `wordStartTimes` uses `AUDIO_WORDS` when its word count matches the words on screen, else the envelope as before (3 lines; no change until `AUDIO_WORDS` exists; tested in Node).
- **Rules:** `media-generation-workflow.md` §3 (video-explainer: clip not lesson, voice, style, motion mode only, WSL setup, licences); `audio-tts-workflow.md` §3–4 (one generated voice incl. video narration; word timings after every audio change). `AGENTS.md` routing for `video-explainer` and the 7 motion skills added on 2026-12-01 (they were missing from the matrix). `.gitignore`: video build output.
- **STATE.json:** v2.2.0; skills list now names all 36 folders (count was stale at 28).
- **Files:** `.agents/skills/video-explainer/**`, `.agents/presets/video-explainer/**`, `scripts/audio_timings.py`, `lessons/ew5-u3-grammar/res/js/lesson-player.js`, `PEDAGOGY.md`, `ARCHITECTURE.md`, `AGENTS.md`, `.agents/rules/media-generation-workflow.md`, `.agents/rules/audio-tts-workflow.md`, `.gitignore`, `CHANGELOG.md`, `STATE.json`.
- **Action for Other Models:** for a video screen, read `media-generation-workflow.md` §3 and `ARCHITECTURE.md` §4.11 before opening the skill; bring narration generated per `audio-tts-workflow.md`; never edit the skill's own files. After any audio change, run `scripts/audio_timings.py`.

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
