
# مختبر علوم تفاعلي — موديول جاهز للمنصة

> Instructions for ANY AI coding assistant (ChatGPT, Gemini / Antigravity, Cursor, Claude, …). Read this whole file before starting. Where a step needs something your tool cannot do (open a browser, show a preview), tell the teacher exactly what to do by hand.

This skill is distilled from the grade-3 lab «تغيّرات الأرض الفجائية», which the school approved. It is meant for any science teacher. Follow the order of work at the end.

## 0. Before anything: know the teacher

Ask once, at the start, and keep the answers for the whole lab:

- **Name** as it should appear on the certificate (or none).
- **Gender**, so you address them correctly.
- **Preferred dialect.** Reply in their dialect; the lab itself is in Fusha.
- **School name, logo file, and school colors.**
- **Grade and lesson.** Get the student book pages, the teacher guide, the worksheet, and the skills/objectives plan for the lesson.
- **Where it will run:**
  - the school platform as SCORM;
  - a shared link;
  - or a single offline HTML file.

Don't put another teacher's name anywhere.

## 1. Working rules (non-negotiable)

- **Discuss before executing.**
  - Propose changes as a numbered list.
  - Touch files only after the teacher says «نفّذ».
  - When the teacher asks for a sample first, show a screenshot or mock-up before building.
- **Never publish or replace anything students use during class time or homework time.**
  - Make a separate preview link or file for the teacher's review.
- **Be honest about verification.**
  - Every report says what was tested and what was not.
  - Never say «it works on the platform» unless you checked it there.
- **Mistakes are not acceptable.**
  - Re-check every question, term, and screen as a science supervisor would before delivering.

## 2. Pedagogy

1. **Constructivist flow:** wonder → predict → try (simulation or real video) → explain → apply → self-assess.
   - Never show an answer before its question.
   - **No scores or counters on screen.** The child only sees encouragement.
2. **Follow the book strictly.**
   - Use its terms, examples, and named places (e.g. «جبل القِدر»).
   - No content beyond the book's level.
3. **Supervisor rule:**
   - No question may appear verbatim in the worksheet.
   - Nothing may pre-teach worksheet answers.
   - End with an invitation to the worksheet.
4. **Grade level:**
   - one idea per screen, short sentences, pictures before text;
   - big tap targets.
5. **Wrong answers:**
   - A wrong answer gets a guiding hint, never the answer.
   - After 2 misses the correct option glows.
6. **Skills:**
   - Map every assessment question to a skill from the official lesson plan.
   - Check which skills the lab actually teaches. Tell the teacher about any skill with no content (e.g. safety procedures) instead of testing it anyway.

## 3. Screen and layout

- **Fixed 16:9 slide**, design size 1280×720, scaled to the viewport with a `fit()` (CSS zoom). It never scrolls. Test that nothing overflows at 1366×768 and on iPad.
- **Phones in portrait** get only a «لف الجهاز بالعرض» message.
- **No name-entry screen** when the student is already logged in to the platform.
  - The certificate takes the name from SCORM `cmi.core.student_name` (reorder «Last, First»).
  - Fall back to «عالِم المستقبل».
- **Question widgets:** `mcq`, `predict(pictures)`, `orderQ`, `sortQ`.
  - Every question has a 🔊 replay button.
  - Numbering أ/ب/ج goes inside the question text.
- **Answer options:**
  - Options use drawn SVG icons that match their meaning, not random emoji.
  - Center them with `safe center` and `nowrap` so they never overlap or hide.
- **«كيف تستخدم المحاكاة» cards** (`howTo`): short numbered steps beside each simulation.
  - Hide them when the next question appears, so they never cover the work area.
- **The pointing hand** sits to the right of the Next button, not under it.

## 3b. The intro (`assets/intro/`)

- **Ready template:** `intro.html`, paired with the school's animated 3D portal logo video (`ajyal_portal.mp4`, no external fonts or heavy `three.min.js` dependency).
- **Edit only the `window.INTRO` block** at the top: `lang` (`"ar"` or `"en"`), `school`, `subject`, `title`, `cta`, and `autoEnterAfterVideo` (`false` to stop on the world reveal card with a Start button; `true` or `?mode=auto` to dissolve from the golden warp burst directly into the first lesson slide).
- **Media & Images:**
  - `ajyal_portal.mp4` = Ajyal Al-Mawaheb Schools 3D triangle portal reveal video (with built-in audio);
  - `img/tri.webp` = crisp school logo emblem for the initial gate;
  - `img/world.jpg` = the lesson background revealed after the portal burst (change per lesson, e.g. a volcano, plant, or stone bridge).
