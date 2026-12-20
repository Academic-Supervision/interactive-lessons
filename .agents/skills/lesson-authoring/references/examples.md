# Examples — each rubric item done well and done badly

Part of the [`lesson-authoring`](../SKILL.md) skill. One *model* (meets level 3 or 4) and one *anti-model*
(level 1 or 2) for every item of [`rubric.md`](./rubric.md). Quotes marked **(repo)** are real screens from
`subjects/english/lessons/ew5-u3-grammar/res/js/lesson-data.js` and keep their screen id; quotes marked
**(constructed)** are written to show a failure clearly. Use them to calibrate your eye, never as text to copy
(`G.1`): a lesson that reuses these items word for word fails R8.

## R1 — Alignment

- **Model (repo).** Objective O1, *Choose "is" (singular / uncountable) vs. "are" (plural)*: practised in
  `scr_p1` (*"This suspension bridge ___ of metal."*) and `scr_p3` (*"Wood ___ to make some bridges."*),
  checked in `scr_mast_1` (*"Tigers ___ in India."*) and `scr_mast_2` (*"Milk ___ in all supermarkets."*):
  same skill, same form, new context.
- **Anti-model (constructed).** O3 *Use "by" for the doer* is practised with a choose item, and the final
  check asks the learner to *type* a whole passive sentence with *by*: checked in a form never practised (level 2).

## R2 — Discovery logic

- **Model (repo, ladder order).** `scr_ccq_1` *"Who is the star at the front?"* (anchor: what the sentence
  is about) → `scr_ccq_2` *"Does the bridge build itself?"* (contrast: break the active reading) →
  `scr_ccq_3` *"is or are?"* on *"Bread ___ made by bakers."* (bridge: the form that carries it). Swap the
  first two and the contrast has nothing to break.
- **Anti-model (repo).** `scr_warmup_ccq` asks *"What matters most here?"*: an abstract question, not a
  concept check, which `G.12` names as the example to avoid for young learners (level 2 for the ladder it opens).

## R3 — Feedback and hints

- **Model (repo).** `scr_p2`, *"Small bridges ___ across streams."*: option *are build*
  (`ERR_V1_INSTEAD_OF_V3`) → *"'are' is right for plural, but 'build' is V1! What is V3 of build?"*; option
  *is built* (`ERR_PLURAL_IS_INSTEAD_OF_ARE`) → *"Notice '-s' in 'Small bridges' (more than 1!). Pick the
  plural helper."* Each hint names its own mistake and asks; neither gives the answer.
- **Anti-model (constructed).** Both wrong options share *"Try again! Look carefully."* (generic, level 2);
  or a passive item whose hint asks *"Who does the action?"* about the subject *The bridge*, which contradicts
  the target (level 1, `G.12`).

## R4 — Distractors

- **Model (repo).** `scr_mast_2`: *is sold / are sold / sold*. *are sold* is the uncountable-noun error
  (`ERR_UNCOUNTABLE_ARE`), *sold* is the missing *be* that Arabic speakers transfer from a language without a
  present-tense copula (`ERR_MISSING_BE_VERB`, error bank). Same length, same form, one problem.
- **Anti-model (constructed).** *is sold / are sold / banana*: *banana* is not a mistake anyone makes, so the
  item becomes a choice between two (level 2).

## R5 — Fidelity and Workbook isolation

- **Model (constructed, on the grammar lesson's pages).** The targets and examples come from the Pupil's Book
  page the brief names (*PB p. 43*); the plan's Workbook line says pages *24 and 30* were read only to know what
  *not* to repeat, and no Workbook sentence or picture appears on a screen.
- **Anti-model (constructed).** A Workbook exercise appears as a screen with its sentences unchanged, or a
  bridge is said to be *"the longest in the world"* with no source (level 1).

## R6 — Language level and tone

- **Model (repo).** Task lines are short imperatives in the learner's words: `scr_p1` *"Choose the right verb
  form."*; feedback is warm and specific: *"Spot on! 'This suspension bridge' is singular (1 bridge) → is made."*
- **Anti-model (constructed).** *"Identify the grammatically appropriate auxiliary in the passive
  construction."* for Grade 5 (level 2); *"WRONG! The answer is ARE."* (level 1: caps, *wrong*, answer given).

## R7 — Screen clarity and load

- **Model.** One question, one picture that shows exactly the sentence (`scr_p1`: a suspension bridge for
  *"This suspension bridge ___ of metal."*), three options, the task line on top.
- **Anti-model (constructed).** A screen with a video, a word bank, two questions and a score bar: two
  tasks and a counter (level 2), and the score breaks `A6.1`.

## R8 — Variety and fit of the tool

- **Model.** A step-by-step machine where a sentence changes from active to passive (movement of words is the
  content), a tile builder where word order is the skill, a reader for a text: each tool chosen for what the
  content does.
- **Anti-model (constructed).** Twenty multiple-choice screens in a row; or a new lesson made by copying
  another lesson's `lesson-player.js` and replacing its words (level 1, `G.1`).

## R9 — Accessibility and comfort

- **Model.** `lesson_check --browser` shows 0 accessibility errors; every target sentence has its own clip and
  a replay button; tile screens accept a tap on the tile and then the slot.
- **Anti-model (constructed).** A drag-only matching screen with no tap fallback, or a target sentence with
  no audio (level 2).

## R10 — Cultural fit

- **Model.** The plan's media table lists every image with its source and screening line (`G.8`); people,
  dress and settings are familiar to the learners; the values objective comes from the content (engineers
  working for the community's safety).
- **Anti-model (constructed).** A stock photo used without screening, showing a setting the subject sheet
  rules out for this audience (level 1 if it offends, 2 if only unscreened).
