# Audio & TTS Generation Workflow Preference

When generating narration, dialogue, or vocabulary voice-overs for interactive lessons and multimedia modules, follow this two-tier workflow:

1. **Primary Option — Google AI Studio in the Browser (`aistudio.google.com/generate-speech`)**:
   - Open `https://aistudio.google.com/generate-speech?model=gemini-2.5-flash-preview-tts` in the built-in browser Composer tab.
   - Use role-cast Gemini voices (`Sulafat` with `British (RP)` accent for warm British teacher/narrator lines; `Puck` / `Orus` in Multi-speaker mode for boy/dad dialogues).
   - Batch 8–12 lines cleanly into separate speech blocks with clear `~1.5s` scene pauses so each **Run** generates one coherent audio take cleanly.
   - Remember: automated Playwright clicks on AI Studio's Download icon do not commit the `blob:` WAV onto Windows `Downloads`, whereas the user's single click on `⬇` inside the visible browser tab saves it directly to `C:\Users\admin\Downloads\Generated Audio *.wav` for `ffmpeg silencedetect` slicing & `-16 LUFS` normalization.

2. **Secondary Option — Embedded ElevenLabs MCP (`elevenlabs`)**:
   - Use the connected `elevenlabs` MCP server (`creative_generate_speech`, `creative_list_voices`, `creative_design_voice`) whenever browser AI Studio generation hits its daily limit or direct programmatic audio output without manual download clicks is needed.
