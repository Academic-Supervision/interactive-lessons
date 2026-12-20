# Roadmap — organising the lesson system

> The plan agreed with the user on 2026-12-02: **rules and checks first, then fix the lessons, then the template, then the LMS.** Every model reads this with `STATE.json` at session start, ticks what it finishes, and logs it in `CHANGELOG.md`.

## Approved decisions (2026-12-02)

| Topic | Decision | Where |
|---|---|---|
| Written instruction | One task line, directly under the screen title; nowhere else | PEDAGOGY A8, ARCHITECTURE §4.13 |
| Spoken instruction | Every screen where the learner acts has a recorded guide line, generated with the approved voice | PEDAGOGY A7–A8 |
| Progress inside a task | Slots that fill, no numbers (the tunnel's "0 / 6 built" goes) | PEDAGOGY A6, A8 |
| Answer options | Shuffled per learner with an anti-streak rule; options of similar length; one hint per wrong option | PEDAGOGY A9 |
| Language | One language per lesson, the teacher report included; English lessons may keep brief Arabic in remedial hints the teacher approves | PEDAGOGY A7 |
| LMS report | Sent once at the end: first-try final-check score; passed / completed (never failed); each objective scored and colour-banded (green 85+, amber 45–84, red < 45, grey skipped) | PEDAGOGY A6, ARCHITECTURE §4.14 |
| LMS traffic | Four contact points only (start, save point, report, exit); no timers, no commit per question | ARCHITECTURE §4.14 |
| Outside resources | Adopted: UX Writing limits, ID Skills (CC BY 4.0) writing / assessment / QA, Web Typography quick checks. Not adopted: master-instructional-design (licence), mafs, awesome-rive, edu-role-play, scorm-again (not needed now) | PEDAGOGY references |

## Decisions (2026-12-09, after the full review)

| Topic | Decision | Where |
|---|---|---|
| People in pictures | Women appear only in modest dress with the hair covered (hijab); otherwise use scenes without women. `team_engineers.jpg` (grammar values screen) is **still the old picture** (checked 2026-12-20, calibration round 1): replace it when the lesson moves. | PEDAGOGY Global Guardrails (cultural screening) |
| Devices | Every lesson works on computers (Chrome, Edge), iPad (Safari) and Android tablets (Chrome). Checked automatically on the Chromium and WebKit engines at desktop and tablet sizes on every change, then tried once on a real device of each kind before approval. | ARCHITECTURE §4.16 |
| Internet | Allowed. YouTube and the on-demand speech model download may stay; heavy parts load only when their screen needs them. | ARCHITECTURE §4.16 |
| Noro praise | After a right answer Noro shows a varied gesture (star, like, thumbs up, applause, high five), never the same one twice in a row. No counters, totals or collected stars on screen; the end-of-lesson celebration stays for mastery only. | PEDAGOGY A6–A7 |
| Noro look | Borderless everywhere (no medallion or halo). | PEDAGOGY A7 |
| Writing lesson size | The Harper checker (20.6 MB) loads in the background only when the workshop is near, not at the start; a load budget is added for every lesson. | ARCHITECTURE §4.16 |

## Plan (2026-12-09) — in priority order
**A. Reliable checks and consistent rules — ✅ done 2026-12-09, on main.** A1 check tools: free ports, server noise ignored, a crashed audit is one clear error, the Guide audit visits every screen. A2 lint: more task verbs, proper nouns in titles. A3 Noro praise rotation and borderless wording. A4 one source for the Noro engine (`compa.scorm.js`) in `sync_shared.py`. A5 versions and outdated sections (ARCHITECTURE layout and §4.12, STATE, this file, the broken link in the audio rule). A6 technical detail moved from PEDAGOGY to ARCHITECTURE without changing its meaning. A7 new checks: every referenced clip exists, timings up to date, unused clips, package and start-up size, outside hosts, and a screen gate (every screen at desktop and tablet sizes on both engines: no errors, footer and Continue visible, no scrolling).
**B. The three lessons to 0 errors.** Grammar: 4 missing clips + `mast_gate_prompt` re-generated, timings for 18 clips (16 missing, 2 stale), 10 screens that scroll or hide Continue on some device (`scr_game_diamonds` and `scr_game_runner` on all four; `scr_hots_fix`, `scr_hots_eval`, `scr_ccq_1`, `scr_p1` after the right answer; `scr_value`, `scr_mastery_remedial` at 1024; `scr_situation_1`, `scr_factory` by 6–7 px), 15 px placeholder, 12 unused clips removed, `team_engineers.jpg` replaced. Reading: 11 screens that scroll (`scr_hook_trip`, `scr_hook_predict`, `scr_read_passage` hide Continue on every device; the five vocabulary cards 7–43 px; `scr_diagram_lab`, `scr_value`, `scr_finale`), type floor on all 25 screens (options 17 px, badges 12 px), move to the current Noro home (old Guide pill, unlabelled home button), test hook, guide line for the first screen, *Let's*. Writing: 14 guide clips, type floor (video tabs 13 px, video question 16 px, paragraph heads 16 px, line height 1.35), hidden pointer after the workshop guide line, 404 for `js/vendor/harper/harper_wasm_slim_bg.wasm` (Harper already loads only on the workshop screen; ship the slim file or point the adapter to the file that exists). Each lesson then passes `lesson_check.py --browser`, the mastered and remedial paths, a real-device try, and the teacher's content review.
**C. Missing rules (drafts for approval).** Accessibility standard (keyboard, names, contrast, 44 px touch targets, video captions) with a check; load budget; device matrix; numbers for mastery and lesson length; a media register per lesson (source, licence, who screened it, when) with a check; unit data from the book (pages, words, Workbook items) for an automatic Workbook-isolation check; a short teacher guide and a version number per lesson.
**D. Template and automation.** Then Phases 3–5 below (template, LMS, CI, voice by API, shared engine, Bayan export).

## Phase 1 — Rules and checks ✅ (2026-12-02)
- [x] PEDAGOGY A8 (instructions and words on screen), A9 (questions and options); A4, A6, A7 updated.
- [x] ARCHITECTURE §4.13 (instruction system), §4.14 (LMS report and contact points), Stage E (one check).
- [x] Shared SCORM bridge v2 (`lab-module-skill/scripts/scorm.js`): final report, save guard (no silent cut at 4,000), review mode, four contact points; added to `sync_shared.py`.
- [x] `scripts/scorm_bridge_test.js` — strict fake SCORM 1.2 LMS (our own code).
- [x] `scripts/instruction_lint.py` — rule ids T1–T6, H1, G1–G5, Q1–Q12, L1–L2.
- [x] `scripts/report_map.py` — `res/report-map.json` for the LMS template.
- [x] `make_scorm.py` — checks before packaging, keeps the lesson's identifier, re-reads the zip.
- [x] `type_audit.py --a11y` — line height, line length, 200 % zoom.
- [x] `scripts/lesson_check.py` — one command, four QA layers.

## Phase 2 — Fix EW5 U3 grammar against the checks (in progress: code and words done 2026-12-02; voice next)
Before: 82 errors, 46 warnings. Now: `lesson_check.py --browser` → **13 errors, 16 warnings — all of them voice clips** (lint G5 / G3).
1. **Player code** ✅
   - [x] Task line under the title (`.task-line`, via the shared Lesson Kit); no `.cue-pill` left; state-dependent task lines rewritten (no "Step 1 of 2", "Completed ✓", emoji or quotes); the Q&A "Step 1 / Step 2" prompts removed.
   - [x] Shared Lesson Kit (`lab-module-skill/assets/lesson-kit/`): option order with the anti-streak rule on all 8 option sites; checked over 3 runs (never three in a row, places balanced).
   - [x] Tunnel screen: six slots that fill instead of "0 / 6 built"; stage badges lose their "n of m".
   - [x] Final report on the finale (`SCORM.report(SCORM.buildReport(...))`); the mission save point carries item scores (155 characters in a test) and is restored on resume; bridge v2.0.1 synced; after the report, saves stay on the device and no resume is offered. Browser test with a fake LMS: 3 commits during the lesson + 1 at exit, objectives O1 green 100, O2 amber 65, the rest grey.
   - [x] Official test hook behind `?test=1`; type audit opens lessons with it.
   - [x] Line height 1.4 on question text; three screens that scrolled after the task line was added now fit (1366 and 1024).
2. **Words (data)** ✅
   - [x] Every task line, title, stem, hint and feedback rewritten to A8–A9; buttons in sentence case (*Check sentence, Check my mastery, Next step, I'm ready*); `meta.lang = 'en'`; objective titles in English only (teacher drawer too); `noGuide` on the story screen; the gate and challenge screens play their recorded lines as guide lines.
   - [x] `res/report-map.json`; 62 unused machine / sign CSS rules removed (screenshots of all 41 screens unchanged beyond run-to-run noise).
3. **Voice** (mostly done)
   - [x] 16 missing clips generated; 3 of the 4 changed ones re-generated (2026-12-09 check).
   - [ ] Still to do: `mast_gate_prompt` (new wording), `guide_scr_interpret_1`, `guide_scr_say_marker`, `guide_scr_by_with`, `hint_say_again`; then `audio_timings.py` for every new clip (plan B).
   - [ ] Optional: the 16 G3 lines (recorded guide lines that use another verb than their task line).
3b. **Speaking step (2026-12-09)** ✅ `scr_say_marker`: listen 3× → record → on-device pronunciation match (ARCHITECTURE §4.15). Two clips to record: `guide_scr_say_marker`, `hint_say_again`.
4. **Done when** `lesson_check.py --browser` shows 0 errors, and the teacher has confirmed the tile-builder sentence is not a Workbook p.30 item and that vegetables / cakes / bakery fit the book level.

## Phase 3 — Template and the other lessons
- [ ] `lab-module-skill`: authoring checklist (A8–A9 data fields, report, checks) and starter data with `meta.lang`, `noGuide`, `fixedOrder`.
- [ ] Apply the same fixes to `ew5-u3-reading` (2026-12-02 lint: 56 errors, 47 warnings; its right answers are usually the longest option).
- [ ] Decide with the user on stage 2 of shared code: move the generic player core out of each `lesson-player.js`.

## Visual identity — Lesson Frame (2026-12-10, pilot)
- [x] Shared Lesson Frame: fixed 16:9 canvas, tokens, header/progress/footer, nine registered templates, subject colours (English blue, Arabic terracotta), showcase page in English and Arabic (RTL), *Adding a template* guide.
- [x] Pilot on `ew5-u3-grammar`: all 44 screens now the same size (1302 × 641 card inside the canvas), one title place, one button family.
- [ ] User review of the showcase and the pilot lesson; then apply to `ew5-u3-reading` and `ew5-u3-writing` (a `frame-bridge.css` each).
- [ ] Bundle an Arabic web font (OFL) for offline lessons before the first Arabic lesson.
- [ ] Decide whether learner text on 1024 × 768 tablets (canvas at 75 %) needs a larger `--lf-fs-body`.

## Arabic writing checker (2026-12-10)
- [x] Offline tiers: Ayaspell spelling (Hunspell WASM) + Ajyal rules for punctuation, hamza, ة/ه, ى/ي, ا الفارقة, tanween, اللام الشمسية and narrow grammar, on the hint-first ladder (`subjects/arabic/components/arabic-writing/`, ARCHITECTURE §4.18). Pilot page only.
- [ ] First Arabic writing lesson uses it (which lesson: to be chosen by the user); real-device try on iPad Safari (needs 16.4+).
- [ ] Online layer for deeper grammar: Supabase Edge Function holding the school's Gemini key, returning issues in the module's shape (interface ready: `registerOnlineLayer`).
- [ ] Collect real pupils' paragraphs (anonymised) to widen the test corpus and tune the rules.

## Phase 4 — LMS (WordPress)
- [ ] Identify the SCORM plugin (WordPress admin → Plugins, or its folder `wp-content/plugins/<name>`).
- [ ] Read its code: does it keep `cmi.objectives`? How often does it save, and how does it store results?
- [ ] If needed, a small companion plugin: one row per student per lesson, updated in place; the template shows the bands from `report-map.json`.
- [ ] Test on a staging copy of the site: a real upload (save point resume, full screen, microphone `allow="fullscreen; microphone"`), then a simulated class starting and finishing together.

## Phase 5 — Automated production (assessment 2026-12-09)
- [x] Lesson spec contract (JSON Schema) for `lesson-data.js` + validator in `lesson_check.py` — 2026-12-18, Claude: `contract/lesson.schema.json` v1.0.0, `exceptions.json`, `scripts/contract_check.py` (first layer of `lesson_check.py`), `contract_check_test.py`; ARCHITECTURE §4.20.
- [ ] Shared player core (one engine; lessons keep data + special screens only). — 2026-12-18, Claude: `lesson-engine.js` v1.0.0 (ARCHITECTURE §4.21); `ew5-u3-reading` moved. 2026-12-19, Claude: engine v1.1.0, `ew5-u3-grammar` moved (44 of 44 screens and both mastery paths match). Still to move: writing, EG10. Next (decision 2026-12-20, toolbox not template): the engine stays a toolbox. Lessons compose their own screens from shared tools and skill kits and may keep a screen type of their own with a reason; no lesson is written by filling in another lesson's data.
- [ ] Voice pipeline by API (Sulafat via Gemini TTS) from `voice_lines.json`, then `audio_timings.py`, in one command.
- [ ] CI on GitHub: `lesson_check.py --browser` + `sync_shared.py --check` on every push; packages built to `dist/`.
- [ ] Export contract to Bayan (lesson body importer).

## System for any model (plan approved 2026-12-20)
The plan doc *خطة العمل: صندوق أدوات الدروس التفاعلية* turns the repository into a system any capable model can follow to the same quality. Each stage is its own pull request.
- [x] Stage 0 — repository tidy: one source for every shared file (PR 16).
- [ ] Stage 1 — the `lesson-authoring` skill (behaviour, the six stages, guards), `AGENTS.md` as the one entry point, `agent_start.md` folded into the skill, `PEDAGOGY.md` rule ids, `scripts/doc_check.py`.
- [x] Stage 2 — `PLAN.md` and `REVIEW.md` templates, the new-lesson tool (`scripts/new_lesson.py`), the contract widened to 1.2 (C10–C13: misconception on every wrong option, hints in practice only, every objective measured); the engine's look is a shared file (`lesson-engine.css`) (2026-12-20, Claude).
  - Found by the trial lesson, for stage 4: the engine writes some English words and a few sizes inline (finale, mastery gate), so an Arabic lesson's core screens still show English; options without an icon get a gear. **Done 2026-12-20 (engine 1.2.0):** words in the lesson's language, sizes in `le-*` classes, no gear without an icon; the instruction lint now reads Arabic task verbs (T3), and `new_lesson.py --self-test` lints both starters.
- [x] Stage 3 — rubric R1–R10 with levels, floor and caps (`references/rubric.md`), the independent review method, model and anti-model examples, the failure log, and calibration round 1 on `ew5-u3-grammar`: 10 of 10 items within one point (2026-12-20, Claude).
- [ ] Stage 4 — toolbox: a contract per tool and a generated index, imported skills sorted, missing small tools, the skill kits joined, missing checks (contrast, keyboard, 44 px targets, tokens, fidelity).
- [ ] Stage 5 — move the writing lesson, then EG10, through the new gates.
- [ ] Stage 6 — one request, three models: compare checks and rubric scores; fix gaps in the system.

## Housekeeping and trials
- [x] Folder layout by subject: global files vs `subjects/<subject>/` (2026-12-10, Claude; rules in `subjects/README.md`).
- [x] Arabic writing checker moved to `subjects/arabic/components/arabic-writing/`; its `sync_shared.py` entries use that path (2026-12-10).
- [x] Delete `video-explainer-main.zip` from the repository root (done in commit 8b95e25).
- [x] Delete `subjects/english/lessons/ew5-u3-grammar.rar` (old backup) — 2026-12-09, Claude; folder layout in `README.md`, local tidy with `scripts/tidy-workspace.ps1`.
- [ ] Set up `video-explainer` on the Windows machine (WSL) and make a first trial clip (ARCHITECTURE §4.11).
- [ ] Install Parakeet and listen-check word lighting.
- [ ] Watch Noro (Guide Spark v3.3) with a class.
- [ ] Figma "Ajyal Guide Spark": the code is the source now; add an archive note or update it only if the design is needed outside lessons.
- [ ] On hold (teacher's request): spoken feedback on concept cards with matching recordings.
