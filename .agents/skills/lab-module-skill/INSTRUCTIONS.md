# Interactive Lesson Technical Pipeline (`lab-module-skill`)

> **Pedagogy & Learning Flow:** Defined exclusively in **[PEDAGOGY.md](../../../PEDAGOGY.md)**.  
> **Audio & Media Generation Tools:** Defined in `.agents/rules/audio-tts-workflow.md` and `.agents/rules/media-generation-workflow.md`.  
> **UI/Motion & 3D Technical Libraries:** Defined in `ARCHITECTURE.md`.  
> This document covers **technical runtime contracts, scripts, packaging, and verification checks only**.

---

## 1. Viewport, Embedding & Intro Bridge

1. **Responsive Stage Container:** Ensure desktop (`1366x768`) and tablet (`1024x768`) landscape viewports render cleanly with zero horizontal overflow (`scrollWidth <= innerWidth`), zero clipped interactive targets, and responsive stacking on narrower widths (`<= 920px`). Show a landscape prompt only for narrow portrait phones when appropriate.
2. **Three.js Scene Docking (when 3D scenes are used):** Use `three.js` local vendor bundles (never external CDNs). Dock asymmetric 3D canvases with `camera.setViewOffset` so UI panels do not cover focal objects, and re-dock on resize / `MutationObserver`.
3. **Intro Iframe (`assets/intro/intro.html`):**
   - Load via fullscreen `<iframe id="introF" allow="autoplay">`. The page is shared (copied by `scripts/sync_shared.py`); the lesson configures it only in `res/intro/intro-config.js` (`window.INTRO`: `lang`, `subject`, `unit`, `kind`, `title`, `videoSrc`, `worldImage`, `emergeStart`, `emergeFull`, `finishAt`, `tunnelEnd`, `autoEnterAfterVideo`).
   - Window message protocol:
     - Child sends `parent.postMessage({ ajyalIntro: 'ready' }, '*')` on load.
     - Child calls `parent.__ajyalUnlockAudio()` (if defined) and sends `parent.postMessage({ ajyalIntro: 'start' }, '*')` when finished or skipped.
     - Parent can replay anytime via `introF.contentWindow.postMessage({ ajyalIntroCmd: 'replay' }, '*')`.

---

## 2. Audio Runtime & Helper Scripts

1. **Playback Hygiene:**
   - Pre-generated MP3 clips live under `res/audio/*.mp3` (`24 kHz`, mono, `48 kbps`, `-16 LUFS`).
   - Unlock Web Audio / media playback on the first user gesture (intro tap / `pointerdown`) for iOS & Safari compatibility.
   - Cancel queued timers, animations, and prior `<audio>` immediately on learner action (`stopAllAudio()` / `clearAsyncVisuals()`).
2. **Helper Utilities (`scripts/`):**
   - **`scripts/process_voice.py <wav_dir> <lines.json> <out_vo_dir>`**: Trims silence, runs `ffmpeg` `loudnorm` (`I=-16:TP=-1.5:LRA=11`), exports mono 24 kHz 48 kbps MP3s, and prints words-per-second outliers.
   - **`scripts/voice_review_template.html`**: Replace `__ROWS__` with `<tr id="rN"><td class="n">N</td><td>text</td><td><audio controls src="audio/..."></audio></td></tr>` for teacher QA review.
   - **`scripts/openrouter_tts_runner.js`**: Chrome Console batch helper (`keyBox()`, `window.__STY`, `window.__VL`, `start()`, `zipAll()`). Never share or store API keys in chat or Git.

