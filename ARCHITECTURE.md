# Interactive Lessons — Technical Architecture & Stack Map

This document defines the unified architecture, skills, workflows, and tools used to build **Ajyal Al-Mawaheb Interactive Lessons** across multiple AI models.

## 1. Repository Layout

```text
interactive-lessons/
├── AGENTS.md                 # Universal entrypoint for all models
├── PEDAGOGY.md               # Single Source of Truth for how lessons teach (general rules + per-strand rules)
├── CLAUDE.md                 # Claude Code entrypoint -> AGENTS.md + PEDAGOGY.md
├── GEMINI.md                 # Antigravity / Gemini entrypoint -> AGENTS.md + PEDAGOGY.md
├── ARCHITECTURE.md           # This file (technical repository layout & tooling map)
├── CHANGELOG.md              # Append-only shared evolution log
├── STATE.json                # Machine-readable stack manifest
├── .gitignore                # Ignores .claude/, .cursor/, dist/, __pycache__/
├── .agents/
│   ├── rules/                # 6 non-pedagogical technical/protocol rules
│   ├── presets/
│   │   └── video-explainer/  # ajyal-lesson.json style + Lexend for lesson video clips
│   └── skills/               # 36 canonical interactive-lessons skills (1-level deep)
│       ├── lab-module-skill/ # Technical SCORM 1.2, single-HTML, intro iframe, voice scripts; shared sources in assets/:
│       │                     #   guide-spark/ (Noro v3.3 bridge + vendor/compa.scorm.js), lesson-kit/, reading-stage/ (AjyalReader),
│       │                     #   sim-board/, speech-engine/, intro/ — GLOBAL: used by every subject (scripts/sync_shared.py keeps lesson copies)
│       ├── video-explainer/  # Code-rendered explainer clips for video screens (upstream, unmodified)
│       ├── ui-ux-pro-max/    # Design intelligence + Python BM25 search
│       ├── emil-design-eng/  # UI polish & micro-interaction craft
│       ├── choreograph/      # Multi-element animation sequencing
│       ├── gsap-*/ (8)       # GreenSock animation suite
│       ├── threejs-*/ (13)   # Three.js WebGL/WebGPU suite
│       ├── game-development/ # Game orchestrator (routes to web-games and 2d-games below)
│       ├── web-games/        # Browser 2D/3D/hybrid DOM+canvas game patterns
│       ├── 2d-games/         # Sprites, tilemaps, 2D physics, cameras, genres
│       └── animate/ … design-motion-principles/ (7) # Motion craft & review (emilkowalski, kylezantos)
├── .claude/skills/           # Local NTFS Junction -> ../.agents/skills (gitignored)
├── .cursor/skills/           # Local NTFS Junction -> ../.agents/skills (gitignored)
├── subjects/                 # SUBJECT-SPECIFIC files (rules: subjects/README.md)
│   ├── README.md             # Global vs subject: what goes where, how to add a subject
│   ├── english/
│   │   ├── README.md         # Subject sheet: en-GB, Sulafat voice, lessons, components, sources
│   │   ├── lessons/          # ew5-u3-grammar (reference), ew5-u3-reading, ew5-u3-writing
│   │   ├── components/
│   │   │   └── writing-workshop/  # WritingWorkshop + Harper (en-GB) — copied only into English lessons
│   │   └── knowledge/        # ELT sources: standards, grammar, mechanics, prompts, L1-Arabic error bank (index.json, sources.json)
│   └── arabic/
│       ├── README.md         # Subject sheet (RTL, Arabic writing checker home)
│       ├── lessons/          # (first Arabic lesson goes here)
│       └── components/
│           └── arabic-writing/    # Arabic writing checker (Hunspell WASM + Ayaspell, Ajyal rules) — copied only into Arabic lessons
├── ROADMAP.md                # Decisions and the work plan in priority order
└── scripts/
    ├── setup-links.ps1       # Recreates project & optional global NTFS junctions
    ├── export-web-bundle.ps1 # Generates dist/INTERACTIVE_LESSONS_BUNDLE.md for web chats
    ├── type_audit.py         # Type floor + no-scroll check (Playwright)
    ├── spark_audit.py        # Guide Spark check on every screen (Continue, then the test hook): overlap, home button, replay, reminder, pointer handover
    ├── a11y_audit.py         # Access on every screen: contrast, 44 px targets, keyboard reach, control names, focus rings (PEDAGOGY A4.15)
    ├── fidelity_check.py     # Reading texts word for word against the lesson's source/book.md; no Workbook item (PEDAGOGY A2.1, A2.2)
    ├── token_check.py        # The lesson's own CSS uses the Lesson Frame's colour and type tokens, no raw values (§4.19, PEDAGOGY G.1)
    ├── gate_audit.py         # Screen gate: every screen, before and after the right answer, desktop + tablet profiles, Chromium + WebKit (§4.16)
    ├── media_check.py        # Clips referenced vs present, timings present and current, unused clips, package size, outside hosts (§4.16)
    ├── audit_server.py       # Quiet local server on a free port, shared by the browser audits (they can run in parallel)
    ├── sync_shared.py        # Copies shared files into lessons: global sources into every subject, subjects/<s>/components/ only into subject <s>; --check fails on drift
    ├── lesson_check.py       # One check before delivery: runs everything below, sorted into four QA layers
    ├── instruction_lint.py   # Task lines, titles, guide lines, questions, options, language (PEDAGOGY A8–A9, §4.13)
    ├── report_map.py         # Writes / checks res/report-map.json, the key the LMS template reads (§4.14)
    ├── scorm_bridge_test.js  # Tests js/scorm.js against a strict fake SCORM 1.2 LMS (node)
    └── audio_timings.py      # Builds res/js/audio-timings.js (loudness envelope + Parakeet word times)
```

> **Global vs subject rule:** a file is global when every subject can use it unchanged (the player kit, Noro, the SCORM bridge, the reading stage, the speech engine with its `lang` setting, the scripts, the skills and rules). A file is subject-specific when it only works in one language or teaches one subject's content (lessons, language checkers and dictionaries, subject knowledge cards, subject teaching notes): it lives under `subjects/<subject>/`. When a subject component turns out to be useful for all subjects, move it to `.agents/skills/lab-module-skill/assets/` and make its language a setting. Details: `subjects/README.md`.

> **Isolation Rule:** School exam and academic report skills (`academic-report-designer`, `ajyal-exams`, `exam-paper`) are strictly **excluded** from this repository and remain isolated in global user configuration.

---

## 2. Technical Pipeline & Tool Routing

> All **teaching rules** (stage order, strand rules, feedback, adaptation, motivation, teacher voice) live solely in **[PEDAGOGY.md](./PEDAGOGY.md)**. This file holds only the technical way to implement them (§4).

### Stage A: Technical Packaging, Intro Bridge & Voice Utilities (`lab-module-skill`)
- Follow [INSTRUCTIONS.md](./.agents/skills/lab-module-skill/INSTRUCTIONS.md) for viewport contracts, Three.js camera docking, `window.INTRO` / `postMessage` bridge (`assets/intro/`), SCORM 1.2 (`make_scorm.py`, `scorm.js`), offline single HTML (`bundle_single_html.py`), and batch audio scripts (`process_voice.py`, `openrouter_tts_runner.js`, `voice_review_template.html`).
- Guide character (Noro): `assets/guide-spark/` (bridge module, CSS, Noro engine `vendor/compa.scorm.js`, README) — §4.12. **Shared source:** lessons hold copies made by `scripts/sync_shared.py`; never edit a copy inside a lesson.
- SCORM bridge: `scripts/scorm.js` (v2, §4.14) is a shared source too; lessons get `res/js/scorm.js` from `sync_shared.py`. `make_scorm.py` checks the lesson before it packages it.
- Lesson Frame: `assets/lesson-frame/` (`lesson-frame.css` + `lesson-frame.js`, §4.19) — the fixed 16:9 canvas, design tokens, header/progress/footer and the registered slide templates; each subject's colour in `subjects/<subject>/theme/lesson-theme.css`. Showcase: `assets/lesson-frame/showcase/index.html`.
- Lesson Kit: `assets/lesson-kit/` (`lesson-kit.js` + `lesson-kit.css`, §4.13) — option order with the anti-streak rule, the task line under the title, progress slots. Shared source; load after the lesson's own CSS / after `guide-spark.js`.

### Stage B: UI Design, RTL & Motion Libraries
- **Design System & Palettes:** Use `ui-ux-pro-max` (`python .agents/skills/ui-ux-pro-max/scripts/search.py ... --rtl` for Arabic lessons) alongside `.agents/rules/school-identity.md` and `.agents/rules/arabic-rtl-direction.md`.
- **Micro-Interactions & Motion Choreography:** Apply `emil-design-eng`, `choreograph`, and the 8 `gsap-*` skills (using local `vendor/gsap.min.js` offline bundles).

### Stage C: 3D Scenes & Games
- **3D WebGL / WebGPU:** Use the 13 `threejs-*` skills.
- **2D & Browser Games:** Use `game-development`, `web-games`, and `2d-games`.

