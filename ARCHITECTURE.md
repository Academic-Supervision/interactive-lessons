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
│       ├── lab-module-skill/ # Technical SCORM 1.2, single-HTML, intro iframe & voice scripts
│       ├── video-explainer/  # Code-rendered explainer clips for video screens (upstream, unmodified)
│       ├── ui-ux-pro-max/    # Design intelligence + Python BM25 search
│       ├── emil-design-eng/  # UI polish & micro-interaction craft
│       ├── choreograph/      # Multi-element animation sequencing
│       ├── gsap-*/ (8)       # GreenSock animation suite
│       ├── threejs-*/ (13)   # Three.js WebGL/WebGPU suite
│       ├── game-development/ # Game orchestrator (web-games & 2d-games)
│       ├── web-games/        # Browser 2D/3D/hybrid DOM+canvas game patterns
│       ├── 2d-games/         # Sprites, tilemaps, 2D physics, cameras, genres
│       └── animate/ … design-motion-principles/ (7) # Motion craft & review (emilkowalski, kylezantos)
├── .claude/skills/           # Local NTFS Junction -> ../.agents/skills (gitignored)
├── .cursor/skills/           # Local NTFS Junction -> ../.agents/skills (gitignored)
├── lessons/                  # Interactive lesson source & build workspaces
└── scripts/
    ├── setup-links.ps1             # Recreates project & optional global NTFS junctions
    ├── setup-video-explainer.ps1   # Installs/verifies HyperFrames 0.9.79, Chrome & Parakeet on Windows
    ├── run_video_explainer.py      # Windows runner (UTF-8, --use-system-ca, cached CLI) for video-explainer
    ├── export-web-bundle.ps1       # Generates dist/INTERACTIVE_LESSONS_BUNDLE.md for web chats
    ├── type_audit.py               # Type floor + no-scroll check (Playwright)
    └── audio_timings.py            # Builds res/js/audio-timings.js (loudness envelope + Parakeet word times)
```

> **Isolation Rule:** School exam and academic report skills (`academic-report-designer`, `ajyal-exams`, `exam-paper`) are strictly **excluded** from this repository and remain isolated in global user configuration.

---

## 2. Technical Pipeline & Tool Routing

> All **teaching rules** (stage order, strand rules, feedback, adaptation, motivation, teacher voice) live solely in **[PEDAGOGY.md](./PEDAGOGY.md)**. This file holds only the technical way to implement them (§4).

### Stage A: Technical Packaging, Intro Bridge & Voice Utilities (`lab-module-skill`)
- Follow [INSTRUCTIONS.md](./.agents/skills/lab-module-skill/INSTRUCTIONS.md) for viewport contracts, Three.js camera docking, `window.INTRO` / `postMessage` bridge (`assets/intro/`), SCORM 1.2 (`make_scorm.py`, `scorm.js`), offline single HTML (`bundle_single_html.py`), and batch audio scripts (`process_voice.py`, `openrouter_tts_runner.js`, `voice_review_template.html`).

### Stage B: UI Design, RTL & Motion Libraries
- **Design System & Palettes:** Use `ui-ux-pro-max` (`python .agents/skills/ui-ux-pro-max/scripts/search.py ... --rtl` for Arabic lessons) alongside `.agents/rules/school-identity.md` and `.agents/rules/arabic-rtl-direction.md`.
- **Micro-Interactions & Motion Choreography:** Apply `emil-design-eng`, `choreograph`, and the 8 `gsap-*` skills (using local `vendor/gsap.min.js` offline bundles).

### Stage C: 3D Scenes & Games
- **3D WebGL / WebGPU:** Use the 13 `threejs-*` skills.
- **2D & Browser Games:** Use `game-development`, `web-games`, and `2d-games`.

### Stage D: Media & Voice Tool Workflows
- **Audio Generation Tools:** Follow `.agents/rules/audio-tts-workflow.md` (`generate-speech` + `ffmpeg` `-16 LUFS`, or `elevenlabs` MCP).
- **Image & Video Tools:** Follow `.agents/rules/media-generation-workflow.md` (`canva` MCP or Gemini / AI Studio / Google Flow via `custom-browser` MCP).
- **Code-rendered explainer clips:** `video-explainer` skill (invoke on Windows via `python scripts/run_video_explainer.py <narrate|build|render|qa|review|media> ...`; set up once via `scripts/setup-video-explainer.ps1`), only for the video screens allowed in PEDAGOGY A4 — never to build a lesson. Settings and limits in §4.11 and `media-generation-workflow.md` §3.
- **Word timings:** `python scripts/audio_timings.py lessons/<lesson>/res` after any clip is added or replaced (§4.6).

### Stage E: Automated Verification Stack
- Headless Playwright suite using HTTP/1.1 local static serving + `window.API` SCORM mock + reduced-motion parity checks across `1366x768` and `1024x768`.
- Contact sheet + fresh eyes (borrowed from `video-explainer`): tile one screenshot per screen into a single image and give it, with only the lesson title, to a reviewer that did not build the lesson (a fresh subagent, or the author if none). Ask: does any screen read as a static slide where the learner only presses *Next*? Does any motion or picture decorate rather than carry meaning? Fix every yes.

---

## 3. Connected Tools & Runtime Dependencies
- **MCP Servers:** `custom-browser` (active Chrome profile), `canva`, `elevenlabs`
- **Antigravity Plugins:** `canva`, `figma`, `gsheets`
- **Local CLI Runtimes:** `python` (3.13+, `numpy`), `git`, `node` (v22+) / `npx`, `ffmpeg` (with `ffprobe`), `hyperframes@0.9.79` (`chrome-headless-shell` + `parakeet-tdt-0.6b-v3-int8` + `sherpa-onnx-node` via `scripts/setup-video-explainer.ps1`)

---

## 4. Lesson Build Conventions (implements PEDAGOGY.md)

> Moved from `PEDAGOGY.md` on 2026-12-01. When a convention here conflicts with `PEDAGOGY.md`, the pedagogy wins.

### 4.1 Portal intro (`assets/intro/intro.html`)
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
- **Pointer & Guide Companion:** Master transparent PNGs live in `assets/guide_character.png` and `assets/pointing_hand.png` (copied into each lesson's `res/assets/` and `imsmanifest.xml`). Replace static `"Guide"` buttons with the animated `#guideReplayBtn` character badge (`assets/guide_character.png`) and orient `assets/pointing_hand.png` (`right` / `down` / `left` mirrored / `up`) beside triggers or Next buttons, never covering a click target.
- Answer options use meaning-matched inline SVG icons, not emoji.
- Every question has a 🔊 replay button.
- Item widget `mountItem()` kinds: `choose`, `type` (typed V3 with misconception codes V1 / V2 / -ed / -ing / spelling), `build` (tiles with trap tiles). Used by practice, final check and second check.
- Screen types added in v1.5: `check`, `quick_round` (`retrieval` / `fluency`, no score), `question_morph`, `factory`, `mission_break`. Lesson order comes from `screenOrder` in `lesson-data.js`.