3. **Guide Spark (guide character):** wire `assets/guide-spark/` as its `README.md` describes — the home button (`GuideSpark.attachHome`), pointers via `GuideSpark.pointerSvg()`, and `hold()` / `say()` / `done()` / `cancel()` around every guide (narrator) clip. The lesson's copies come from `python scripts/sync_shared.py` — never edit them in the lesson. Forms and rules: `ARCHITECTURE.md` §4.12, `PEDAGOGY.md` A7.
4. **Lesson Frame (look of every screen):** link `css/lesson-frame.css` then `css/lesson-theme.css` before the lesson CSS, load `js/lesson-frame.js` before the player, wrap the lesson in `.lf-viewport > .lf-stage#lfStage`, call `LessonFrame.mount({ stage: '#lfStage' })` once and `LessonFrame.apply(card, LessonFrame.templateFor(scr.type, scr.template))` on every render. Templates, tokens and *Adding a template*: `assets/lesson-frame/README.md`.
5. **Lesson Kit:** load `css/lesson-kit.css` after the lesson CSS and `js/lesson-kit.js` after `guide-spark.js`. Draw every choose item's options through `LessonKit.order()`, call `LessonKit.placeTaskLine(body)` after each render (and `watchTaskLines(card)` once), and show task progress with `LessonKit.slotsHtml()`. Expose `window.__T = { STATE, DATA, renderCurrentScreen }` only behind `?test=1`.

---

## 3. SCORM 1.2 & Standalone Packaging

1. **Ajyal LMS SCORM 1.2 Contract:**
   - The LMS loads **`res/index.html`** inside an iframe. Place all module HTML/CSS/JS/media assets inside `res/` and keep `imsmanifest.xml` at the zip root with `<resource ... href="res/index.html">`. Putting `index.html` at the zip root breaks platform loading.
   - Every referenced asset, audio file, image, video, font, and vendor library inside `res/` must have a matching `<file href="res/..."/>` entry in `imsmanifest.xml`.
   - Load `res/js/scorm.js` (bridge v2, a shared file: edit `scripts/scorm.js` here, then run `python scripts/sync_shared.py`) first in `<head>`. It talks to the LMS at four points only — start, save point, final report, exit — and degrades silently without an LMS. On the finale screen call `SCORM.report(SCORM.buildReport(telemetry.getSnapshot()))` once; `SCORM.saveProgress(obj, screenId)` returns `false` instead of cutting text over 4,096 characters. Full contract: `ARCHITECTURE.md` §4.14.
   - Run `python scripts/report_map.py subjects/<subject>/lessons/<lesson>` so `res/report-map.json` (objective titles and colour bands for the LMS template) ships in the package.
   - Packaging command: `python .agents/skills/lab-module-skill/scripts/make_scorm.py subjects/<subject>/lessons/<lesson> <out.zip>`. It checks the lesson first, keeps the identifier from the lesson's own `imsmanifest.xml`, and re-reads the zip after writing.
   - If LMS asset extraction misbehaves, upload a small probe zip containing nested HTML/JS/CSS/image/audio/video files and inspect live resolved paths.
2. **Offline Single-HTML Bundle (`scripts/bundle_single_html.py`):**
   - `python scripts/bundle_single_html.py <site_dir> <out.html>` base64-encodes assets, intro iframe, and audio into blob URLs; verify the resulting single `.html` cleanly from an isolated directory.
3. **Preview & Deployment Safety:** Never overwrite an active live class link or file while students are using it—deliver preview copies cleanly.

---

## 4. Technical Verification Before Delivery

Run automated headless Playwright checks against the served module (using HTTP/1.1 local static serving + WebGL/Reduced-Motion contexts + `window.API` SCORM mock):
- Zero `console.error`, `pageerror`, broken images (`naturalWidth === 0`), or HTTP >= 400 requests (excluding sandboxed third-party embeds like YouTube).
- Zero horizontal overflow at `1366x768` and `1024x768`.
- Interruptibility verification on timeline/GSAP animations (no orphan DOM elements after mid-flight navigation or slow-mo jumps).
- Full mock SCORM playthrough logging `LMSInitialize` → `incomplete` → `completed`, reflecting `cmi.core.student_name` and verifying all adaptive branches cleanly before delivery.
- `python scripts/sync_shared.py --check` → no drift; `python scripts/spark_audit.py subjects/<subject>/lessons/<lesson>/res` → `problems: 0` (Guide Spark perch never covers text or controls; pointers delivered; nothing left behind mid-line; reduced motion).
- Last: `python scripts/lesson_check.py subjects/<subject>/lessons/<lesson> --browser --out report.md` → 0 errors in all four layers (functional, instructional, editorial, accessibility). It runs the checks above plus the instruction lint, the SCORM bridge test and the package check.
