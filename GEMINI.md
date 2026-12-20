# Antigravity / Gemini Instructions — Interactive Lessons

Read [AGENTS.md](./AGENTS.md) first and follow it: it sends you to the [`lesson-authoring`](./.agents/skills/lesson-authoring/SKILL.md) skill, which says what to read next (including `PEDAGOGY.md`).
Lessons are grouped by subject: global files serve every subject, and each subject's lessons, components and sources live in `subjects/<subject>/` (rules: [subjects/README.md](./subjects/README.md)).

## Antigravity / Gemini Specifics
- Skills live in `.agents/skills/` (1-level deep), technical rules live in `.agents/rules/`, and all lesson pedagogy lives in `PEDAGOGY.md`.
- Use `custom-browser` MCP (active Chrome profile) for Google AI Studio, Gemini AI, Google Flow, and external portals per `.agents/rules/custom-browser-portals.md`.
- Use `canva` and `elevenlabs` MCP tools (plus `figma` / `gsheets` plugins when needed) per the media and audio workflow rules.
- At session start, read `STATE.json` and the top of `CHANGELOG.md` so you see updates made by Claude Code, Cursor, or Codex.
- Whenever you improve a skill, rule, pedagogy doc, template, or script, update `CHANGELOG.md` and `STATE.json`, and commit with `[Gemini] <scope>: <summary>`.
