# Review method — how an independent reviewer scores a lesson

Part of the [`lesson-authoring`](../SKILL.md) skill (stage 5). It is the same for every model, so two
reviewers looking at the same lesson give scores within one point of each other.

## 1. Who reviews

- **Someone who did not build the lesson:** a different model, or a fresh session of any model with no
  memory of the build. The builder never scores their own lesson.
- The reviewer reads only what a newcomer would: this method, [`rubric.md`](./rubric.md),
  [`examples.md`](./examples.md), `PEDAGOGY.md`, the brief, `PLAN.md`, and the lesson itself. Not the build
  conversation, the commit messages or the builder's notes; they argue for the lesson.
- **Calibration** (below) is how we know the rubric gives the same scores in different hands.

## 2. Steps, in order

1. **Run the checks first.** `python scripts/sync_shared.py --check`, then
   `python scripts/lesson_check.py subjects/<subject>/lessons/<lesson-id> --browser --out review-checks.md`.
   Copy the result line of each into `REVIEW.md` §1. Note the caps they set (rubric table, column *Cap*).
2. **Read the plan before the lesson.** Note the objectives, the ladders, the screen plan and the media table.
   The lesson is judged against the book and `PEDAGOGY.md`; the plan tells you what was intended.
3. **Walk every screen as a learner**, in order, at 1366 × 768, with sound: open
   `res/index.html` with `?test=1` added to its address, answer wrongly once on every practice item to see each hint, then rightly; take
   the remedial path once by failing the final check. Screenshot the key screens (portal, lead-in, a vocabulary
   card, a ladder, the core skill, the final check, the finale).
4. **Read the data.** `res/js/lesson-data.js`: every option, misconception code, hint and feedback, and which
   objective each screen serves. Most evidence for R1, R3 and R4 is here.
5. **Score each item, R1 to R10, one at a time.** Read the item's descriptors from level 4 down, stop at the
   first level whose every line holds, and write the evidence that proves it. Then look for the weakest screen
   for that item; if it is lower, the item takes its level.
6. **List the fixes.** For every item under 3: the screen id, what is wrong, and the rule id. A fix is an
   instruction the builder can act on without asking ("scr_p2: option *is built* has the hint of option
   *are build*; write a hint about plural subjects, `A9.6`"), never a general wish.
7. **Verdict.** All items at 3 or more: ready for delivery. Otherwise back to stage 3 with the fix list.

## 3. Writing evidence

- Quote, do not describe: `scr_mast_2 — "Milk ___ in all supermarkets." options "is sold / are sold / sold"`.
- One line per piece of evidence: screen id, then the words in quotation marks, then (if needed) why it
  meets or misses the descriptor.
- Machine output counts as evidence when quoted with its rule id (`C11`, `Q5`, `gate_audit`).

## 4. What the reviewer never does

- Change the lesson. The reviewer writes `REVIEW.md` only.
- Raise a score because the lesson is better than another lesson. Scores are against the descriptors.
- Skip an item, or score it without evidence.
- Let a machine-green lesson pass an item by default. The checks cap scores; they never earn them.

## 5. Calibration — is the rubric reliable?

Run when the rubric or this method changes, and on the first lesson of a new subject.

1. Two reviewers (different models, or two fresh sessions) score the same lesson independently, each with this
   method, without seeing the other's scores.
2. Compare item by item. **The rubric is reliable when at least 8 of the 10 items agree within one point.**
3. For each item that differs by two points or more: find the descriptor line the reviewers read differently,
   and rewrite that line so it can be read only one way. Log the change in `CHANGELOG.md`.
4. Record the round in [`calibration.md`](./calibration.md): lesson, reviewers, the two score rows, the
   agreement count, and the lines rewritten.
