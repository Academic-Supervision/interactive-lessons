# Rubric — ten items, four levels, one floor

Part of the [`lesson-authoring`](../SKILL.md) skill (stage 5). The reviewer scores a lesson with this
rubric in `REVIEW.md`, following [`review-method.md`](./review-method.md). Each item judges what a machine
cannot. Where a machine check already covers part of an item, the check's result caps the score.
[`examples.md`](./examples.md) shows each item done well and done badly.

## How to score

- **Four levels.** 4 = exemplary · 3 = meets the standard (**the floor**) · 2 = below the standard · 1 = missing or harmful.
- **Score the weakest screen, not the average.** One screen at level 2 makes the item 2, because the learner
  meets every screen. Name that screen as the evidence.
- **Evidence or nothing.** Every score quotes at least one screen id and the words on it (or the asset, or the
  check's output line). A score without evidence counts as 1.
- **Level 4 needs two pieces of evidence** from different screens. When unsure between two levels, give the lower one.
- **Caps.** A machine *error* caps the item, whatever the screens look like (column *Cap* below). A finding the
  check reports as a warning (a draft's voice findings, a rule deferred in `exceptions.json`) sets no cap; judge
  those screens by the descriptors.
- **Words used the same way in every item** (calibration 2026-12-20):
  - *Form* of a check = the skill the objective names **and** the interaction (choose, type, build). An item
    whose wrong options are errors of another objective does not check this one.
  - *Reveal* = anything that shows the answer or the rule that decides it, including a step-through demo the
    learner only taps through.
  - *Gives the answer* = the hint names the right option, or states the rule that alone decides a two-option item.
  - *Target* = every sentence in the taught form that the learner reads, completes or builds, final-check
    sentences included.
  - *Offends the audience* = breaks a written rule of `G.8` or the subject sheet; that is level 1, not 2.
  - When the book pages are not in the repository, judge fidelity from the lesson's own labels and the brief,
    and say so in the evidence.
- **Not applicable.** An item never drops out. If a strand rule does not apply (no listening in a grammar
  lesson), score the item on the rules that do apply.
- **Floor.** Every item at 3 or more, or the lesson goes back to stage 3 with the fixes listed (at most three rounds).

| Item | Judges | Rules | Cap |
|---|---|---|---|
| R1 | Alignment: objectives, activities, final check | `A1.3`, `A3.1`, `A5.2`, `A5.3`, `A5.4`, `B1.5`, `B2.2`, `B3.5`, `B4.4` | any `contract_check` error → 1 |
| R2 | Discovery logic | `A4.2`, `A4.9`, `B1.1`–`B1.4`, `B3.3`, `B4.2`, `B7.1`, `G.12` | — |
| R3 | Feedback and hints | `A5.1`, `A9.6`, `B5.2`, `B6.2`, `G.12` | `contract_check` C11/C12 or `instruction_lint` Q5–Q7 error → 2 |
| R4 | Distractors | `A9.1`, `A9.2`, `A9.3`, `A9.4`, `B1.6`, `B7.3` | `contract_check` C10 error → 2 |
| R5 | Fidelity to the book; Workbook isolation | `A2.1`–`A2.3`, `A4.7`, `B2.5`, `G.4` | — |
| R6 | Language level and tone | `A2.1`, `A7.4`, `A7.5`, `A8.1`, `B6.3` | `instruction_lint` L-rule error → 2 |
| R7 | Screen clarity and load | `A4.1`, `A4.4`, `A4.6`, `A4.10`, `A4.12`, `A6.1`, `G.10` | `gate_audit` or `type_audit` error → 2 |
| R8 | Variety and fit of the tool | `A4.3`, `A4.5`, `A4.8`, `B2.3`, `B3.4`, `B4.3`, `B5.1`, `B6.1`, `B7.2`, `B7.4`, `G.1`–`G.3`, `G.7` | a cloned shell (`G.1`) → 1 |
| R9 | Accessibility and comfort | `A7.3`, `B2.4`, `G.11`, `A4.11`, `A4.15` | `lesson_check --browser` accessibility error → 2 |
| R10 | Cultural fit | `G.8`, and the subject sheet's audience | an unscreened asset → 2; an asset that offends the audience → 1 |

---

## R1 — Alignment

*Does every activity serve a stated objective, and does the final check measure each objective as it was taught?*

| Level | Descriptor |
|---|---|
| 4 | Every screen names its objective; the path for each objective runs taught → practised → checked in the same form it was practised; the final check mixes formats (choose, type, build) and recycles earlier items in a new context (`A5.4`); remedial targets the exact objective missed. |
| 3 | Every graded item maps to one objective; each objective has practice before its final-check item; the final check has no hints and one attempt; no screen is unrelated to an objective. |
| 2 | An objective is practised but checked in a form never practised, or checked without practice; or one or two screens serve no objective. |
| 1 | An objective is never checked, the final check tests something not taught, or graded items have no objective. |

**Evidence:** the objective list, then for each objective the ids of one practice screen and one final-check screen.

## R2 — Discovery logic

*Does the learner reach the rule or the meaning through their own answers, in an order that cannot be swapped?*

| Level | Descriptor |
|---|---|
| 4 | Each ladder passes all three tests (swap, inevitability, zero contradiction); the learner commits to an answer before every reveal; the rule is stated only after the learner has answered the lock rung, in the learner's own words where possible; the breadcrumb shows the facts building. |
| 3 | Each ladder follows its rung order (anchor → contrast → bridge → lock, or meaning_anchor → boundary), ends with its lock rung, and passes the swap test; the learner commits to an answer before each reveal (a tap-through demo is a reveal); the rule appears after the ladder, not before. |
| 2 | A ladder has a rung that could be swapped or skipped without loss, or a CCQ that is a comprehension question rather than a concept check; or the rule is shown before the learner tries. |
| 1 | No discovery: the rule is told first and practised after, or the CCQs are random. |

**Evidence:** for one ladder, the four (or two) CCQs quoted in order, and one sentence on why swapping two of them breaks the logic.

## R3 — Feedback and hints

*When the learner is wrong, does the hint name that exact mistake and lead them to fix it themselves?*

| Level | Descriptor |
|---|---|
| 4 | Every hint aims at its own option's misconception, asks a question or points at the evidence, never contains the answer, and agrees with the target rule; right-answer feedback says *why* it is right; the spoken hint is the written hint word for word. |
| 3 | Every practice wrong option has its own hint that targets its mistake and does not give the answer; the final check has none; right answers get a short confirmation. |
| 2 | Some hints are generic ("Try again", "Look carefully") or shared between options; or one hint gives the answer away. |
| 1 | Hints missing, wrong, or contradicting the target (for example asking *who does the action?* about a passive subject). |

**Evidence:** two wrong options from different screens, each with its misconception code and its hint quoted.

## R4 — Distractors

*Are the wrong options mistakes a real learner of this age and first language makes?*

| Level | Descriptor |
|---|---|
| 4 | Every distractor is traceable to the error bank or a known L1 transfer, each item tests one problem, the options look alike (length, form, punctuation), and the right answer gives no surface clue; at least one HOTS item uses a real error the learner must find. |
| 3 | Distractors are plausible errors with misconception codes, one problem per stem, 2–4 options, no *all/none of the above*, the right answer is not the longest. |
| 2 | One or two distractors are absurd or obviously wrong (a learner would never choose them), or options differ in form so the answer shows. |
| 1 | Distractors are random words, or more than one option is right. |

**Evidence:** one item quoted whole (stem and options), with the source of each distractor (error bank line or L1 pattern).

## R5 — Fidelity to the book; Workbook isolation

*Is the content the book's content, at the book's level, with facts verified and nothing taken from the Workbook?*

| Level | Descriptor |
|---|---|
| 4 | The book's target forms, word list and model texts are used as written; every fact, number, name and image of a real place or record is verified and sourced; the reader text matches the book letter for letter; recycled words come from the book's own list. |
| 3 | Targets, words and texts match the book; no Workbook item, exercise or picture appears; real places and records use real photographs (`A4.7`). |
| 2 | A target form, word or text is changed, extended beyond the book's level, or a fact is unverified. |
| 1 | Workbook content is copied, a fact is wrong, or the lesson teaches something the book does not. |

**Evidence:** one book page reference matched to one screen, quoted; the plan's Workbook isolation line.

## R6 — Language level and tone

*Can a learner at this level read every word on screen, and does the teacher voice sound warm and plain?*

| Level | Descriptor |
|---|---|
| 4 | Every line is within the level (no word above it unless glossed), one word names one thing throughout, task lines are short imperatives, the tone is warm and never says *wrong*; one language throughout (`A7.5`). |
| 3 | Words on screen fit the level; terms are consistent; no ALL CAPS or quotation-mark emphasis; tone is respectful and encouraging. |
| 2 | Several lines are above the level, or the same thing has two names, or emphasis uses ALL CAPS or quotation marks, or the tone is cold or patronising in places. |
| 1 | Much of the text is above the level, or the lesson mixes languages without the approved exception. |

**Evidence:** two task or guide lines quoted, with the level they were judged against.

## R7 — Screen clarity and load

*Does each screen hold one idea, with nothing that competes for attention?*

| Level | Descriptor |
|---|---|
| 4 | One idea and one action per screen; the taught language is the largest text; the picture shows exactly what the words say; no score, counter or decorative motion; a multi-step screen shows one step at a time. |
| 3 | No screen scrolls or overflows; the task line says one action; media matches the screen; no counters during the lesson. |
| 2 | A screen holds two ideas or two tasks, or an image or animation distracts from the task. |
| 1 | Screens are crowded or confusing; the learner cannot tell what to do. |

**Evidence:** the busiest screen's id, its task line and what is on it.

## R8 — Variety and fit of the tool

*Is each screen built with the tool that best fits its content, and does the lesson feel made for this content rather than copied?*

| Level | Descriptor |
|---|---|
| 4 | Every tool choice has a reason tied to the content (a simulation where something moves, a builder where order matters, a reader for a text); interaction types vary across the lesson; the learner makes real choices; the composition is visibly this lesson's own. |
| 3 | Tools come from the shared toolbox and fit their content; no single interaction repeats so often it becomes mechanical; the strand's cycle is followed (for example model → notice → guided → independent in writing). |
| 2 | A tool breaks a rule written for it (for example a video longer than `A4.5` allows, a game with no tie to the objective), or one interaction type fills more than half the screens. |
| 1 | The lesson is another lesson's shell with words swapped (`G.1`), or the tools do not fit the content. |

**Evidence:** the screen plan's tool column compared with two screens, one sentence each on why the tool fits.

## R9 — Accessibility and comfort

*Can every learner hear, see, reach and complete every screen comfortably?*

| Level | Descriptor |
|---|---|
| 4 | Every target has a model clip and a replay; drag has a tap fallback; type meets the floor at both screen sizes; Noro's clips are the processed studio voice; a correct answer stays correct on retry; nothing depends on colour alone. |
| 3 | The browser checks show 0 accessibility errors; every target has model audio; every drag has a tap fallback. |
| 2 | A target has no audio, or a drag has no fallback, or text is below the floor on one screen size. |
| 1 | A screen cannot be completed without a mouse or without sound. |

**Evidence:** the `lesson_check --browser` accessibility line, and one drag or audio screen checked by hand.

## R10 — Cultural fit

*Does every picture, name, situation and value suit the learners and their community?*

| Level | Descriptor |
|---|---|
| 4 | Every asset is screened and logged (`G.8`); names, settings and situations are familiar to the learners or chosen with care; the values objective (`A1`) arises naturally from the content. |
| 3 | Every asset is screened; nothing conflicts with the audience's values (dress, gestures, symbols, mixed settings as the subject sheet defines). |
| 2 | An asset is not screened, or a situation is foreign to the learners without a reason. |
| 1 | An asset or a situation offends the audience. |

**Evidence:** the plan's media table, and the one asset that came closest to the line, with why it passes.