### Stage D: Media & Voice Tool Workflows
- **Audio Generation Tools:** Follow `.agents/rules/audio-tts-workflow.md` (`generate-speech` + `ffmpeg` `-16 LUFS`, or `elevenlabs` MCP).
- **Image & Video Tools & Cultural Screening:** Follow `.agents/rules/media-generation-workflow.md` (`canva` MCP, Gemini / AI Studio / Google Flow via `custom-browser` MCP, hybrid real-footage + 2.5D programmatic videos in §4, and mandatory Islamic cultural visual screening in §5).
- **Lesson video pipelines:** Use either **Hybrid Real-Footage + 2.5D Programmatic Video** (§4.11b — preferred default for factual, documentary, and accuracy-critical conceptual videos) or the `video-explainer` skill (§4.11a — short motion-graphics clips), only for the four video places allowed in PEDAGOGY A4 — never to build a lesson.
- **Word timings:** `python scripts/audio_timings.py subjects/<subject>/lessons/<lesson>/res` after any clip is added or replaced (§4.6).

### Stage E: Automated Verification Stack
- **One command before delivery:** `python scripts/lesson_check.py subjects/<subject>/lessons/<lesson> --browser --out report.md`. It runs every check and sorts the findings into five QA layers; deliver only at **0 errors**, and read every warning.
  - **Mandatory Pre-Delivery Headless Browser Gate (Even on Isolated/ZIP Edits — 2026-12-09):** `node --check` only verifies syntax, never runtime exceptions or layout clipping. Before delivering any lesson package or ZIP after *any* JS/CSS/data edit, open `index.html?test=1` in headless Chrome/Playwright at `1366×768` and `1024×768` and verify on **every screen** (both initial state and interactive completed state): (1) `0` `pageerror` / `console.error` exceptions, (2) `.card-footer` and `Continue →` (or `Practice Again`) render and activate cleanly, and (3) `0` vertical or horizontal overflow (`scrollHeight <= innerHeight`, `scrollWidth <= innerWidth`). `gate_audit.py` runs this gate automatically on every device profile of §4.16.
  - *Contract (first layer, §4.20):* `contract_check.py` — the lesson data against `contract/lesson.schema.json` and `contract/exceptions.json`: screen types, required fields, ids and references (rules C1–C9).
  - *Functional:* shared files in sync (`sync_shared.py --check`), the SCORM bridge against a strict fake LMS (`scorm_bridge_test.js`), the package check (`make_scorm.py --check`), the report map (`report_map.py --check`), the player sends the final report, nothing but `js/scorm.js` talks to the LMS, guide clips exist, test hook present.
  - *Instructional:* `instruction_lint.py` question and option rules (Q, PEDAGOGY A9).
  - *Editorial:* `instruction_lint.py` task line, title, guide line and language rules (T, H, G, L, PEDAGOGY A8 / A7).
  - *Accessibility (`--browser`):* `type_audit.py --a11y` (type floor, no scrolling at 1366 and 1024, line height ≥ 1.4 and ≤ 75 characters a line for text of two or more lines, no sideways scrolling at 200 % zoom) and `spark_audit.py`.
  - *Media (functional layer):* `media_check.py` — every clip the data or the player names exists; every played clip has a timing entry and the timing matches the clip length (±0.25 s); unused clips; package size; outside hosts (§4.16).
  - *Screen gate (`--browser`):* `gate_audit.py` — every screen, before and after the right answer, on the device profiles of §4.16: no page or console errors, no failed same-origin files, no vertical or sideways scrolling, footer and Continue fully visible; start-up download size.
  - The three browser audits run in parallel, each on its own free port (`audit_server.py`); a crashed audit is reported as one clear error.
- **Automatic gate on GitHub (`.github/workflows/lesson-checks.yml`, 2026-12-18):** every pull request and every push to `main` runs (1) *tooling* — `sync_shared.py --check`, `contract_check_test.py`, `scorm_bridge_test.js` on the source bridge, plus a contract report for every lesson in the run summary (the report alone does not fail the run); (2) *lessons* — `lesson_check.py --browser` on every lesson folder the change touches; one error fails the run. A lesson nobody touched is not re-checked, so old findings surface when someone next edits that lesson. `workflow_dispatch` checks named lessons, or all of them. With branch protection on `main` (Settings → Branches → require the *Lesson checks* jobs), a red run cannot be merged.
- **Lesson status (`meta.status`, §4.20):** `ready` (the default) — every check is strict; `draft` — voice-production findings (G5, a missing clip, missing or stale timings) count as warnings, so a lesson can be merged while its clips are recorded. Everything else stays strict in a draft. Set `ready` when the clips are in.
- Browser audits need `window.__T = { STATE, DATA, renderCurrentScreen }` behind `?test=1` (§4.13); until a lesson has it, `lesson_check.py` adds it to a throwaway copy.
- WebKit (Safari engine) needs a one-time install on the machine that runs the checks: `python -m playwright install webkit`. Without it `gate_audit.py` gives a warning and checks Chromium only.
- Contact sheet + fresh eyes (borrowed from `video-explainer`): tile one screenshot per screen into a single image and give it, with only the lesson title, to a reviewer that did not build the lesson (a fresh subagent, or the author if none). Ask: does any screen read as a static slide where the learner only presses *Next*? Does any motion or picture decorate rather than carry meaning? Fix every yes.

---

## 3. Connected Tools & Runtime Dependencies
- **MCP Servers:** `custom-browser` (active Chrome profile), `canva`, `elevenlabs`
- **Antigravity Plugins:** `canva`, `figma`, `gsheets`
- **Local CLI Runtimes:** `python` (3.13+), `git`, `node` / `npx`, `ffmpeg`

---

## 4. Lesson Build Conventions (implements PEDAGOGY.md)

> Moved from `PEDAGOGY.md` on 2026-12-01. When a convention here conflicts with `PEDAGOGY.md`, the pedagogy wins.

### 4.1 Portal intro (`assets/intro/intro.html`)
- **One page, one setting file (2026-12-20):** `assets/intro/intro.html` is shared and copied into each lesson's `res/intro/` by `sync_shared.py`; the lesson keeps only `res/intro/intro-config.js` (`window.INTRO`: subject, unit, kind, title, labels, `videoSrc`, `worldImage`, `emergeStart` / `emergeFull` / `finishAt`, `tunnelEnd`). The portal videos (`ajyal_portal.mp4`, `bayan_portal.mp4`, and the Bayan 1080p master) live in `assets/intro/` and are copied when the settings name them. Never edit `intro.html` inside a lesson. The rest of this section describes the older v1 page; the current behaviour is §4.9 (*Start*, *Portal emerge*).
- Sound-unlock gate first, with a visible `Skip Intro` control.
- Play `ajyal_portal.mp4`; reveal the Stage 1 story image out of the tunnel centre (`scale` + circular portal emerge, `t ≈ 7.15s–9.05s`). No white or bright flash overlays.

### 4.2 Story hook (Stage 1)
- Opening image full-width in the stage; no side-panel chat stacks.
- Dialogue: studio audio synced to a floating caption strip at the bottom of the frame.
- Clicking the scene landmark triggers a gradual camera push-in (`~1.0s–1.25s`, `cubic-bezier(0.22, 1, 0.36, 1)`) landing on a straight-on, eye-level close-up of that same anchor.
- Never label slides "Zoomed In" / "Zoomed View" or similar.

### 4.3 Simulations and rule builder
- Transformations are animated physically (elements move, reorder, flip capitals, attach helpers, morph) with GPU-composited GSAP timelines — never static box toggles.
- Formula builder: learner orders the blocks; on a wrong order, run a synchronised auto-arrange animation applied live to a model sentence, then unlock the reference grid (e.g. V3 verb explorer).
- Smooth easing everywhere; no mechanical jitter.
- Motion tokens (`MOTION` in `lesson-player.js`): `fast` 0.2s for UI, `base` 0.28s, `meaning` 0.7s for words that move, one `pop` ease (`back.out(1.7)`).
- Teaching animations pause before each beat (`tl.addPause('label-=0.02')`) until the learner taps **▶ Next Step**; a `.spotlight` class dims every block except `.is-focus`.
- Statement → question moves use FLIP (record rects → re-render → animate from the old position with a small lift).

### 4.4 Path colour coding
| Path | Classes | Colour | Used for |
| :--- | :--- | :--- | :--- |
| Core | `theme-core` / `badge-core` | Cobalt `#1d5bd6` | Discovery, formula, video, guided practice, values |
| Remedial | `theme-remedial` / `badge-remedial` | Amber `#e68a1e` | `boost_*` scaffolds, HOTS cues, `scr_mastery_remedial`, `scr_mastery_recheck` |
| Challenge / HOTS | `theme-challenge` / `badge-challenge` | Purple `#6b21a8` | `challenge_*` missions, Stage 5 HOTS |
| Mastery | `theme-mastery` / `badge-mastery` | Emerald `#138a5b` | Mastery check, result gate, celebration screen |
- The Crimson `#c81e3d` "needs teacher support" flag appears in the teacher report only, never on the student screen (PEDAGOGY A6).

