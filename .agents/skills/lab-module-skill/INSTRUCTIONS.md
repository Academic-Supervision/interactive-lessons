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
   - Load via fullscreen `<iframe id="introF" allow="autoplay">` and configure `window.INTRO` (`lang`, `school`, `subject`, `title`, `videoSrc`, `worldImage`, `logoSrc`, `autoEnterAfterVideo`).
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

---

## 3. SCORM 1.2 & Standalone Packaging

1. **Ajyal LMS SCORM 1.2 Contract:**
   - The LMS loads **`res/index.html`** inside an iframe. Place all module HTML/CSS/JS/media assets inside `res/` and keep `imsmanifest.xml` at the zip root with `<resource ... href="res/index.html">`. Putting `index.html` at the zip root breaks platform loading.
   - Every referenced asset, audio file, image, video, font, and vendor library inside `res/` must have a matching `<file href="res/..."/>` entry in `imsmanifest.xml`.
   - Load `res/js/scorm.js` first in `<head>`: initialize `LMSInitialize()`, track `cmi.core.lesson_status` (`incomplete` → `completed` upon reaching finale/report), set `cmi.core.session_time`, and read `SCORM.name()`. Every SCORM call must degrade silently when `window.API` is absent.
   - Packaging command: `python scripts/make_scorm.py <site_dir> <out.zip> "<title>"`.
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