### 4.6 Audio implementation
- Clips at `audio/<clip>.mp3`, produced per `.agents/rules/audio-tts-workflow.md`.
- Unlock audio on first gesture (`pointerdown` / intro gate); cancel playing audio cleanly on navigation.
- Never bake the student's LMS name into a recorded clip.
- Word timings: `python scripts/audio_timings.py lessons/<lesson>/res` writes `res/js/audio-timings.js` with `AUDIO_ENV` (20 ms loudness envelope, always) and `AUDIO_WORDS` (spoken word start/end from Parakeet, when installed; see `audio-tts-workflow.md` §3). `wordStartTimes` uses `AUDIO_WORDS` when its word count matches the words on screen, otherwise it snaps to quiet gaps in `AUDIO_ENV`. Use `--clips <id> …` to redo only changed clips.

### 4.7 Mastery, telemetry and SCORM
- Mastery items: `maxAttempts: 1`, no hints; result evaluated after the learner action gate (`scr_mastery_gate`).
- During the lesson the UI shows **no** stars, likes, streaks, scores or counters. `scr_finale` shows celebration stars only for `mastered_first_try` / `mastered_after_remedial`; `not_mastered` gets encouragement only.
- `AjyalTelemetry` records per-objective mastery %, misconception codes, and the final status (`mastered_first_try`, `mastered_after_remedial`, `not_mastered`), persisted to SCORM state for the teacher.
- Final check = every `isMastery` screen (`MASTERY_IDS`); mastered only if all are correct. Missed objectives go to `final_mastery_report.missed_objectives`; the second check draws one item per missed objective from `recheckBank`.
- Mission save point: `SCORM.saveProgress()` writes `cmi.suspend_data` + `cmi.core.lesson_location` (localStorage fallback) and sets `cmi.core.exit = suspend` on early exit; a returning learner sees **▶ Continue Mission 2**.
- Clips not yet recorded stay in `PENDING_STUDIO_AUDIO`; those screens are silent (text only) until the clip is added to `STUDIO_AUDIO_IDS` and `imsmanifest.xml`.
- Learner name: read `cmi.core.student_name`, reorder `"Last, First"`; fallback `Junior Engineer` / `عالِم المستقبل`. No name-entry screen when SCORM is active.