### 4.5 Screen components
- Viewports: no scrolling or horizontal overflow at `1366x768` and `1024x768`; phones in portrait show a rotate-device message.
- Pointer: the Guide Spark pointer (Noro dual-leaf pointer, inline SVG from `GuideSpark.pointerSvg()`, §4.12; 44 / 34 inline / 56 cue px), oriented `right` / `down` / `left` (mirrored) / `up` beside the trigger or Next button, never covering a click target. Three soft pulses, then still; one reminder pulse after 8 s idle (max two). `pointing_hand.png` is only a fallback when the module is missing.
- Answer options use meaning-matched inline SVG icons, not emoji.
- Every question has a 🔊 replay button.
- Item widget `mountItem()` kinds: `choose`, `type` (typed V3 with misconception codes V1 / V2 / -ed / -ing / spelling), `build` (tiles with trap tiles). Used by practice, final check and second check.
- Screen types added in v1.5: `check`, `quick_round` (`retrieval` / `fluency`, no score), `question_morph`, `factory`, `mission_break`. Lesson order comes from `screenOrder` in `lesson-data.js`.

### 4.6 Audio implementation
- Clips at `audio/<clip>.mp3`, produced per `.agents/rules/audio-tts-workflow.md`.
- Unlock audio on first gesture (`pointerdown` / intro gate); cancel playing audio cleanly on navigation.
- Never bake the student's LMS name into a recorded clip.
- Word timings: `python scripts/audio_timings.py subjects/<subject>/lessons/<lesson>/res` writes `res/js/audio-timings.js` with `AUDIO_ENV` (20 ms loudness envelope, always) and `AUDIO_WORDS` (spoken word start/end from Parakeet, when installed; see `audio-tts-workflow.md` §3). `wordStartTimes` uses `AUDIO_WORDS` when its word count matches the words on screen, otherwise it snaps to quiet gaps in `AUDIO_ENV`. Use `--clips <id> …` to redo only changed clips.

### 4.7 Mastery, telemetry and SCORM
- Mastery items: `maxAttempts: 1`, no hints; result evaluated after the learner action gate (`scr_mastery_gate`).
- During the lesson the UI shows **no** stars, likes, streaks, scores or counters. `scr_finale` shows celebration stars only for `mastered_first_try` / `mastered_after_remedial`; `not_mastered` gets encouragement only.
- `AjyalTelemetry` records per-objective mastery %, misconception codes, and the final status (`mastered_first_try`, `mastered_after_remedial`, `not_mastered`), persisted to SCORM state for the teacher.
- Final check = every `isMastery` screen (`MASTERY_IDS`); mastered only if all are correct. Missed objectives go to `final_mastery_report.missed_objectives`; the second check draws one item per missed objective from `recheckBank`.
- Mission save point: `SCORM.saveProgress(obj, screenId)` writes `cmi.suspend_data` + `cmi.core.lesson_location` (localStorage fallback) and `cmi.core.exit = suspend` on early exit; a returning learner sees **▶ Continue Mission 2**. The save point also carries each objective's best item scores, so the final report covers both missions when they are done on different days (§4.14).
- The final report and the four LMS contact points: §4.14.
- Clips not yet recorded stay in `PENDING_STUDIO_AUDIO`; those screens are silent (text only) until the clip is added to `STUDIO_AUDIO_IDS` and `imsmanifest.xml`.
- Learner name: read `cmi.core.student_name`, reorder `"Last, First"`; fallback `Junior Engineer` / `عالِم المستقبل`. No name-entry screen when SCORM is active.

### 4.9 v2 interface system (EW5 U3 reference lesson, 2026-12-01)
> Describes the inner screens of the English lessons as built before the Lesson Frame. On a lesson that uses the frame, §4.19 sets the canvas, type scale and colours; the rest of §4.9–§4.10 still applies to those inner screens.
- **Start:** a title card (subject · unit · lesson · Start; no logo, no school name). Start fades the card, then requests full screen on the parent page (`__ajyalEnterFullscreen`) and plays the portal. A top-right control switches *Exit full screen / Full screen*; if full screen is blocked (LMS frame without `allow="fullscreen"`, iPhone) the lesson simply stays in the window.
- **Portal emerge:** the story scene grows from the tunnel centre, driven every frame by `video.currentTime` (`emergeStart` 5.6 s → `emergeFull` 8.6 s, `finishAt` 9.0 s in `intro.html` → `window.INTRO`), with a strong ease-in growth curve (an opening getting closer).
- **Type:** Lexend (OFL), bundled at `res/fonts/`. Target sentences 32–42 px, fitted in JS so they stay on one line.
- **Sentence roles (fixed colours everywhere):** `.rp-obj` blue · `.rp-be` amber · `.rp-v3` bronze · `.rp-agent/.rp-rest` slate. Build sentences with `roleSentenceHtml(parts)`.
- **Words light up as spoken:** `speakWithWords(text, clipId, wordEls, btn)`. Timings come from `res/js/audio-timings.js` (§4.6: Parakeet word times when they match, else the 20 ms loudness envelope snapped to quiet gaps). Regenerate it with `scripts/audio_timings.py` whenever clips change.
- **Sign close-up:** one camera move (`power3.inOut`, 1.5 s). The photo and a crisp CSS board share the same affine path (board laid out at the final rect, animated from `scale(1/Z)`), so text is sharp at the end.
- **Concept card (`type: 'concept'`):** sentence strip → ≤8-word question → 2–3 picture cards; feedback appears on the chosen card. Blank-gap MCQs show the pick inside the sentence with a short misconception tag.
- **Sentence Stage (`type: 'machine'`):** two lines (active/passive), one grammar move per tap (*Next step*), spotlight dimming, words travel on an arc (x `power2.inOut`, y `power3.inOut`), letter swaps after landing. Replaces the old conveyor/gear machine.
- **Interaction extras:** drag-first + tap-fallback via Pointer Events (`touch-action: none`, floating `.pa-drag-ghost`, `.is-drop-hover` magnetic target glow, and lock-correct-on-retry in green for practice matching/ordering), plus drag-to-build tiles with tap fallback (`enableTileDrag`); one-time "watch me" demos that show *how*, never the answer (`playDemoOnce`, remembered in localStorage); mission map with four stops (Discover · Practise · Use · Check) instead of "Step x / N"; synthesized soft UI sounds (`sfx`, no files, no buzzers, follows the Sound toggle).
- **Speaking (`type: 'speak'`):** MediaRecorder → in-memory blob → side-by-side sound shapes → self-check. Nothing is stored or sent; the blob is released on leaving the screen. Optional "I heard…" check runs only with on-device recognition (`SpeechRecognition.available({ processLocally: true })`); otherwise hidden. LMS frames may need `allow="microphone"`.
- **ui-ux-pro-max:** use its targeted `--domain` searches and checklists only; never adopt its generated design system (it proposes website patterns, non-school colours and CDN fonts). School identity and `PEDAGOGY.md` always win.

### 4.10 v2.1 refinements (EW5 U3 reference lesson, 2026-12-02)
- **Intro handoff:** the first screen's picture carries `data-intro-target`. While the portal plays, the lesson page hides everything around that picture (`holdForIntro`). The portal reveals the picture **in its own place and size** through a widening soft round opening that starts at the tunnel end (`INTRO.tunnelEnd`, 0–1 of the video frame) — nothing scales. Then the portal fades and the rest of the screen settles in (`releaseIntroHold`). Without a target (standalone, resumed lesson) the picture fills the screen through the same opening.
- **One-tap sign move:** tapping the sign lifts the car photo into a fixed layer (`STATE.signFly`); the sign screen (`signFlyIn`) runs one 2.1 s `power2.inOut` camera path for the sign's centre and width. The car photo, the close photo and the crisp board all ride that path; the photos cross-fade mid-move and the frame grows from the car picture to the sign stage.
- **Type floor:** the last block of `lesson.css` sets the sizes in PEDAGOGY A4 (`--fs-en`, `--fs-en-lg`, `--fs-label`, `--fs-meta`). `scripts/type_audit.py <lesson>/res` opens every screen (boosters and remedial included) at 1366 and 1024 and lists any text under the floor and any page that scrolls; run it before delivery and keep it at "problems: 0". New classes must be added to its META/LABEL lists only if they really are meta or labels.
- **Layouts that keep large type:** concept cards with a photo use a two-column card (photo · sentence/question/answers) and `fitOneLine(el, box, max, min, wrapSize)`; tunnel matching runs in parts of three pairs; the Writer's Studio shows one step at a time; the factory puts the four word columns on top and the build line beside the notice board.
- **Slide numbers:** each footer shows the screen's fixed place in `DATA.screens` (boosters continue after them), so a number never changes with the learner's path.

