---
name: lesson-authoring
description: >-
  How any AI model plans, builds, checks and hands over an interactive lesson in this
  repository, for any subject: what to read first, the six stages and the file each one
  hands over, what is required and what is free, when to stop for the supervisor's
  approval, and how to prove the work is done. Use it for every new lesson, every
  rebuild of a lesson, and every lesson review. The tools themselves are in
  lab-module-skill.
---

# Lesson authoring — what to do, and when

This skill describes **behaviour**. The tools you build with, and how each one works, are in
[`lab-module-skill`](../lab-module-skill/SKILL.md). How lessons teach is in
[`PEDAGOGY.md`](../../../PEDAGOGY.md). How they are built technically is in
[`ARCHITECTURE.md`](../../../ARCHITECTURE.md).

The goal: two different models given the same input produce two different lessons of the **same
quality**. Quality comes from the stages, the files and the checks below, not from the model's own
judgement. When this skill and your habits differ, follow this skill.

## 1. Read first, in this order

1. `STATE.json`, the top of `CHANGELOG.md`, and `ROADMAP.md` (what changed recently and what is open).
2. This skill in full, then [`references/workflow.md`](./references/workflow.md) for the stage you are in, and
   [`references/failure-log.md`](./references/failure-log.md) (what models get wrong here). For a review:
   [`references/review-method.md`](./references/review-method.md), [`references/rubric.md`](./references/rubric.md)
   and [`references/examples.md`](./references/examples.md).
3. `PEDAGOGY.md`, all of Part A, then the Part B strand(s) the lesson needs. Rules carry ids (`A9.4`,
   `B2.3`, `G.8`). Cite those ids in your plan and in your review.
4. The subject sheet `subjects/<subject>/README.md`. It sets the language, the direction, the teacher voice,
   the colour and the subject's own components. For an English lesson, also query the knowledge library,
   `python3 subjects/english/knowledge/build_index.py --query "<topic>"`, and read: the matching card in
   `subjects/english/knowledge/grammar/` (CCQs, timelines, traps); the Arabic-learner error bank
   `subjects/english/knowledge/l1-arabic/arabic-l1-error-bank.md` and
   `subjects/english/knowledge/standards/arabic-pronunciation-and-spelling-profile.md` (real distractors and
   hints); the standards cards; and 2–3 blueprints from `subjects/english/knowledge/mechanics/` that recent
   lessons have not used.
5. `lab-module-skill/SKILL.md` and the README of each tool you plan to use.
6. The rules in `.agents/rules/` that touch your work (voice, media, RTL, school identity).

## 2. The six stages and what each one hands over

Each stage ends with a **file** in the repository, so another model can pick up the work from the
files without the conversation. `python scripts/new_lesson.py` starts the lesson folder with `PLAN.md`
and `REVIEW.md` from [`templates/`](./templates/) and the shared toolbox wired in, and no screens imposed. Details for each stage: [`references/workflow.md`](./references/workflow.md).

| # | Stage | Hands over | Gate before the next stage |
|---|---|---|---|
| 1 | Request | `subjects/<subject>/knowledge/curriculum/briefs/<lesson-id>.md` | All fields filled |
| 2 | Plan | `subjects/<subject>/lessons/<lesson-id>/PLAN.md` | Supervisor replies «نفّذ» / *Approve* |
| 3 | Build | `res/js/lesson-data.js`, and any screen of the lesson's own | `lesson_check.py` (no browser) shows 0 errors |
| 4 | Voice and media | `voice_lines.json`, `VOICE_SCRIPT.md`, `res/audio/`, images, clips | `media_check.py` shows 0 errors; every image screened (`G.8`) |
| 5 | Review | `REVIEW.md` in the lesson folder | Every rubric item meets its floor ([`references/rubric.md`](./references/rubric.md)) |
| 6 | Delivery | Pull request with green checks; SCORM package | Supervisor merges |

## 3. Required, and free

