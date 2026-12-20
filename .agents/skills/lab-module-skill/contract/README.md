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
python scripts/contract_check_test.py      # proves the contract rejects 24 kinds of broken data
```

`lesson_check.py` runs the contract as its first layer, and GitHub runs `lesson_check.py --browser` on every lesson a pull request touches (`.github/workflows/lesson-checks.yml`).

## What every option and objective carries (contract 1.2, 2026-12-20)

| Rule | Asks | PEDAGOGY |
|---|---|---|
| C10 | every wrong option names its misconception (`"misconception": "ERR_…"`, from the plan's ladder table) | A1.3, A9.4, G.12 |
| C11 | every wrong option in practice (core, challenge, remedial) has a hint of its own | A5.1, A9.6 |
| C12 | no option in the final check or the second check (`pathType: "mastery"`, `mastery_recheck`, `recheckBank`) has a hint | A5.3, A9.7 |
| C13 | every objective that is not affective has at least one final-check screen (`pathType: "mastery"` with its `objective_id`) | A5.3 |

Lessons built before 1.2 list these rules under `defer` in `exceptions.json`: their findings are warnings, still shown, until the lesson moves to the toolbox (system plan stage 5). A new lesson never defers.

`meta.status`: `ready` (default) or `draft`. A draft may be merged while its voice clips are still being recorded: those findings become warnings, and so does the Guide Spark's replay and nudge check while the lesson has no clip at all. Nothing else is relaxed.

## Rules for agents

- Build every screen from a core type. Do not invent a type, and do not add an entry to `exceptions.json` on your own: a new kind of screen is proposed in the lesson plan and added only after the user approves it.
- Do not edit the schema to make a lesson pass. A contract change is its own pull request, with the reason in `CHANGELOG.md` and a new `version`.
- The contract checks shape only. Words on screen (task lines, hints, options) are checked by `instruction_lint.py` (PEDAGOGY A8–A9).
