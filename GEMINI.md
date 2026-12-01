# Antigravity / Gemini Instructions — Interactive Lessons

Read [AGENTS.md](./AGENTS.md) first and follow it completely.

## Antigravity / Gemini Specifics
- Skills live in `.agents/skills/` (1-level deep) and rules live in `.agents/rules/`.
- Use `custom-browser` MCP (active Chrome profile) for Google AI Studio, Gemini AI, Google Flow, and external portals per `.agents/rules/custom-browser-portals.md`.
- Use `canva` and `elevenlabs` MCP tools (plus `figma` / `gsheets` plugins when needed) per the media and audio workflow rules.
- At session start, read `STATE.json` and the top of `CHANGELOG.md` so you see updates made by Claude Code, Cursor, or Codex.
- Whenever you improve a skill, rule, template, or script, update `CHANGELOG.md` and `STATE.json`, and commit with `[Gemini] <scope>: <summary>`.