**Required** (each rule has an id and a guard: [`references/guards.md`](./references/guards.md)):
- Every `PEDAGOGY.md` rule that applies to the lesson's strands.
- The shared toolbox for everything it covers: the Lesson Frame and the subject colour, Noro, the portal,
  the engine, `LessonKit`, the SCORM bridge. Never copy or edit a shared file inside a lesson; edit the
  source and run `python scripts/sync_shared.py`.
- The lesson data contract (`lab-module-skill/contract/`): only core screen types, or an approved exception;
  every wrong option names its misconception, practice options carry a hint and final-check options none, and
  every objective is measured in the final check (rules C10–C13).
- The lesson ends with a mastery check (`A5.3`) and the finale report (`A6.5`).

**Free** (the lesson's own choice, never copied from another lesson):
- How many screens, in what order, and how each screen is laid out (one of the Lesson Frame templates,
  or its own layout built from the tokens).
- Which tools and skill kits it uses, and how it combines them; motion and presentation inside a screen.
- The `PEDAGOGY.md` A3 spine is the reference the plan is reviewed against (`A3.1`), not a fixed screen order.
- A screen type of its own: propose it in `PLAN.md` with one line of reason. Once the supervisor approves the
  plan, declare it in the lesson data, `ownTypes: { "<type>": { "reason": "…", "approved": "YYYY-MM-DD" } }`,
  and register it in `res/js/lesson-player.js` (`E.registerScreen`). The contract checks both (C14–C16).

## 4. When to stop and wait for the supervisor

- After stage 2: send `PLAN.md` and stop. Build nothing (no HTML, JS, CSS, audio or package) until the
  supervisor replies «نفّذ» or *Approve*.
- Before any change to the contract, a new screen type, or an exception entry.
- Before anything that cannot be undone or that leaves the repository: deleting work, paid generation
  beyond what the plan approved, publishing.
- Never merge a pull request, and never ask for a merge while a check is red or still running
  (`AGENTS.md`, *Never merge on red*).

## 5. How to prove the work is done

"Done" means the evidence exists, not that you believe it:
- `python scripts/sync_shared.py --check`: clean.
- `python scripts/lesson_check.py subjects/<subject>/lessons/<lesson-id> --browser`: 0 errors.
- `REVIEW.md`: a score with quoted evidence (screen id and the words on it) for every rubric item, and the
  check results above.
- The pull request's *Lesson checks* are green on its latest commit.

## 6. When a check fails

1. Read the finding, find its cause, and fix the cause. Never weaken a check, edit the schema or add an
   exception to make a lesson pass.
2. Re-run only the check that failed, then the full `lesson_check.py --browser` once at the end.
3. **Three rounds at most** on the same failure. After the third, stop, and write in `REVIEW.md` (or the
   pull request) what still fails, what you tried and what you need.
4. If the failure is not caused by your change (it fails on `main` too), show that with the same check on
   `main`, say so in the pull request, and leave the decision to the supervisor.

## 7. Logging

Every change to a skill, rule, pedagogy doc, template or script is logged at the top of `CHANGELOG.md`,
recorded in `STATE.json`, and committed as `[<Model>] <scope>: <summary>` (`AGENTS.md`).

## 8. Other skills you may consult

These are general libraries kept in `.agents/skills/` (the index that tells them from the system's two skills:
[`.agents/skills/README.md`](../README.md)); read one only when the plan needs it.
- Screen design and UI: `ui-ux-pro-max` (`python .agents/skills/ui-ux-pro-max/scripts/search.py "<query>" --design-system`, `--rtl` for Arabic).
- Interaction polish and motion: `emil-design-eng`, `choreograph`, `animate`, `design-motion-principles`,
  `review-animations`, `find-animation-opportunities`, `improve-animations`, `animation-performance`, `apple-design`.
- DOM, SVG and scroll motion: the `gsap-*` skills.
- 3D scenes: the `threejs-*` skills (the shared SimBoard comes first: `lab-module-skill/assets/sim-board/`).
- Educational games: `game-development`, `web-games`, `2d-games`.
- Explainer clips for a video screen, never a whole lesson: `video-explainer` (read
  `.agents/rules/media-generation-workflow.md` §3 and `ARCHITECTURE.md` §4.11 first; never edit the skill's own files).