### 4.11a Video screens made with `video-explainer` (2026-12-02)
- **Where:** only the four video places in PEDAGOGY A4 (hook, in-context input with checkpoints, mission review, remedial replay). The skill renders one clip; the lesson player shows it (`interactive_video` scene with `mode: 'video'` and a checkpoint, or the hook / review / remedial video). It never makes screens, questions or the lesson flow. Keep the skill's own files unmodified; lesson limits live here and in `media-generation-workflow.md` §3.
- **Source folder:** `subjects/<subject>/lessons/<lesson>/video-src/<slug>/` (`script.md`, `graphics/`, `media/`, `captures/`, narration audio). `work/`, `hf/` and `renders/` are build output and are git-ignored; only the final clip is copied to `res/assets/video/<slug>.mp4`.
- **`script.md` header:** `Mode: motion` · `Aspect: 16:9` · `Audience: eli5` · `Style: ../../../../../../.agents/presets/video-explainer/ajyal-lesson.json` · `Voice: narration.wav` · `Captions: on` · `Music: none` · `Sound effects: subtle` · `Max duration: 60`.
- **Voice:** the narration is the lesson's teacher voice (PEDAGOGY A7), generated with the approved tools in `audio-tts-workflow.md` and saved as `narration.wav` in the source folder; the skill only aligns it. Never `kokoro:` or `gemini:` voices from the skill.
- **Words:** the book's language and level; about 2 spoken words per second (not the skill's 2.5), so a 60 s clip carries ≤ 120 words.
- **Look:** the preset sets Lexend, Ajyal navy and caption size. Sentence parts in graphics use the dark-board role colours from `lesson.css` (`.sz-board`): object `#a9c7ff` · be `#ffd27a` · V3 `#ffb48a` · rest `#e9e2c8`, so a sentence looks the same in the video and on the lesson screens.
- **Pace:** the skill's "visible change every 2–3 s" gives way to PEDAGOGY A4: motion only when it carries meaning, one idea per beat, no clip art. A clip that would teach a rule step by step belongs on a learner-paced screen (§4.3), not in a video.
- **Captions:** 64 px in the 1920-wide render; show the clip at least 720 px wide on a 1366 screen so captions stay ≥ 24 px (PEDAGOGY A4 type floor).
- **Delivery:** `render.py --share` and use the 720p copy, ≤ 3 MB per clip (re-encode with `-crf 28` if larger). The skill's `qa.py` aims at −14 LUFS for standalone videos; re-normalise the clip to the lesson's −16 LUFS before copying it in: `ffmpeg -i clip.mp4 -c:v copy -af loudnorm=I=-16:TP=-1.5:LRA=11 -c:a aac -b:a 96k out.mp4`. Add the file to `imsmanifest.xml`.
- **Checks:** `qa.py` 10/10 on the render (before re-normalising), the skill's fresh-eyes slide check, then the lesson's Playwright suite and `type_audit.py`.
- **Not used without approval:** `Mode: illustrated` / `3d` (6–7× the tokens), Gemini API voices or Lyria music, web clips without a clear licence.

### 4.11b Hybrid Real-Footage + 2.5D Programmatic Lesson Videos (Factual, Documentary & Conceptual Standard — 2026-12-09)
- **When to use:** Preferred pipeline for factual, documentary, and conceptual lesson videos across **any** subject (science, geography, history, language, storytelling, engineering, etc.) where real-world authenticity and exact visual/diagrammatic accuracy matter. Full routing & Islamic cultural screening rules live in `.agents/rules/media-generation-workflow.md` §4–§5 and `PEDAGOGY.md` A4.
- **Flexible clip & animation mix:**
  - **Real open-license video clips** (Wikimedia Commons CC/GFDL/PD or clearly licensed stock): trim to **whatever duration serves the scene** (no artificial 3–6 s cap — short establishing cuts or extended 15–30+ s real-world sequences are both valid). Keep licence attribution in the build folder.
  - **2.5D programmatic animations** (HTML5 Canvas / SVG / CSS rendered deterministically via headless Chrome CDP): layered depth, perspective extrusion, beveled dioramas, conceptual timelines, maps, cutaways, and crisp callouts — applicable to any concept, not limited to technical diagrams.
- **Per-scene audio-first assembly (100% voice-to-visual sync):**
  1. Generate **one separate narration WAV per scene** in the lesson's locked teacher voice (`Sulafat` `en-GB` for English, per `audio-tts-workflow.md`), trim silence, normalize to `-16 LUFS` (`48 kHz` stereo), and pad each scene with a `0.35–0.40 s` lead-in.
  2. On every scene ending at an interactive learner checkpoint, append a **`1.5–1.6 s` silent visual hold** so the frame freezes cleanly without clipping the final syllable.
  3. Measure exact scene durations (`timeline.json`), concatenate into `master_narration.wav`, and generate exact `.vtt` captions (`<track kind="captions">`, off by default and learner-toggleable via `CC`).
  4. Set each checkpoint's `pauseAt` inside the silent hold (`sceneEnd - 0.80 s`) and `replayFrom` to the scene's exact start timestamp.
- **Compositing & transparent RGBA overlay guardrail (zero black-screen bugs):**
  - When rendering HUD badges, titles, or animated callouts over live video clips, capture RGBA frames directly via **`canvas.toDataURL('image/png')`** (never full-page screenshots that pick up an opaque `<body>` background) and verify programmatically (`center_alpha == 0`) before compositing.
  - Normalize and concatenate mixed real-footage and programmatic segments via FFmpeg `filter_complex` (`scale=1280:720`, `setsar=1,fps=24,format=yuv420p`) and mux with `master_narration.wav` using H.264 (`-pix_fmt yuv420p -movflags +faststart`) + AAC.
- **Player checkpoint UX rules:**
  - Provide **`↺ Replay this part`** at every checkpoint.
  - Call `stopAllAudio()` on checkpoint answer/continue and replay; **never** play spoken positive praise (e.g., `praise_spot_on`) over resuming video narration.
  - Gate spoken retry hints (`try_again_clue`) to `if (!videoEl || videoEl.paused)` so hints never collide with playing video audio.
- **Mandatory visual & cultural QA before embedding:** Extract and visually inspect sample frames from every real-footage clip and every composite scene to confirm (a) live footage plays visibly behind transparent overlays (zero black frames) and (b) 100% compliance with the Islamic Cultural Visual Screening Rule (`.agents/rules/media-generation-workflow.md` §5).

### 4.11c Two-Tier Vocabulary Glosses in `AjyalReader` (v1.5, 2026-12-09)
- **Shared source:** `.agents/skills/lab-module-skill/assets/reading-stage/ajyal-reader.{js,css}` (synced via `scripts/sync_shared.py`).
- **Glossary data schema (`readerConfig.glossary`):**
  - `tier: 'target'` (default when omitted): pre-taught syllabus vocabulary; renders with `.ar-kw` (warm amber background + dotted amber underline) and amber popover border.
  - `tier: 'blocker'`: non-target comprehension support word (never pre-taught, never tested in mastery); renders with `.ar-kw-blocker` (quiet dotted sky-blue underline, transparent background) and sky-blue popover border (`.ar-popover.is-blocker`).
- **Asset & wording rules for every blocker entry:**
  - Generate a dedicated, culturally screened 16:9 educational image per blocker (`res/assets/blocker_<word>.jpg`, resized to `640×360` JPEG, registered in `imsmanifest.xml`) — never reuse the main passage banner photo as a placeholder.
  - Write a crisp, level-appropriate English `gloss` (≤ 8 words, no dictionary jargon), and let `AjyalReader` play isolated Sulafat pronunciation via `AJYAL_WORDBANK` (or explicit `audio`).

