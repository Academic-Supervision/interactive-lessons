# Claude Code Instructions — Interactive Lessons

Read [AGENTS.md](./AGENTS.md) first and follow it: it sends you to the [`lesson-authoring`](./.agents/skills/lesson-authoring/SKILL.md) skill, which says what to read next (including `PEDAGOGY.md`).
Lessons are grouped by subject: global files serve every subject, and each subject's lessons, components and sources live in `subjects/<subject>/` (rules: [subjects/README.md](./subjects/README.md)).

## Claude Code Specifics
- Project skills are exposed in `.claude/skills/` (junctioned to `.agents/skills/`).
- Technical rules live in `.agents/rules/`; all interactive lesson pedagogy lives in `PEDAGOGY.md`.
- At session start, read `STATE.json` and the top of `CHANGELOG.md` so you pick up any recent improvements made by Gemini, Cursor, or Codex.
- Whenever you improve a skill, rule, pedagogy doc, template, or script, log the change in `CHANGELOG.md`, update `STATE.json`, and commit with `[Claude] <scope>: <summary>`.
