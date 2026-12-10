---
trigger: always_on
description: "Preferred options for image generation, animation, and video generation (Canva connector, Google AI Studio, Gemini AI, Google Flow), code-rendered explainer clips (video-explainer), hybrid real-footage + 2.5D programmatic lesson videos, and mandatory Islamic cultural visual screening."
---

# Image, Animation & Video Generation Workflow Preferences

When generating or animating visual media (illustrations, scene assets, animations, or videos), choose from the following approved options as needed instead of unrequested fallbacks:

## 1. Image Generation & Animation
Choose from these options based on the task requirements:
- **Canva via MCP Connector** (`canva` / `canva_canva` MCP tools such as `generate-image`, `create-design`, `edit-design`, `remove-background`, `separate-image-layers`, and `export-design`).
- **Google AI Studio via `custom-browser`** (`https://aistudio.google.com/` via `call_mcp_tool` with `ServerName: "custom-browser"`).
- **Gemini AI via `custom-browser`** (`https://gemini.google.com/` via `call_mcp_tool` with `ServerName: "custom-browser"`).

## 2. Video Generation
Choose from these options based on the task requirements:
- **Gemini AI via `custom-browser`** (`https://gemini.google.com/` via `call_mcp_tool` with `ServerName: "custom-browser"`).
- **Google Flow via `custom-browser`** (`https://flow.google.com/` via `call_mcp_tool` with `ServerName: "custom-browser"`).

## 3. Explainer Clips Rendered in Code (`video-explainer` skill)
Use `.agents/skills/video-explainer/` to render a short animated clip for one of the video screens in `PEDAGOGY.md` A4 (hook, in-context input with checkpoints, mission review, remedial replay). Settings, look, delivery and checks are in `ARCHITECTURE.md` §4.11.
- **A clip, never a lesson:** the skill makes an MP4. Screens, questions, branching and the lesson flow are built with the lesson skills (`lab-module-skill`, GSAP, Three.js, games). Do not load the skill's `stage.js` / `studio3d.js` into lesson pages.
- **Do not edit the skill's files.** It is kept as upstream (`petergyang/video-explainer`, MIT) so it can be updated; lesson limits live in `ARCHITECTURE.md` §4.11 and here.
- **Voice:** bring the narration as an audio file generated per `audio-tts-workflow.md` (`Voice: narration.wav`). Never the skill's `kokoro:` or `gemini:` voices.
- **Style:** `Style: ../../../../../../.agents/presets/video-explainer/ajyal-lesson.json` from `subjects/<subject>/lessons/<lesson>/video-src/<slug>/`.
- **Mode:** `motion` only. `illustrated` and `3d` cost 6–7× the tokens and need the user's approval.
- **Setup (once per machine):** the scripts are bash. On Windows run them in WSL (Ubuntu) with Node 22+, ffmpeg and Python 3.10+: `bash .agents/skills/video-explainer/scripts/setup.sh --voice` (`--voice` prepares Parakeet, needed to align our narration file; ~1.4 GB). No API keys are needed; never put keys in chat or in the repo.
- **Web media:** prefer the lesson's own pictures; `media.py image wikimedia:<query>` keeps the artist and licence credit. No clips without a clear licence.

## 4. Hybrid Real-Footage + 2.5D Programmatic Lesson Videos (Preferred Default for Factual, Documentary & Conceptual Videos)
When producing a factual, documentary, or accuracy-critical conceptual video for any lesson screen allowed in `PEDAGOGY.md` A4, use the flexible hybrid pipeline (`ARCHITECTURE.md` §4.11b):
- **Real Open-License Video Clips (Flexible Duration):** Source clearly licensed real footage (e.g., Wikimedia Commons CC/GFDL/PD) and trim each clip to **whatever duration serves the educational beat** — there is **no rigid 3–6 s cap** (use short establishing shots or longer 15–30+ s documentary sequences whenever the concept benefits).
- **2.5D Programmatic Animations (Any Subject or Concept):** Build deterministic 2.5D scenes (layered depth, extruded cutaways, dioramas, maps, timelines, storyboards, conceptual diagrams, and crisp animated callouts) in HTML5 Canvas / SVG via headless Chrome CDP + FFmpeg. Use 2.5D across **any** subject or concept (science, geography, history, language, storytelling, engineering, etc.) — never restrict it to technical topics only. Avoid generative AI video for factual diagrams where exact proportions or readable labels matter.
- **Audio-First Lockstep & Silent Checkpoint Holds:** Generate per-scene narration WAVs in the locked teacher voice (`Sulafat` `en-GB` for English, `-16 LUFS`), append a `1.5–1.6 s` silent visual hold at every interactive checkpoint scene end (`pauseAt = sceneEnd - 0.80 s`), generate exact synced `.vtt` captions, and never overlap spoken praise with resuming video audio.
- **Transparent Overlay Verification:** Capture overlay PNGs directly from transparent canvases (`canvas.toDataURL('image/png')`) and verify `center_alpha == 0` before FFmpeg compositing so live video is never obscured by an opaque page background.
- **Choosing Between Video Routes:**
  - *Hybrid Real Footage + 2.5D Programmatic (§4):* Default for factual, documentary, and conceptual accuracy.
  - *`video-explainer` (§3):* Short, pure motion-graphics clips where `Mode: motion` fits cleanly.
  - *Generative AI Video (§2):* Stylized or imaginative narrative hooks where strict diagrammatic accuracy is not required (still narrated in the locked teacher voice and subject to §5 cultural screening).

## 5. Mandatory Islamic Cultural Visual Screening (Applies to ALL Media)
Before embedding **any** real video clip, photograph, cutaway, illustration, or AI-generated visual into a lesson or video:
1. **Strict Exclusions:** NEVER show immodestly or improperly dressed women, pigs, or any other people, animals, symbols, or items that do not fit Islamic culture and Ajyal Al-Mawaheb school values.
   - **Women (decision 2026-12-09):** women appear only in hijab and modest, loose dress. If a picture or clip cannot meet this, use a scene without women. Apply this to AI image prompts too (state hijab and modest dress in the prompt, then check the result).
2. **Frame-by-Frame Inspection:** For every trimmed real-world video clip, extract and visually inspect frames across the **entire** trimmed segment (start, middle, end, and scene cuts) — not just the thumbnail — to ensure no background pedestrians or fleeting frames violate cultural standards.
3. **Clean Sourcing Preference:** When sourcing open-license real footage (transport, cities, landmarks, nature), prefer person-free architectural, landscape, or vehicle shots (or properly vetted footage), and immediately reject and replace any non-compliant clip.

## Browser Access Rule
- Always use the **`custom-browser`** MCP server (your active Chrome session) rather than the built-in `browser` subagent for Google AI Studio, Gemini AI, and Google Flow.
- If `custom-browser` is disconnected or unavailable, stop and ask the user to verify Chrome remote debugging (`chrome://inspect/#remote-debugging`) and `custom-browser` in `~/.gemini/config/mcp_config.json` rather than falling back silently.