- **Sequence:**
  1. Initial audio-unlock screen («شغّل الصوت 🔊 ثم اضغط للبدء» / "Enable sound & tap to start"), plus a `Skip Intro` button.
  2. Fullscreen `ajyal_portal.mp4` plays with stereo chime; at the golden warp burst (~9.3s) it dissolves into `world.jpg` + subject + lesson title + «🚀 ابدأ رحلتي» (or auto-enters when `autoEnterAfterVideo: true`).
- **Embedding in the lab:** load it in an iframe with `id="introF"` covering the viewport (`allow="autoplay"`).
  - It sends `parent.postMessage({ajyalIntro:'ready'})` when loaded and `{ajyalIntro:'start'}` when started/skipped. The lesson then fades/hides `#introF` and supports `introF.contentWindow.postMessage({ajyalIntroCmd:'replay'}, '*')` for Replay.
- **Logo rights:** use the teacher's own school logo. Never reuse another school's logo.

## 4. Simulations and media

- **3D:** three.js r128 plus cannon-es, local files.
  - Dock the scene with `camera.setViewOffset` so overlay panels don't cover it.
  - Re-dock on resize and with a MutationObserver.
- **Instructions must be literal for an 8-year-old**, e.g. «اضغط ولا ترفع إصبعك حتى يمتلئ المؤشّر».
  - Give tap targets generous tolerance.
- **Real video clips** have «لاحظ» prompts at set seconds.
  - **Rights:** clips from TV channels or publishers are acceptable only for school use. Never ship them in a commercial or personal product.

## 5. Mascot voice (Gemini TTS — tested pipeline)

- **Line inventory:** `lines.json` with entries `{n, key, show, say}`.
  - `key` = Arabic letters only of the displayed text.
  - `say` = the spoken text:
    - emoji become punctuation;
    - arrows and equations are rewritten as words;
    - **selective tashkeel only on words that are easy to misread.** Full tashkeel sounds robotic.
- **Model and voice:** Gemini 3.8 Flash TTS, prebuilt voice **Achird** (warm male).
  - **Write the style instructions into a file in the project before generating.** If the browser page reloads they are lost, and later lines won't match.
- **Fastest route: an OpenRouter API key** (`google/gemini-3.8-flash-tts`, `POST /api/v1/audio/speech`).
  - Parameters: `voice: Achird`, `response_format: wav`, `instructions` = the style text.
  - **Saudi billing addresses cannot pay Google directly** (it routes to CNTXT). OpenRouter takes a normal card.
  - **The key never goes into the chat.** The teacher opens https://openrouter.ai in Chrome, presses F12 to open the Console, and pastes `scripts/openrouter_tts_runner.js`. `keyBox()` then shows a box where the teacher pastes the key.
  - Give the teacher `__STY` and `__VL` (the lines to speak) as one snippet to paste. Then run `start()`, and `zipAll()` at the end, which downloads **one ZIP**.
  - **Cost measured:** about **$0.0011 per line**. A full lab of about 160 lines ≈ **$0.18 (≈0.66 SAR)**, in about 5 minutes.
- **Free fallback: AI Studio's generate-speech page.**
  - Each account stops after roughly 25–45 requests a day.
  - A Gemini Pro subscription does **not** raise this limit.
- **Processing:** ffmpeg trims silence, then `loudnorm`, then mono 24 kHz at 48 kbps mp3.
  - Check each clip's words-per-second rate and flag outliers.
- **Review page:** every line has its own player and a «play all» button. The teacher taps a line number to mark a bad line. Regenerate only the marked lines.
- **Playback engine:**
  - `vplay(html, 'user')` interrupts now (the child just acted).
  - `vplay(html, 'auto')` waits in a queue with a 350 ms gap.
  - `say()` shows the bubble when its clip starts.
  - Unlock audio on the first `pointerdown` (iOS).
  - **Never speak the student's name.**