### 4.12 Guide Spark — Noro, the guide character (v3.3.0, 2026-12-09)
- **What:** Noro ("The Luminous Sprite") is the `<luminous-sprite>` Web Component from `@bayan-edu/compa` v1.7.0. `guide-spark.js` (`window.GuideSpark`, `VERSION = '3.3.0-noro'`) is the bridge between the lesson player and the sprite. **Shared sources** in `.agents/skills/lab-module-skill/assets/guide-spark/`: `guide-spark.js`, `guide-spark.css`, `vendor/compa.scorm.js` (the Noro engine). Each lesson holds copies at `res/js/guide-spark.js`, `res/css/guide-spark.css` (loaded after `lesson.css`) and `res/js/vendor/compa.scorm.js`, made by `python scripts/sync_shared.py`; `--check` fails on drift. Never draw or substitute another companion. Pedagogy: PEDAGOGY A6–A7.
- **Home:** the screen-header button `#guideReplayBtn` gets `.gs-home.gs-home-noro` from `GuideSpark.attachHome(btn)` (the player calls it after every render): a 74 px sprite plus a small replay pip, label *Hear Noro again*, keyboard focus ring. It replaces the old Guide pill and replays the screen's guide line. Shown only where the screen has a recorded guide line. Screens without a home button fall back to a 76 px perch beside the card (`.gs-perch`).
- **Borderless (decision 2026-12-09):** no medallion, ring or frame. The old medallion rules in `guide-spark.css` are switched off by the "Global v4 Borderless Noro Override" at the end of the file; speech shows only through the sprite's own speaking state.
- **When it speaks:** only lines spoken with `role: 'narrator'` (`speakText` → `playMp3(…, spark)`): not story characters (`kid`, `dad`), not model sentences, not 🔊 replays of target language. No voice (sound off, clip not recorded) → it stays at rest.
- **Forms → sprite states (`GuideSpark.formFor`, `mapFormToNoroState`):** lesson data first — `guideForm` on a screen or `LESSON_DATA.guideForms = { clipId: form }`; then the rules: `mastery` (→ `05_mastery`) on the finale with `mast_pass_praise` (an override of `mastery` anywhere else becomes `praise`) · `encourage` (→ `06_gentle_nudge`, or `18_misconception` for trap clips) for `hint_*` / `formula_arrange_demo` · `praise` for praise clips or lines opening *Great, Well done, Yes, Right, Spot on, Exactly…* · `question` (→ `04_thinking`) for CCQ clips or lines ending in "?" · `insight` (→ `08_insight`) for stage / question-morph clips or lines with *notice, look closely, watch how, watch out* · `directing` → `03_directing` · otherwise `speaking` (→ `11_speaking`); at rest `02_idle`.
- **Praise rotation (PEDAGOGY A6):** `praise` picks one of `14_giving_star`, `13_giving_like`, `12_thumbs_up`, `15_applause`, `16_high_five` at random, never the one used last (`nextPraise()`). Nothing is counted or kept on screen. Check: 2,000 draws gave 0 repeats in a row and used all five.
- **Pointer:** the dual-leaf luminous pointer and dart (turquoise `#40B4B4` + gold `#D4B46C`, navy edge `#184478`). Sizes: `.guide-hand` 44 px · `.inline-hand` 34 px · `.hand-cue` 56 px.
- **Motion:** form change = fold 0.14 s + unfold 0.2 s `back.out(1.7)`; speaking follows the clip's loudness (`AUDIO_ENV`); when the line ends the dart flies 0.62 s on a soft arc and the pointer arrives with a ripple. Idle reminder: no tap or key for 8 s → one pulse + ripple, at most twice per screen. `motion-style="minimal"` under reduced motion: no flight, pulses, ripples or reminders; pointers stay visible.
- **Pointer handover:** `GuideSpark.hold()` hides the screen's pointers in the same frame the line is queued; `done()` delivers them, `cancel()` (navigation, another clip, error) shows them at once; `interrupt()` keeps them held when the next guide line follows straight away.
- **Check:** `python scripts/spark_audit.py subjects/<subject>/lessons/<lesson>/res` → `problems: 0`. It walks every screen (Continue, then the test hook for screens behind a locked Continue) at 1366, 1024 and reduced motion, and reports screens it could not reach.

### 4.13 Instruction system (implements PEDAGOGY A8–A9, 2026-12-02)
- **Data fields per screen:** `title` · `cue` = the task line · `guideIntro` = the guide line, with its clip `guideAudio` (default `guide_<screen id>`) · `prompt` / `question` = the stem · `options[]` with `text`, `isCorrect`, `misconception`, `hint` (wrong options), `feedback` (right option). `noTask: true` on a screen where the learner only watches; `noGuide: "<reason>"` on a screen with no guide line by design; `fixedOrder: true` on an item whose option order carries meaning. `meta.lang` is `en` or `ar`. Objective titles go in `title`, in the lesson language.
- **Rendering:** the task line renders once, as `.task-line` directly under `.screen-title` (or at the top of the card when a screen has no title). Multi-step custom screens (`cue` + `cueStep2`) must re-render `.task-line` for the active step only—never announcing hidden Step 2 actions during Step 1, never repeating mini-instructions in sub-panel titles, and never exposing `P1.1`-style developer shorthand. It is never repeated in a pill, a badge or inside the card. Older players still write `<span class="cue-pill">` in `.screen-head`; `LessonKit.placeTaskLine(body)` after each render plus `LessonKit.watchTaskLines(card)` move that same element (ids kept) under the title. Task lines built by the player (state-dependent ones) follow the same rules.
- **Options:** every place that draws choose options calls `LessonKit.order(key, options, { fixed, isCorrect })`: shuffled once per page load (a re-render never moves an option), the right answer never in the same place three items in a row, and its places balanced per option count. `fixedOrder: true` keeps the data order.
- **Blanks:** written `___` in the data; the player draws the gap.
- **Progress inside a task:** `LessonKit.slotsHtml(done, total, label)` — slots that fill (six on the tunnel screen), never "0 / 6". Stage badges carry no "n of m" either.
- **Test hook:** every lesson sets `window.__T = { STATE, DATA, renderCurrentScreen }` when the URL has `?test=1`, and only then.
- **Lint:** `scripts/instruction_lint.py subjects/<subject>/lessons/<lesson>` checks the rules by id — T1–T6 task line, H1 title, G1–G5 guide line and clip, Q1–Q12 questions and options, L1–L2 language. Errors block delivery; warnings ask a person to look.

### 4.14 LMS report and contact points (SCORM 1.2, bridge v2, 2026-12-02)
- **Four contact points only**, all inside `js/scorm.js`: (1) start — `LMSInitialize`, `lesson_status = incomplete` unless already completed or passed; (2) the mission save point — `suspend_data` + `lesson_location`; (3) the final report, once, at the end; (4) exit — `session_time`, `exit = suspend` if the learner leaves before the end, `LMSFinish`. Each ends with one `LMSCommit`. No timers, no commit per question, no other file calls the LMS. In `review` / `browse` mode nothing is written.
- **Save guard:** `saveProgress` measures the text first. Over 4,096 characters it writes nothing and returns `false` (the player then saves a smaller form); it never cuts the text, because a cut JSON cannot be read back.
- **Final report:** `SCORM.report(SCORM.buildReport(telemetry.getSnapshot()))` on the finale screen. `buildReport` maps the `AjyalTelemetry` snapshot to:
  - `cmi.core.score.raw` (min 0, max 100) = first-try final check: `initial_score / initial_total × 100`, rounded.
  - `cmi.core.lesson_status` = `passed` for `mastered_first_try` / `mastered_after_remedial`, otherwise `completed` (never `failed`).
  - For each objective, in data order: `cmi.objectives.n.id` = its code (`O1`… `A1`); `score.raw` = the objective's lesson-wide `mastery_pct`; `status` from the band: ≥ 85 `passed` (green) · 45–84 `incomplete` (amber) · < 45 `failed` (red) · nothing attempted `not attempted` (grey, no score). An affective objective sends `completed` or `not attempted`, without a score.
  - About 300 characters in all; no free-text comments and no per-question interactions are sent.
- **`res/report-map.json`** (`scripts/report_map.py`) ships in the package: lesson id, title, language, the five bands with their colours and labels in the lesson language, and each objective's code, type and title. The LMS template reads it once to name and colour the report; nothing extra travels while the student works.
- **Package:** `make_scorm.py` keeps the identifier from the lesson's own `imsmanifest.xml` (so a re-upload updates the same course), sets no `masteryscore` (the lesson sets the status), checks the lesson first and re-reads the zip after writing.
- **The LMS side** (custom WordPress template; its SCORM plugin is not yet identified): it must keep `cmi.objectives` and show the bands from `report-map.json`. If the plugin drops objectives, a small companion plugin stores them, one row per student per lesson, updated in place (ROADMAP Phase 4).

