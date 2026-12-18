# Lesson data contract

What a lesson's `res/js/lesson-data.js` may contain. Spec: `ARCHITECTURE.md` §4.20.

| File | Holds |
|---|---|
| `lesson.schema.json` | The contract (JSON Schema 2020-12): lesson `meta`, `objectives`, the screen envelope, the 12 core screen types and the fields each needs (`x-core-types` lists them with one line each). |
| `exceptions.json` | Approved screen types outside the core list, each with the lessons it covers and why; per-lesson rule waivers with a reason. |

Check one lesson, or all of them:

```
python scripts/contract_check.py subjects/english/lessons/ew5-u3-grammar
python scripts/contract_check.py --all
python scripts/contract_check_test.py      # proves the contract rejects 17 kinds of broken data
```

`lesson_check.py` runs the contract as its first layer, and GitHub runs `lesson_check.py --browser` on every lesson a pull request touches (`.github/workflows/lesson-checks.yml`).

`meta.status`: `ready` (default) or `draft`. A draft may be merged while its voice clips are still being recorded: those findings become warnings. Nothing else is relaxed.

## Rules for agents

- Build every screen from a core type. Do not invent a type, and do not add an entry to `exceptions.json` on your own: a new kind of screen is proposed in the lesson plan and added only after the user approves it.
- Do not edit the schema to make a lesson pass. A contract change is its own pull request, with the reason in `CHANGELOG.md` and a new `version`.
- The contract checks shape only. Words on screen (task lines, hints, options) are checked by `instruction_lint.py` (PEDAGOGY A8–A9).