## 6. Delivery

1. **Preview for the teacher:** write the lab to a new folder or file name, never over the copy students use. Serve it locally (`python -m http.server`) or open the single HTML file in Chrome or Edge.
2. **Single offline HTML:**
   - Embed every asset as base64 and serve it through blob URLs (`__U(path)`).
   - Embed the intro iframe as a blob too.
   - Re-run the full playthrough on the bundled file from an empty folder.
3. **SCORM 1.2 for the أجيال المواهب platform:**
   - Upload it from the lesson page: «رفع موديول» → «الدرس التفاعلي».
   - **The platform always loads `res/index.html` in a 4:3 iframe.** Put every file under `res/` and keep `imsmanifest.xml` at the zip root with `href="res/index.html"`.
   - A zip with `index.html` at its root gives «لا يبدو أن هذه الصفحة موجودة».
   - The teacher's lesson page exposes **no SCORM API**, so tracking and the student name may not work there. Include the bridge anyway (`js/scorm.js`):
     - `LMSInitialize`;
     - `incomplete` → `completed` on the certificate;
     - `session_time`;
     - every call degrades silently when there is no API.
   - **When an upload misbehaves:** build a tiny probe zip containing HTML, js, css, jpg, webp, mp3, mp4 and a nested folder. After upload, fetch every file path from the platform page to see what was extracted.
4. **Results and skill-mastery reports:** confirm first whether the platform can receive them.
   - Use SCORM objectives if the student page has an API.
   - Otherwise use the platform's own «التدريب الذاتي» question bank with a skill on each question.
   - Or use an external sheet, only with school approval.

## 7. Testing before every delivery

- **Full automated playthrough** from intro to certificate (Playwright with swiftshader WebGL):
  - zero page errors;
  - no overflow, clipping, or overlap on any screen;
  - screenshots of every step.
- **Voice coverage:** every runtime line has a clip, with no duplicates.
- **SCORM:** run the playthrough with a mock `window.API`. It must log `init → incomplete → completed`, and the certificate must show the mocked name.
- **On the real platform:** check that the files exist and the intro starts inside the iframe. Then ask the teacher to walk one full run to the certificate.

## Order of work

1. Read the teacher's files.
   - Summarize the lesson as taught.
   - List the skills and which ones the lab will cover.
   - Propose the stations and questions.
   - Wait for approval.
2. Build. Show samples. Iterate on the teacher's numbered notes. Act only on «نفّذ».
3. Freeze the text, then make the line inventory. Agree on tashkeel for risky words only. Save the style instructions. Generate, process, review, and fix.
4. Run the full test, then deliver in the requested form (preview link, offline HTML, or SCORM `res/`), outside class time.
5. Report what was verified and what still needs a human check.
## Bundled files

- `assets/intro/`: the intro template (section 3b).

### Scripts (`scripts/`)

- **`scorm.js`**: the SCORM 1.2 bridge.
  - Put it at `res/js/scorm.js` and load it first in `<head>`.
  - From `track(ev)`, call `SCORM.ev(ev)`.
  - On the certificate, use `SCORM.name()`.
- **`make_scorm.py <site_dir> <out.zip> "<title>"`**: builds the Ajyal-platform package, with every file under `res/` and the manifest at the root.
- **`openrouter_tts_runner.js`**: runs in the browser on openrouter.ai.
  - `keyBox()` opens the box where the teacher pastes the key.
  - `start()` begins generation.
  - `zipAll()` downloads all clips as one ZIP.
- **`process_voice.py <wav_dir> <lines.json> <out_vo_dir>`**: converts wav to normalized mp3 and prints a rate report.
- **`voice_review_template.html`**: the review page.
  - Replace `__ROWS__` with one row per line: `<tr id="rN"><td class="n">N</td><td>text</td><td><audio controls src="vo/NNN.mp3"></audio></td></tr>`.
- **`bundle_single_html.py <site_dir> <out.html>`**: builds the single offline HTML file.
  - It was written for this lab's structure (`IMG`/`VID` constants, the `introF` iframe, the `VO` map). Adapt it if the structure changes.