### 4.9 v2 interface system (EW5 U3 reference lesson, 2026-12-01)
- **Start:** a title card (subject · unit · lesson · Start; no logo, no school name). Start fades the card, then requests full screen on the parent page (`__ajyalEnterFullscreen`) and plays the portal. A top-right control switches *Exit full screen / Full screen*; if full screen is blocked (LMS frame without `allow="fullscreen"`, iPhone) the lesson simply stays in the window.
- **Portal emerge:** the story scene grows from the tunnel centre, driven every frame by `video.currentTime` (`emergeStart` 5.6 s → `emergeFull` 8.6 s, `finishAt` 9.0 s in `intro.html` → `window.INTRO`), with a strong ease-in growth curve (an opening getting closer).
- **Type:** Lexend (OFL), bundled at `res/fonts/`. Target sentences 32–42 px, fitted in JS so they stay on one line.
- **Sentence roles (fixed colours everywhere):** `.rp-obj` blue · `.rp-be` amber · `.rp-v3` bronze · `.rp-agent/.rp-rest` slate. Build sentences with `roleSentenceHtml(parts)`.
- **Words light up as spoken:** `speakWithWords(text, clipId, wordEls, btn)`. Timings come from `res/js/audio-timings.js` (§4.6: Parakeet word times when they match, else the 20 ms loudness envelope snapped to quiet gaps). Regenerate it with `scripts/audio_timings.py` whenever clips change.
- **Sign close-up:** one camera move (`power3.inOut`, 1.5 s). The photo and a crisp CSS board share the same affine path (board laid out at the final rect, animated from `scale(1/Z)`), so text is sharp at the end.
- **Concept card (`type: 'concept'`):** sentence strip → ≤8-word question → 2–3 picture cards; feedback appears on the chosen card. Blank-gap MCQs show the pick inside the sentence with a short misconception tag.
- **Sentence Stage (`type: 'machine'`):** two lines (active/passive), one grammar move per tap (*Next step*), spotlight dimming, words travel on an arc (x `power2.inOut`, y `power3.inOut`), letter swaps after landing. Replaces the old conveyor/gear machine.
- **Interaction extras:** drag-to-build tiles with tap fallback (`enableTileDrag`); one-time "watch me" demos that show *how*, never the answer (`playDemoOnce`, remembered in localStorage); mission map with four stops (Discover · Practise · Use · Check) instead of "Step x / N"; synthesized soft UI sounds (`sfx`, no files, no buzzers, follows the Sound toggle).
- **Speaking (`type: 'speak'`):** MediaRecorder → in-memory blob → side-by-side sound shapes → self-check. Nothing is stored or sent; the blob is released on leaving the screen. Optional "I heard…" check runs only with on-device recognition (`SpeechRecognition.available({ processLocally: true })`); otherwise hidden. LMS frames may need `allow="microphone"`.
- **ui-ux-pro-max:** use its targeted `--domain` searches and checklists only; never adopt its generated design system (it proposes website patterns, non-school colours and CDN fonts). School identity and `PEDAGOGY.md` always win.

### 4.10 v2.1 refinements (EW5 U3 reference lesson, 2026-12-02)
- **Intro handoff:** the first screen's picture carries `data-intro-target`. While the portal plays, the lesson page hides everything around that picture (`holdForIntro`). The portal reveals the picture **in its own place and size** through a widening soft round opening that starts at the tunnel end (`INTRO.tunnelEnd`, 0–1 of the video frame) — nothing scales. Then the portal fades and the rest of the screen settles in (`releaseIntroHold`). Without a target (standalone, resumed lesson) the picture fills the screen through the same opening.
- **One-tap sign move:** tapping the sign lifts the car photo into a fixed layer (`STATE.signFly`); the sign screen (`signFlyIn`) runs one 2.1 s `power2.inOut` camera path for the sign's centre and width. The car photo, the close photo and the crisp board all ride that path; the photos cross-fade mid-move and the frame grows from the car picture to the sign stage.
- **Type floor:** the last block of `lesson.css` sets the sizes in PEDAGOGY A4 (`--fs-en`, `--fs-en-lg`, `--fs-label`, `--fs-meta`). `scripts/type_audit.py <lesson>/res` opens every screen (boosters and remedial included) at 1366 and 1024 and lists any text under the floor and any page that scrolls; run it before delivery and keep it at "problems: 0". New classes must be added to its META/LABEL lists only if they really are meta or labels.
- **Layouts that keep large type:** concept cards with a photo use a two-column card (photo · sentence/question/answers) and `fitOneLine(el, box, max, min, wrapSize)`; tunnel matching runs in parts of three pairs; the Writer's Studio shows one step at a time; the factory puts the four word columns on top and the build line beside the notice board.
- **Slide numbers:** each footer shows the screen's fixed place in `DATA.screens` (boosters continue after them), so a number never changes with the learner's path.