### 4.15 Pronunciation matching — Speech Engine Router (shared, v1.1.0, 2026-12-09)
- **Source:** `.agents/skills/lab-module-skill/assets/speech-engine/speech-engine-router.js` (single source). `scripts/sync_shared.py` copies it to `res/js/speech-engine-router.js` in every lesson whose `index.html` loads it. Never edit the lesson copy.
- **Three layers, on-device only** (`privacy: 'on-device'`, PEDAGOGY B5): (1) the browser's built-in recognition **only when it runs locally** (`SpeechRecognition.available({processLocally: true}) === 'available'`, then `rec.processLocally = true`); (2) otherwise the local Whisper model (`Xenova/whisper-tiny.en`, q8, ~40 MB, Transformers.js WASM, one thread, no SharedArrayBuffer) after the learner agrees on an **English** consent card drawn by the lesson (`onConsentRequest`); cached by the browser for every later lesson; `modelBaseUrl` lets the school host the model files itself; (3) otherwise the self-check path (`Did yours sound like the teacher's?` / `I said it aloud`). Cloud recognition (`privacy: 'cloud-ok'`) is never used in Ajyal lessons.
- **One recording:** the lesson records once with `MediaRecorder` (for *Me* playback and the sound shape). Built-in recognition listens at the same time (`listenAndEvaluate`); Whisper transcribes the same recording after it stops (`evaluateAudio(text, pcm, sampleRate)`).
- **Matching:** `evaluatePhrase(target, spoken, 75, keyWords)` — word-by-word Levenshtein similarity (ok ≥ 0.85, near ≥ 0.55), extra-word penalty, contractions expanded. `keyWords` (the target form, e.g. `are` + `designed`) must be `ok`, so *design* never passes for *designed*.
- **On screen:** word chips only (green clear, amber nearly, grey not heard; key words outlined) and one short line (`Clear and correct.` / `Listen to the end of designed, then say it again.`). No percentages (A6). After two tries without a pass the learner may move on: a speaking step never blocks the lesson.
- **Telemetry:** `pronunciation_match` (engine, passed, match_score, key_words_ok, word statuses, try, `stored: false`) and `speech_engine_fallback` (reason). No audio and no transcript leave the device; the LMS report is unchanged (§4.14).
- **Screen data** (`type: 'speak'`): `listenTimes` (listen gate before the mic unlocks, shown as slots), `autoCheck`, `retryAudio`, and per item `keyWords`. Reference: `subjects/english/lessons/ew5-u3-grammar` `scr_say_marker` (Meaning → **Pronunciation** → Form) and `scr_speak`. Since engine v1.5.0 the shared engine renders `speak` for every lesson (§4.21); a lesson that wants the automatic match loads `js/speech-engine-router.js` before `js/lesson-engine.js`.
- **Test note:** headless Chromium crashes on `SpeechRecognition.available()`; browser tests stub it to `'unavailable'` (desktop Chrome answers normally).

### 4.16 Devices, connection and load (decisions 2026-12-09)
- **Devices:** every lesson works on computers (Chrome, Edge), iPad (Safari) and Android tablets (Chrome). Check profiles in `gate_audit.py`: `desktop-1366` (1366×768), `desktop-1024` (1024×768), `ipad` (1180×820, touch, scale 2), `android-tablet` (1280×800, touch, scale 1.5). Chromium runs all four (`--quick`: desktop-1366 + android-tablet); WebKit runs `ipad` and `desktop-1366`.
- **Real-device try** before a lesson is first delivered: one pass on an iPad and one on an Android tablet (sound, recording, drag and tap, full screen), noted in the lesson's delivery notes.
- **Connection:** an internet connection is allowed during lessons (YouTube embeds and the on-device speech model download may stay). The lesson must still open and teach if an outside host fails: no screen may depend on an outside host to show its task or its Continue.
- **Load budget:** start-up download ≤ 8 MB (`STARTUP_BUDGET_MB`, warning); whole package ≤ 60 MB (`PACKAGE_BUDGET_MB`, warning). Heavy modules load on demand, only on the screen that needs them — e.g. the Harper writing checker (≈ 21 MB) loads when the writing workshop opens.
- **Timings:** every clip the lesson plays has an `AUDIO_ENV` entry, and the entry matches the clip length within 0.25 s; rebuild with `python scripts/audio_timings.py subjects/<subject>/lessons/<lesson>/res` after adding or replacing a clip (§4.6).

### 4.17 Implementation details for PEDAGOGY rules (moved 2026-12-09, meaning unchanged)
- **Noro on vocabulary and visual-pointing screens (PEDAGOGY B2):** always mount the official shared `<luminous-sprite>` Web Component (`vendor/compa.scorm.js` / `guide-spark.js`); never draw a custom companion SVG. Single-Noro continuity: empty the header home dock (`.is-noro-out`) while the one Noro flies out to point at visual anchors (`state="speaking"`), then return it to the dock (`state="idle"`); tapping the dock always replays the active step. Borderless: no circular box, medallion border or extra wave badges — the sprite's own `state="speaking"` visor shows speech.
- **Recording bar (PEDAGOGY B2):** when recording starts (first try or re-record via `↻`), swap the voice container (`#mpfVoiceZone`) in place with a full-width 5-second countdown bar (`⏹ Recording… 5s`, tap early to finish) — never re-render the screen mid-recording and never put status text into compact icon buttons. When it stops, show **`🔊 Teacher`** vs **`🎙️ You`** plus `↻`.
- **Short-clip loudness (PEDAGOGY B2):** never apply single-pass `ffmpeg loudnorm` to isolated word clips under 1.5 s (it lowers short words by 15–34 dB). Normalise them by measured peak gain to exactly `-1.5 dBFS`, so every word matches the prompts.
- **Tap-any-word word bank (PEDAGOGY B3, `AjyalReader` v1.5):** for every reading text, one lesson word-bank sprite — `res/audio/read_ar_wordbank.mp3` + `res/js/wordbank.js` exposing `window.AJYAL_WORDBANK = { src, words }` — holding every unique passage word in isolated Sulafat citation form, peak-normalised to `-1.5 dBFS`, separated by 250 ms of digital silence; never browser `speechSynthesis`. Full-passage `🔊 Listen` plays the natural Sulafat section recordings synced with Parakeet `AUDIO_WORDS` (`scripts/audio_timings.py`). AjyalReader is a shared source (`assets/reading-stage/`, synced by `sync_shared.py`).
- **Writing Workshop (PEDAGOGY global guardrails, `WritingWorkshop` v1.3, `subjects/english/components/writing-workshop/`):** pure-browser Harper WASM (`en-GB`, no Node `fs`/`path` imports), loaded on demand, with the offline `nspell` fallback; feedback badges `P`, `SP`, `G`; the Nonsense / Real-English Gate blocks a draft under 60 % real English or with 2 or more gibberish words; smart highlight gating; the five-measure student-vs-model dashboard (word count, sentence count and P1/P2 balance, sentence complexity and target grammar, topic coverage %, English validity %). Shared source, synced by `sync_shared.py`; Draft opens only after the Plan facts are sorted.

