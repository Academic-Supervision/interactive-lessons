# Audio & TTS Generation Workflow Preference

When generating narration, dialogue, or vocabulary voice-overs for interactive lessons and multimedia modules, follow this two-tier workflow:

1. **Primary Option — Google AI Studio in the Browser (`aistudio.google.com/generate-speech`)**:

   * Open `https://aistudio.google.com/generate-speech?model=gemini-3.8-flash-tts` in the built-in browser Composer tab.
   * `gemini-2.5-flash-preview-tts` was shut down in the Gemini API on 17 November 2026 (Google's deprecations page); use `gemini-3.8-flash-tts`, the model `video-explainer/scripts/narrate.py` and `lab-module-skill/scripts/openrouter_tts_runner.js` already call. Re-check by ear that `Sulafat` (British RP) still sounds as expected on 3.8 before a full batch.

   * Use role-cast Gemini voices (`Sulafat` with `British (RP)` accent for warm British teacher/narrator lines; `Puck` / `Orus` in Multi-speaker mode for boy/dad dialogues).

   * Batch 8–12 lines cleanly into separate speech blocks with clear `~1.5s` scene pauses so each **Run** generates one coherent audio take cleanly.

   * Remember: automated Playwright clicks on AI Studio's Download icon do not commit the `blob:` WAV onto Windows `Downloads`, whereas the user's single click on `⬇` inside the visible browser tab saves it directly to `C:\Users\admin\Downloads\Generated Audio *.wav` for `ffmpeg silencedetect` slicing & `-16 LUFS` normalization.

   * **Short-clip normalization guardrail (`< 1.5 s`):** Never run single-pass `ffmpeg loudnorm` on isolated single-word or `< 1.5 s` clips, as EBU R128 momentary gating can over-attenuate them by `-16` to `-34 dB`. Normalize sentences and passages to `-16 LUFS`, and normalize isolated short clips (`< 1.5 s`) using measured peak gain to `-1.5 dBFS` (24 kHz mono, 48 kbps MP3).

2. **Secondary Option — Embedded ElevenLabs MCP (`elevenlabs`)**:

   * Use the connected `elevenlabs` MCP server (`creative_generate_speech`, `creative_list_voices`, `creative_design_voice`) whenever browser AI Studio generation hits its daily limit or direct programmatic audio output without manual download clicks is needed.

3. **One voice, generated — including videos:**

   * All lesson audio is generated with option 1 or 2 at studio quality; staff do not record lesson clips themselves (PEDAGOGY A7).

   * Narration for a `video-explainer` clip is generated the same way, with the same voice as the lesson's teacher lines, normalised to `-16 LUFS`, and saved as `narration.wav` in the clip's source folder (`ARCHITECTURE.md` §4.11). The skill only aligns it; never use its `kokoro:` or `gemini:` voices.

4. **Word timings after every audio change:**

   * Run `python scripts/audio_timings.py subjects/<subject>/lessons/<lesson>/res` (or `--clips <id> …` for changed clips only). It writes `res/js/audio-timings.js`: the loudness envelope always, and exact spoken word times from Parakeet when it is installed.

   * Parakeet setup, once per machine: `npx -y hyperframes@0.9.79 models install parakeet` (Node 22+; downloads the model from https://huggingface.co). Without it, run with `--no-words`; words still light up from the envelope.

   * **`AjyalReader` reading passages (v1.4+):** Keep full-passage `🔊 Listen` synced with real Parakeet `AUDIO_WORDS` (do not use `--no-words`) for word-by-word gold highlighting. For **post-silent-reading tap-any-word playback across all reading texts**, generate an isolated Sulafat (`en-GB`) word-bank sprite (`res/audio/read_ar_wordbank.mp3` + `res/js/wordbank.js` exposing `window.AJYAL_WORDBANK = { src, words }`) with every unique passage word peak-normalized to `-1.5 dBFS` and separated by `250 ms` of pure digital silence (zero coarticulation bleed, 100% offline SCORM; never use browser `speechSynthesis`).

   * Listen once to a few clips with words lighting up; if a line lights a word early or late, check that the on-screen words match the spoken words (same count), since the exact times are used only then.