### 4.11 Video screens made with `video-explainer` (2026-12-02)
- **Where:** only the four video places in PEDAGOGY A4 (hook, in-context input with checkpoints, mission review, remedial replay). The skill renders one clip; the lesson player shows it (`interactive_video` scene with `mode: 'video'` and a checkpoint, or the hook / review / remedial video). It never makes screens, questions or the lesson flow. Keep the skill's own files unmodified; lesson limits live here and in `media-generation-workflow.md` §3.
- **Source folder:** `lessons/<lesson>/video-src/<slug>/` (`script.md`, `graphics/`, `media/`, `captures/`, narration audio). `work/`, `hf/` and `renders/` are build output and are git-ignored; only the final clip is copied to `res/assets/video/<slug>.mp4`.
- **`script.md` header:** `Mode: motion` · `Aspect: 16:9` · `Audience: eli5` · `Style: ../../../../.agents/presets/video-explainer/ajyal-lesson.json` · `Voice: narration.wav` · `Captions: on` · `Music: none` · `Sound effects: subtle` · `Max duration: 60`.
- **Voice:** the narration is the lesson's teacher voice (PEDAGOGY A7), generated with the approved tools in `audio-tts-workflow.md` and saved as `narration.wav` in the source folder; the skill only aligns it. Never `kokoro:` or `gemini:` voices from the skill.
- **Words:** the book's language and level; about 2 spoken words per second (not the skill's 2.5), so a 60 s clip carries ≤ 120 words.
- **Look:** the preset sets Lexend, Ajyal navy and caption size. Sentence parts in graphics use the dark-board role colours from `lesson.css` (`.sz-board`): object `#a9c7ff` · be `#ffd27a` · V3 `#ffb48a` · rest `#e9e2c8`, so a sentence looks the same in the video and on the lesson screens.
- **Pace:** the skill's "visible change every 2–3 s" gives way to PEDAGOGY A4: motion only when it carries meaning, one idea per beat, no clip art. A clip that would teach a rule step by step belongs on a learner-paced screen (§4.3), not in a video.
- **Captions:** 64 px in the 1920-wide render; show the clip at least 720 px wide on a 1366 screen so captions stay ≥ 24 px (PEDAGOGY A4 type floor).
- **Delivery:** `render.py --share` and use the 720p copy, ≤ 3 MB per clip (re-encode with `-crf 28` if larger). The skill's `qa.py` aims at −14 LUFS for standalone videos; re-normalise the clip to the lesson's −16 LUFS before copying it in: `ffmpeg -i clip.mp4 -c:v copy -af loudnorm=I=-16:TP=-1.5:LRA=11 -c:a aac -b:a 96k out.mp4`. Add the file to `imsmanifest.xml`.
- **Checks & Windows runner:** `qa.py` 10/10 on the render (before re-normalising), the skill's fresh-eyes slide check, then the lesson's Playwright suite and `type_audit.py`. On Windows (where bare `npx` fails `CreateProcess` and TLS trusts the Windows cert store), run all skill commands through `python scripts/run_video_explainer.py` (sets UTF-8, `NODE_OPTIONS=--use-system-ca`, resolves cached `hyperframes.mjs` / `npx.cmd`, and adds `--timeout=90000` to `snapshot`) after running `scripts/setup-video-explainer.ps1`, keeping `.agents/skills/video-explainer/` unmodified. Note: per-project `style.json` may override `caption.emphasis` to crimson `#9f1239` (`8.02:1` contrast with white caption text) when combining with `ajyal-lesson.json`.
- **Not used without approval:** `Mode: illustrated` / `3d` (6–7× the tokens), Gemini API voices or Lyria music, web clips without a clear licence.

### 4.8 Pre-delivery verification
Ambient canvas scenes run at ≤30 fps and freeze under reduced motion (`sceneFrameDue`). Short landscape screens (`max-height: 820px`) use tighter card padding so no screen scrolls.

Automated Playwright runs must confirm: full audio-clip coverage; zero broken assets and zero console/HTTP errors; SCORM `incomplete → completed` lifecycle (`window.API` mock); reduced-motion parity; zero overflow; and both the **mastered** path and the **remedial → recheck → report** path.
