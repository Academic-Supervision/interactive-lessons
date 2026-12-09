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
3. **Voice** (next)
   - [ ] Generate the 16 missing clips and re-generate 4 changed ones — `lessons/ew5-u3-grammar/VOICE_SCRIPT.md` (final wording, ids, steps); listen-check; then `audio_timings.py`.
   - [ ] Optional: the 16 G3 lines (recorded guide lines that use another verb than their task line).
3b. **Speaking step (2026-12-09)** ✅ `scr_say_marker`: listen 3× → record → on-device pronunciation match (ARCHITECTURE §4.15). Two clips to record: `guide_scr_say_marker`, `hint_say_again`.
4. **Done when** `lesson_check.py --browser` shows 0 errors, and the teacher has confirmed the tile-builder sentence is not a Workbook p.30 item and that vegetables / cakes / bakery fit the book level.

## Phase 3 — Template and the other lessons
- [ ] `lab-module-skill`: authoring checklist (A8–A9 data fields, report, checks) and starter data with `meta.lang`, `noGuide`, `fixedOrder`.
- [ ] Apply the same fixes to `ew5-u3-reading` (2026-12-02 lint: 56 errors, 47 warnings; its right answers are usually the longest option).
- [ ] Decide with the user on stage 2 of shared code: move the generic player core out of each `lesson-player.js`.

## Phase 4 — LMS (WordPress)
- [ ] Identify the SCORM plugin (WordPress admin → Plugins, or its folder `wp-content/plugins/<name>`).
- [ ] Read its code: does it keep `cmi.objectives`? How often does it save, and how does it store results?
- [ ] If needed, a small companion plugin: one row per student per lesson, updated in place; the template shows the bands from `report-map.json`.
- [ ] Test on a staging copy of the site: a real upload (save point resume, full screen, microphone `allow="fullscreen; microphone"`), then a simulated class starting and finishing together.

## Phase 5 — Automated production (assessment 2026-12-09)
- [ ] Lesson spec contract (JSON Schema) for `lesson-data.js` + validator in `lesson_check.py`.
- [ ] Shared player core (one engine; lessons keep data + special screens only).
- [ ] Voice pipeline by API (Sulafat via Gemini TTS) from `voice_lines.json`, then `audio_timings.py`, in one command.
- [ ] CI on GitHub: `lesson_check.py --browser` + `sync_shared.py --check` on every push; packages built to `dist/`.
- [ ] Export contract to Bayan (lesson body importer).

## Housekeeping and trials
- [ ] Delete `video-explainer-main.zip` from the repository root.
- [x] Delete `lessons/ew5-u3-grammar.rar` (old backup) — 2026-12-09, Claude; folder layout in `README.md`, local tidy with `scripts/tidy-workspace.ps1`.
- [ ] Set up `video-explainer` on the Windows machine (WSL) and make a first trial clip (ARCHITECTURE §4.11).
- [ ] Install Parakeet and listen-check word lighting.
- [ ] Watch the Guide Spark v1.1 with a class.
- [ ] Figma "Ajyal Guide Spark": the code is the source now; add an archive note or update it only if the design is needed outside lessons.
- [ ] On hold (teacher's request): spoken feedback on concept cards with matching recordings.
