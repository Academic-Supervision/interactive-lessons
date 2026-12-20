# Calibration rounds

Part of the [`lesson-authoring`](../SKILL.md) skill. One entry per round, newest first, as
[`review-method.md`](./review-method.md) §5 describes. The rubric is reliable when at least 8 of the 10 items
agree within one point.

## Round 1 — 2026-12-20 · `ew5-u3-grammar`

- **Reviewers:** two fresh Claude sessions (Opus 5.5), each given only the method, the rubric, the examples,
  `PEDAGOGY.md` and the lesson; neither saw the other's scores or the builder's notes. Checks: one shared
  `lesson_check.py --browser` run (0 errors; contract findings deferred as warnings).
- **Scores:**

  | | R1 | R2 | R3 | R4 | R5 | R6 | R7 | R8 | R9 | R10 |
  |---|---|---|---|---|---|---|---|---|---|---|
  | Reviewer A | 3 | 2 | 2 | 2 | 1 | 2 | 2 | 2 | 2 | 1 |
  | Reviewer B | 2 | 2 | 2 | 2 | 1 | 2 | 2 | 3 | 2 | 1 |

- **Agreement:** 10 of 10 within one point; 8 of 10 identical. **Reliable.**
- **Where they differed, and why:**
  - R1: *checked in a form never practised* — A read *form* as the interaction (choose / type / build), B as the
    skill. The O4 final-check item (`scr_mast_3`) is a choose item whose wrong options are O1 and O3 errors.
  - R8: *a simpler or more fitting tool exists* — a judgement; A tied it to `A4.5` (a 3:45 film for one gap),
    B did not.
- **Lines rewritten** (`rubric.md`): one shared reading of *form*, *reveal*, *gives the answer*, *target* and
  *offends the audience*; warnings set no cap; R2 level 3 names the lock rung and the tap-through demo; R6 level 2
  names ALL CAPS; R8 level 2 points at a written rule or a measurable share instead of a preference.
- **What the round found in the lesson** (both reviewers, independently): the reference lesson is below the floor
  on 8–9 items. Highest-impact: `scr_value` uses `subjects/english/lessons/ew5-u3-grammar/res/assets/team_engineers.jpg`, which breaks `G.8`; `scr_tile_builder`
  is labelled *Workbook p. 30* (`A2.2`); several hints give the answer (`scr_interactive_video` vcp_2,
  `scr_hots_create`); the machine screens show *is / are* before the learner tries (`A4.2`); `scr_warmup_ccq`
  asks *"What matters most here?"* (`G.12`). These are fixed when the lesson moves (system plan stage 5).