### 4.18 Arabic writing checker (Arabic subject component, v1.0.0, 2026-12-10)
- **Source:** `subjects/arabic/components/arabic-writing/` (README there is the full spec). `sync_shared.py` copies `arabic-writing-rules.js`, `arabic-writing-ladder.js`, `arabic-spell.js` to `res/js/` and `arabic-writing-ladder.css` to `res/css/`; when a lesson loads `js/arabic-spell.js` it also copies the two bundles to `res/js/vendor/arabic-writing/`.
- **Offline, three parts:** (1) spelling — Hunspell 1.7 in WebAssembly with the Ayaspell dictionary (`vendor/hunspell-wasm.js` 0.65 MB + `vendor/ayaspell-ar.js` 2.05 MB, MPL-1.1, `vendor/LICENSES.md`); classic scripts loaded on demand, unpacked with `DecompressionStream`, ready in ~0.5 s, so the same files work on `file://` and http; (2) the Ajyal rule pack (`ArabicWritingRules.check`) — text rules plus dictionary-confirmed variants (a rule names an error only when the dictionary rejects the child's word and accepts the variant); (3) an online layer for deeper grammar, **interface only** (`registerOnlineLayer`, `checkAll`, `normalizeExternal`).
- **Why not nspell** (the English fallback): it expands every word at load time and does not follow Ayaspell's alias flags and two-level prefixes (`المدرسة`, `الطلاب` came out misspelled).
- **Codes:** `إملاء` · `همزة` · `ترقيم` · `نحو`. Issue shape `{ start, end, word, code, rule, title, clue, explain, answer, suggestions, allowKeep, source }`; the clue never contains the answer (`clueLeaks`).
- **Ladder (`subjects/arabic/PEDAGOGY.md`, Writing):** `ArabicWritingLadder.mount(el, cfg, { onSupport })` — code only → clue on tap → «أرني الإجابة» after two tries on the same highlight → rule + answer; `onSupport` levels `hint_opened`, `answer_revealed`, `answer_applied`, `word_kept`; `getSupport()` for the save point. Without the dictionary (old browser, load error) the text rules still run and the legend says so.
- **Checks:** `node subjects/arabic/components/arabic-writing/tests/run-tests.mjs` (child errors that must be flagged; correct school writing that must not be; clue leaks) and `tests/run-ladder-test.mjs` (ladder end to end at 1366×768 and 1024×768 from `file://`).

### 4.19 Lesson Frame — one visual identity for every screen (shared, v1.0.0, 2026-12-10)
- **Source:** `.agents/skills/lab-module-skill/assets/lesson-frame/` (`README.md` there is the full spec, with the template table and *Adding a template*). `sync_shared.py` copies `lesson-frame.css` → `res/css/`, `lesson-frame.js` → `res/js/`, and the subject's `subjects/<subject>/theme/lesson-theme.css` → `res/css/lesson-theme.css` (each subject's file only into its own lessons).
- **Canvas:** every lesson is drawn on a fixed 1366 × 768 (16:9) canvas, `.lf-viewport > .lf-stage`. `LessonFrame.mount()` scales it as a whole to the window (CSS `zoom`, so pointer coordinates and `getBoundingClientRect()` stay true; `transform` fallback). Layout never reflows with the window: window-width media queries are not used inside the canvas, and old `vw`/`vh` lengths read `var(--lf-vw)` / `var(--lf-vh)` (1 % of the canvas).
- **Tokens:** neutrals for the page; one subject colour (`--lf-primary`, `-ink`, `-soft`, `-tint`, `--lf-on-primary`); one feedback pair (`--lf-ok`, `--lf-retry`); school navy for Continue and the four-colour ribbon on cover/summary only. Type scale 44 / 36 / 30 / 24 (Arabic 26, line height 1.7) / 18 / 14; spacing on 8 px; three radii; two shadows; one entrance (260 ms) and a stagger, none under reduced motion.
- **Templates (registry in `lesson-frame.js`):** `cover`, `scene`, `concept`, `focus`, `choice`, `build`, `reflect`, `check`, `summary`. `LessonFrame.templateFor(type, own)` maps a screen type to its template (a screen's `template:` field wins; unmapped types use `concept`); `LessonFrame.apply(card, name)` sets `data-lf-template`; `LessonFrame.autoFit(body)` shrinks content that grows past the slide (to 88 % at most) instead of scrolling. `gate_audit.py` now also reports content that scrolls inside the card (`card content scrolls N px`), since the canvas itself never scrolls. Each template only arranges `.lf-head` / `.lf-main` / `.lf-aside` and adds one quiet motif. New templates: README *Adding a template* (register → CSS with tokens and logical properties → English and Arabic sample in `showcase/samples.js` → version, docs, log).
- **A lesson's own CSS uses the tokens (2026-12-21):** `lesson.css` and any other stylesheet the lesson owns write no colour, font size or font face of their own: `var(--lf-…)` for each, a size in `em` or `%` of a token, and a colour the frame lacks (a sentence-role colour) named once as the lesson's own custom property and used through `var()`. A lesson never redefines a `--lf-` token; the subject colour lives in its theme. `scripts/token_check.py` holds this (K1 colour, K2 font size, K3 font face, K4 a redefined token) and runs in `lesson_check.py`; lessons built before it defer `K` and see one warning with the count.
- **RTL:** logical properties and grid throughout; `dir="rtl"` mirrors every template and switches to the Arabic type stack. No Arabic web font is bundled yet (device face).
- **Lessons built before the frame** keep their inner screen layouts and add a lesson-owned `css/frame-bridge.css` (loaded last) that maps their colour names to the tokens and places their title, tag, footer and buttons on the frame. The grammar reference lesson is the first (pilot, 2026-12-10).

### 4.20 Lesson data contract (v1.1.0, 2026-12-18)
- **Source:** `.agents/skills/lab-module-skill/contract/` — `lesson.schema.json` (JSON Schema 2020-12: what `LESSON_DATA` may contain), `exceptions.json` (approved screen types outside the core list, each naming its lessons and reason; per-lesson rule waivers with a reason), `README.md`.
- **Split of duties:** the contract checks **shape** (types, required fields, ids, references); `instruction_lint.py` checks **words** (PEDAGOGY A8–A9). Neither repeats the other.
- **Core screen types (12):** `mcq`, `concept`, `check`, `speak`, `value`, `ajyal_reader`, `interactive_video`, `game_embed`, `mastery_gate`, `mastery_recheck`, `mastery_remedial`, `finale` (list and one-line meaning in the schema's `x-core-types`). Every screen carries the envelope `id`, `type`, `stage_id`, `pathType` (core · mastery · remedial · challenge), `badge`; per type, the fields its screen needs (e.g. `mcq` → `cue`, `prompt`, `options[]` with `text` + `isCorrect`; a `misconception` is `ERR_…`).
- **Any other type** is the lesson's own: since contract 1.3 (2026-12-20) the lesson declares it in `ownTypes` with a reason and the date the supervisor approved the plan that proposed it, and its `lesson-player.js` registers it (`contract_check` C14–C16). The 45 bespoke types of the lessons built before the contract stay listed in `exceptions.json` as they are. The shared engine (§4.21) renders all twelve core types (since v1.6.0); a lesson may still register its own renderer for one, and its own wins. Exceptions keep their own code in the lesson's `lesson-player.js`.
- **Check:** `python scripts/contract_check.py <lesson>` (or `--all`); rules C1 unknown type · C2 exception outside its lessons · C3 field missing or malformed · C4 duplicate id · C5 objective reference · C6 recheckBank key · C7 screenOrder · C8 no finale or no mastery screen · C9 id without `scr_`. It runs as the first layer of `lesson_check.py`. `python scripts/contract_check_test.py` breaks a real lesson in 17 ways and proves each is rejected.
- **`meta.status`** (`draft` | `ready`, default `ready`) — see Stage E: a draft may merge with its voice clips still to record; nothing else is relaxed.
- **Changing the contract:** edit the schema or exceptions in the skill folder, run `contract_check.py --all` and `contract_check_test.py`, bump the schema `version`, log it in `CHANGELOG.md`.

### 4.21 LessonEngine — one shared player (v1.8.0, 2026-12-22)
- **Source:** `.agents/skills/lab-module-skill/assets/lesson-engine/lesson-engine.js`; `sync_shared.py` copies it to `res/js/lesson-engine.js` in each lesson whose `index.html` loads it. Load it after `lesson-data.js` and before the lesson's own `js/lesson-player.js`.
- **The engine owns** what every lesson repeated: the screen queue and navigation, the card, badge and guide button, the footer and its next cue, studio audio and word lighting, the guide line on entry, the core screen types (`mcq`, `value`, `ajyal_reader`, `mastery_gate`, `mastery_remedial`, `mastery_recheck`, `finale`), the mastery path, the SCORM final report, the teacher drawer, reset, and the `?test=1` hook (`window.__T`) the browser audits use.
- **`interactive_video` (v1.6.0):** a film in `scenes`, each a picture (`image`, `alt`; a slow zoom unless motion is reduced) or a short clip (`videoSrc`, muted under the narration), with a `caption` and its narration clip (`audio`, whose words light up). A scene lasts as long as its narration; without the clip, `durationSec` (default 5). At a scene with a `checkpoint` (`id`, `question`, `options`, optional `maxAttempts`, default 2) the film stops and the question sits beside the picture: a hint on a wrong answer, the right answer shown after the last try, *Watch this part again* at any time, then *Keep watching*. Checkpoint dots on the progress line; no numbers or scores (A6). The screen is ready when the film has ended. Telemetry: `attempt_submitted` (with the checkpoint's misconception), `video_part_replayed`, `video_completed`. Leaving the screen stops the film. **A film with its own sound (v1.7.0):** a scene with `videoSrc`, `start` and `end` (seconds) and no `audio` plays that stretch of the clip with its own sound (muted when the learner turns sound off); scenes cut one film into parts, and `captions` (a `.vtt` file) adds subtitles. The writing lesson's Channel Tunnel film uses it. Outside players (YouTube) are not in the engine: a lesson that needs one registers its own `interactive_video` (the grammar lesson does, until stage 5).
- **A pass for every objective (v1.8.0):** `mastery_gate` takes `objectiveMin` (0–1, optional): besides `passThreshold`, each objective must reach that share of its own final-check items, so 8 of 9 cannot pass when the one missed item is an objective's only item. Without it the gate counts the total only, as before.
- **The text beside a question (v1.8.0):** an `mcq` screen may carry `passage: { heading, sentences: [string] }`. The engine draws it as a scrolling, focusable panel (`.mcq-passage`, `role="region"`) in place of the picture, so a final-check item that asks about a part of the text shows that part beside the question, and the learner reads rather than remembers.
- **Plain learner words (v1.7.1):** *Tap*, not *Click*; the finale's button reads *Teacher report* (no *SCORM*). Option buttons have line height 1.4. `mastery_remedial` shows `videoSrc` or `image` only when the screen has one; without either, the keys take the width.
- **The mastery path holds (v1.7.1):** Continue is disabled on `mastery_gate` and `mastery_recheck` until the learner has made the check, so the gate cannot be skipped to the finale. The finale shows the stars, the trophy, the celebration and the can-do ticks only for `mastered_first_try` or `mastered_after_remedial`; `not_mastered` gets a warm line (`keepGoingTitle`, `keepGoing`) and the Workbook invitation (§ mastery, A6.3).
- **Found by review round 2 (v1.7.2):** a `check` item shows `item.prompt`, else the screen's `prompt` (a stem on the screen was dropped). The not-mastered path never plays the celebration: the second check plays the screen's `passAudio` (default `recheck_pass`) or `notYetAudio` (default `recheck_not_yet`), and the finale's guide plays its `notYetAudio` (default `finale_keep_going`) instead of `guideAudio` when the learner has not mastered. *Tap Continue* in the gate's pass line. The film checkpoint fits with its feedback and both buttons after two misses. On the Lesson Frame the reader's picture (200 × 132 px) floats beside the passage, so a six-sentence passage fits without scrolling. The film shows its whole 16:9 frame (a video is never cropped). **Model sentences (A7.3):** an `mcq` screen's `modelAudio`, or a `check` item's, plays once when the item is answered, with *Hear the sentence* to replay it; nothing shows until the clip is recorded. A lesson's own types call `E.addModelAudio(host, clip, key)`.
- **`value` (v1.7.0):** the picture is optional; without `image` the screen shows the words alone.
- **`game_embed` (v1.6.0):** the lesson's game page (`gameSrc`, e.g. `games/<gameId>.html`) in a frame with a full-screen button. The game reports its end with `window.parent.postMessage({ bayanGame: 'complete', gameId }, '*')`; the engine counts only a message from that frame with that `gameId`, logs `game_completed` and shows *Game finished*. Continue is never locked, so a game that fails to load never stops the lesson; the screen is ready when the game ends.
- **`speak` (v1.5.0):** listen, record, compare (PEDAGOGY B1.3, B5). Per item: `text` (or role `parts`), `audio` (the teacher's clip), optional `image`, `stressWords` with `stressTip`, `keyWords`. The record button waits until the teacher was heard `listenTimes` times (slots); the recording plays back beside the teacher's sound shape. **Self-check** (every lesson): *Did yours sound like the teacher's?* → try again or go on; no microphone or a refused one → *I said it aloud*. **Automatic match** (English lessons only, and only when the lesson's `index.html` loads `js/speech-engine-router.js` before the engine; `autoCheck: false` turns it off): the router of §4.15, on-device only; the engine draws the one-time download card in the lesson's words; word chips (clear, nearly, not heard; key words underlined), no numbers; after two tries without a pass the learner may move on. The screen is ready when every sentence is done. Telemetry: `listen_gate_open`, `speaking_attempt`, `pronunciation_match`, `speaking_self_check`, `speaking_mic_blocked`, `speech_engine_fallback`; nothing is stored or sent. The router matches English only, so an Arabic `speak` screen always uses the self-check. The grammar lesson registers its own `speak` until stage 5.
- **`concept` (v1.4.0):** a model sentence in its parts, each coloured by its `role` (`subject`, `verb`, `object`, `rest`, and the grammar lesson's `obj`, `be`, `v3`, `agent`; a lesson may colour others with `.le-role-<role>` in its `lesson.css`), an optional `sentenceAudio`, and one concept-check question on cards. A part with role `blank` is a gap the right card fills (`blankText`, else its text). Practice: a hint under the wrong card, the right card glows after the second miss and shows with its `feedback` after the last try; in the final check one silent try. The grammar lesson registers its own `concept` until stage 5.
- **`check` (v1.3.0):** the production item, *build* (tap tiles in order, with trap tiles) or *type* (the missing word in the sentence), from the data alone: hints per misconception, a scaffold after the second miss, the model sentence after the last practice try, one silent try in the final check. Its state sits in `STATE.mcq`, so the mastery gate counts it like an `mcq`. Data shape and rules: contract README, *The production item*. The grammar lesson registers its own `check` and keeps it until stage 5.
- **Its words (v1.2.0):** every word the engine itself shows (Continue, Back, the mastery gate, the reteach, the second check, the finale, the teacher drawer, the save-point banner, full screen) comes from `WORDS` in `lesson-engine.js`, in the lesson's language (`meta.lang`: `en`, `ar`). The Arabic set addresses the learner as the starter does (اضغط، اختر، أحسنت) and points its arrows the Arabic way (التالي ←، → السابق). A screen's own text (`scr.text`, `opt.hint`, …) wins; a lesson changes any engine word with `E.configure({ words: { key: '…' } })`. A cue that names an engine button uses the button's words (the starter's cues do).
- **Its sizes (v1.2.0):** the engine draws no inline sizes or spacing; its markup carries `le-*` classes that `lesson-engine.css` sizes from the type tokens (`--fs-label`, `--fs-meta`), with inline-start / inline-end sides so one rule serves both directions. The old `!important` type-floor block is gone. An option shows an icon only when it names one (`icon`, or `iconKey` in the older lessons); an unknown name still shows the gear, so it is seen and fixed. The two lessons on the engine that keep their own `lesson.css` (grammar, reading) carry the old inline values under the same classes at the end of it, until stage 5 moves them onto the engine's stylesheet.
- **Its look:** `lesson-engine.css` (the shell and the core screens, with their type floor) and `lesson-engine-frame.css` (the same screens on the Lesson Frame, loaded last), both beside the engine and copied by `sync_shared.py` when `index.html` loads them. New lessons load both (`scripts/new_lesson.py` writes the `index.html`); lessons built earlier keep their own `lesson.css` and `frame-bridge.css` until they move (system plan stage 5).
- **The lesson owns** its data and its exception screens only. `js/lesson-player.js` calls `LessonEngine.extend(fn(E))` and inside it: `E.registerScreen(type, { render(body, scr), isReady(scr), selfGuided })`, `E.addState(() => ({…}))` (fresh on start and reset), `E.addIcons({…})` (option icons), `E.on('stopAudio' | 'clearVisuals' | 'navigate', fn)` (clean up what it started), `E.configure({ guideVoice, progressLabel, audioIds, words })`, `E.setIntroDone(fn)`. `E` also hands over the shared helpers (`STATE`, `telemetry`, `esc`, `playStudioAudio`, `showPraise`, `refreshFooterNextCue`, `renderCurrentScreen`, …). The engine starts itself after all scripts have run.
- **Read from the data, not written in code:** the mastery checks are the `mcq` screens with `isMastery: true` (their count replaces every fixed "3"); the remedial and recheck screens are found by type; a clip plays only if `js/audio-timings.js` has timings for it (no list of clip names); every screen's `guideAudio` wakes Noro. Lesson words that the old players wrote in code now sit on the screen: `value.imageAlt`, `value.praise`; `mastery_gate.text` (`intro`, `checkLabel`, `passTitle`, `passBody`, `almostTitle`, `almostBody`); `mastery_remedial.text` (`videoTag`, `hearLabel`, `ready`, `readyDone`); `mastery_recheck.text` (`pass`, `notYet`); `finale.sourceNote`, `finale.workbook` (`label`, `book`, `task`). Each has a plain default.
- **Frame and Noro:** when the lesson loads the Lesson Frame (§4.19) the engine applies its template to every screen, fits the content (`autoFit`) and mounts the canvas; the guide button is Noro's home button (`GuideSpark.attachHome`), quiet with the label *Noro lesson companion* on a screen without a guide line.
- **Moving a lesson onto the engine:** capture every screen before (`python scripts/engine_parity.py capture <lesson> before.json`; screenshots too when the layout may move), move the exception screens into `lesson-player.js` unchanged, move lesson words into the data, then capture again and `engine_parity.py compare before.json after.json`. The HTML must match screen for screen (white space aside), and the mastered and remedial paths must send the same SCORM report. `ew5-u3-reading` moved first (25 of 25 screens matched; only video frames and the 3D board differ between runs), then went onto the Lesson Frame with a type floor in its `frame-bridge.css` so it passes the browser checks. `ew5-u3-grammar` moved second (2026-12-19, engine v1.1.0): 44 of 44 screens matched before and after an answer, the mission map matched on every screen, and the mastered and remedial paths sent the same SCORM report; the save point, resume, reset, portal hand-over and full screen behave as before. Writing and EG10 follow, one pull request each.
- **v1.1.0 — what the grammar lesson needed from the shell, now available to every lesson (all opt-in; a lesson that sets none of it behaves exactly as on v1.0.0):**
  - *Data:* `screenOrder` (the engine sorts the screens before anything reads them); `mission2Start` (a lesson in two missions: `E.saveProgress` keeps the save point in SCORM `suspend_data` with a `localStorage` fallback, and after the portal the engine offers *Continue Mission 2*); `progressMap: { stops: [{ label, start }], missionBreak, missions }` (named stops instead of *Step x / N*, PEDAGOGY A6). The mastery checks are every screen with `isMastery: true`, not only `mcq` ones.
  - *`E.configure`:* `againLabel`, `slideNumbers` (a fixed slide number in the footer for teachers), `headGap`, `titleEntrance`, `buildReport(snapshot)` (e.g. the bridge's `SCORM.buildReport`), `hasGuideLine(scr)` and `triggerGuide(scr, force)` (a lesson with its own guide-line rules), `cardClass(scr)`, `introMode: 'hold'` with `introHandoffMs` (the portal reveals the first picture `[data-intro-target]` in place while the rest of the screen waits), `fullscreen: 'toggle'` (full screen after Start, with an enter / exit button moved into the HUD; `window.__ajyalEnterFullscreen` for the portal).
  - *`E.registerScreen(type, def)`:* `def.noFooter` (a screen without Back / Continue), `def.onContinue(scr)` (a screen may take the first Continue for itself and return `true`). A lesson may register its own renderer for a core type; it wins over the engine's.
  - *`E.on`:* `rendered(scr, body)` after each render, `introDone` after the portal, `reset` after *Reset Session*. `E` also hands over `renderTelemetryDrawer`, `clearAsyncVisuals`, `saveProgress`, `loadProgress`, `jumpToScreen`.
  - *For every lesson:* the portal's hand-over is logged as `intro_completed`; the teacher drawer is the engine's, in the lesson's language (English for English lessons, PEDAGOGY A7; the grammar drawer's Arabic labels went with this move).

### 4.8 Pre-delivery verification
Ambient canvas scenes run at ≤30 fps and freeze under reduced motion (`sceneFrameDue`). Short landscape screens (`max-height: 820px`) use tighter card padding so no screen scrolls.

Automated Playwright runs must confirm: full audio-clip coverage; zero broken assets and zero console/HTTP errors; SCORM `incomplete → passed / completed` lifecycle with the final report (`window.API` mock, §4.14); reduced-motion parity; zero overflow; and both the **mastered** path and the **remedial → recheck → report** path. Then `scripts/lesson_check.py --browser` must report 0 errors (Stage E).
