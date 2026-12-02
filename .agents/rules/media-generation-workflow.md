---
trigger: always_on
description: "Preferred options for image generation, animation, and video generation (Canva connector, Google AI Studio, Gemini AI, and Google Flow via custom-browser), plus code-rendered explainer clips with the video-explainer skill."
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
- **Style:** `Style: ../../../../.agents/presets/video-explainer/ajyal-lesson.json` from `lessons/<lesson>/video-src/<slug>/`.
- **Mode:** `motion` only. `illustrated` and `3d` cost 6–7× the tokens and need the user's approval.
- **Setup (once per machine):** the scripts are bash. On Windows run them in WSL (Ubuntu) with Node 22+, ffmpeg and Python 3.10+: `bash .agents/skills/video-explainer/scripts/setup.sh --voice` (`--voice` prepares Parakeet, needed to align our narration file; ~1.4 GB). No API keys are needed; never put keys in chat or in the repo.
- **Web media:** prefer the lesson's own pictures; `media.py image wikimedia:<query>` keeps the artist and licence credit. No clips without a clear licence.

## Browser Access Rule
- Always use the **`custom-browser`** MCP server (your active Chrome session) rather than the built-in `browser` subagent for Google AI Studio, Gemini AI, and Google Flow.
- If `custom-browser` is disconnected or unavailable, stop and ask the user to verify Chrome remote debugging (`chrome://inspect/#remote-debugging`) and `custom-browser` in `~/.gemini/config/mcp_config.json` rather than falling back silently.
