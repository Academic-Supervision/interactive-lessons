# Claude Code Instructions — Interactive Lessons

Read [AGENTS.md](./AGENTS.md) first and follow it completely.

## Claude Code Specifics
- Project skills are exposed in `.claude/skills/` (junctioned to `.agents/skills/`).
- Project rules live in `.agents/rules/`.
- At session start, read `STATE.json` and the top of `CHANGELOG.md` so you pick up any recent improvements made by Gemini, Cursor, or Codex.
- Whenever you improve a skill, rule, template, or script, log the change in `CHANGELOG.md`, update `STATE.json`, and commit with `[Claude] <scope>: <summary>`.
- Respect the user's working rule from `lab-module-skill`: discuss plans before editing lesson deliverables unless explicitly told «نفّذ».
