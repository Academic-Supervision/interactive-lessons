# Shared Cross-Model Evolution Protocol (Interactive Lessons)

> Applies to **every AI model and agent tool** (Gemini / Antigravity, Claude Code, Cursor, Codex, etc.) operating on `interactive-lessons`.

## 1. Scope Boundary (Strict)
- This repository covers **interactive lessons, educational simulations, web games, UI/motion systems, and lesson audio/media workflows ONLY**.
- **Do NOT add or sync** exam-generation or academic-report skills (`academic-report-designer`, `ajyal-exams`, `exam-paper`) into this repository. Those stay isolated in global user config.

## 2. Session Startup Sync (Mandatory)
Before designing, refactoring, or modifying shared skills, scripts, templates, or rules:
1. Read `STATE.json` and the top entries of `CHANGELOG.md` in the repository root.
2. Check recent Git history (`git log -n 5 --stat`) to see what other models recently developed or changed.
3. Follow all rules in `.agents/rules/` and invoke relevant skills from `.agents/skills/`.

## 3. Single Source of Truth (SSOT) Rules
- Always edit reusable skills, rules, templates, and helper scripts inside this repository (`.agents/skills/`, `.agents/rules/`, `ARCHITECTURE.md`, `scripts/`) rather than creating unshared one-off copies inside individual lessons.
- Keep every discoverable skill **one level deep** directly under `.agents/skills/<skill-name>/SKILL.md` (with valid `name` and `description` YAML frontmatter).
- Keep individual rule files in `.agents/rules/` concise and under **24 KB** (`24,000` bytes).
- Never commit API keys, tokens, credentials, local `.claude/` or `.cursor/` Junctions, or generated `dist/` bundles.

## 4. Recording Every Improvement (So Other Models Learn It Immediately)
Whenever you improve a skill, rule, script, template, or architectural convention:
1. **Update `CHANGELOG.md`** by prepending a dated entry at the top under `## Unreleased` / date heading:
   - Date, Model/Tool name (e.g., `Claude Code`, `Gemini / Antigravity`, `Cursor`, `Codex`)
   - Scope (skill, rule, script, or architecture)
   - What changed and why
   - Exact modified file paths
   - Concrete action/guidance for other models
2. **Update `STATE.json`** (`last_updated`, `last_updated_by`, and any added/updated skill or script metadata).
3. **Commit locally** with a clear prefix (`git commit -m "[<Model>] <scope>: <summary>"`). Push to `origin` only when requested or approved by the user.
4. If the change modifies a **non-negotiable workflow rule** (identity, RTL, teacher voice policy, SCORM packaging contract), propose the change first and wait for user approval (`«نفّذ»`) before applying.
