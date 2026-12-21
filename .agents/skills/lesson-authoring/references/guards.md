# Guards — every rule and what holds it

Part of the [`lesson-authoring`](../SKILL.md) skill. Each rule id in `PEDAGOGY.md` has at least one
guard here, and `python scripts/doc_check.py` fails when a rule has none, or when a guard names a check
or tool that does not exist.

| Guard | Meaning |
|---|---|
| `check:<script> [rule]` | A machine check in `scripts/` (run by `lesson_check.py` and on GitHub); the optional rule is the check's own rule id |
| `contract` | The lesson data contract, `lab-module-skill/contract/` (`scripts/contract_check.py`) |
| `tool:<name>` | A shared tool does it for every lesson (`lab-module-skill/assets/<name>` or `subjects/<subject>/components/<name>`); `sync_shared.py --check` keeps lessons from editing it |
| `rubric:R<n>` | An item of the review rubric, scored with quoted evidence in `REVIEW.md` |
| `plan` | Checked in `PLAN.md` before the supervisor's «نفّذ» |
| `approval` | Needs the supervisor's explicit approval |

**Rubric items** (levels, floor and caps: [`rubric.md`](./rubric.md)): R1 objectives, activities
and mastery aligned · R2 discovery logic · R3 feedback and hints · R4 distractors are real errors ·
R5 faithful to the book, Workbook isolated · R6 language fits the level and age · R7 screen clarity and
load · R8 variety, engagement, and the tool fits the content · R9 accessibility and comfort ·
R10 cultural fit.

| Rule | In short | Guards |
|---|---|---|
| `A1.1` | Intake facts | `plan` |
| `A1.2` | Plan first, build after «نفّذ» | `approval` |
| `A1.3` | Can-do objectives, every graded item mapped | `contract` · `check:contract_check C13` · `rubric:R1` |
| `A2.1` | Book's language and level ceiling | `check:fidelity_check F2` · `rubric:R5` · `rubric:R6` |
| `A2.2` | Workbook isolation | `plan` · `check:fidelity_check F3` · `rubric:R5` |
| `A2.3` | Every form, distractor, image and tag verified | `rubric:R5` |
| `A3.1` | The spine is the reference, not a fixed order | `plan` · `rubric:R1` |
| `A3.2` | Over about 20 screens: missions | `plan` |
| `A4.1` | One idea per screen, no scrolling | `check:gate_audit` · `rubric:R7` |
| `A4.2` | Try before the reveal | `rubric:R2` |
| `A4.3` | The learner decides | `rubric:R8` |
| `A4.4` | Media matches the screen | `rubric:R7` |
| `A4.5` | Video screens: four places, checkpoints | `contract` · `rubric:R8` |
| `A4.6` | No decorative motion | `rubric:R7` |
| `A4.7` | Facts carry a verified picture | `rubric:R5` |
| `A4.8` | Physical realism in simulations | `rubric:R8` |
| `A4.9` | Rule animations step by step | `rubric:R2` |
| `A4.10` | Taught English is the largest text | `check:type_audit` · `rubric:R7` |
| `A4.11` | Type floor | `check:type_audit` |
| `A4.12` | Meaning pictures large enough | `rubric:R7` |
| `A4.13` | Fixed slide number | `tool:lesson-frame` |
| `A4.14` | Spoken guide line and one task line | `check:instruction_lint T1` · `check:instruction_lint G1` |
| `A4.15` | Contrast, 44 px targets, keyboard, names | `check:a11y_audit` · `rubric:R9` |
| `A5.1` | Hint first, answer after two misses | `tool:lesson-engine` · `check:contract_check C11` · `check:instruction_lint Q5` |
| `A5.2` | Branching around 80 % success | `tool:lesson-engine` · `rubric:R1` |
| `A5.3` | Mastery check: no hints, every objective, remedial loop | `contract` · `check:contract_check C12` · `check:contract_check C13` · `check:instruction_lint Q6` · `rubric:R1` |
| `A5.4` | Recycling and a fluency round | `rubric:R1` |
| `A6.1` | No scores or counters during the lesson | `tool:lesson-engine` · `rubric:R7` |
| `A6.2` | Varied praise gestures | `tool:guide-spark` |
| `A6.3` | Celebration only after mastery | `tool:lesson-engine` · `check:spark_audit` |
| `A6.4` | Detailed results go to the teacher | `check:report_map` |
| `A6.5` | Teacher report in the LMS | `check:scorm_bridge_test` · `check:report_map` |
| `A7.1` | One generated teacher voice | `check:media_check` · `plan` |
| `A7.2` | Noro, borderless, one job at a time | `tool:guide-spark` · `check:spark_audit` |
| `A7.3` | Model audio and replay for every target | `check:media_check` · `rubric:R9` |
| `A7.4` | Warm teacher wording | `rubric:R6` |
| `A7.5` | One language per lesson | `check:instruction_lint L1` · `check:instruction_lint L2` |
| `A8.T` | Task line, guide line, feedback, title, buttons | `check:instruction_lint T1` · `check:instruction_lint H1` · `check:instruction_lint G2` · `check:instruction_lint Q8` |
| `A8.1` | One word for one thing | `rubric:R6` |
| `A8.2` | No ALL CAPS or quotes for emphasis | `check:instruction_lint T6` · `check:instruction_lint G4` · `check:instruction_lint Q12` |
| `A8.3` | Progress as filling slots | `tool:lesson-kit` |
| `A8.4` | Instructions stay short | `check:instruction_lint T2` · `check:instruction_lint G2` |
| `A9.1` | One problem in the stem | `check:instruction_lint Q10` · `rubric:R4` |
| `A9.2` | Two to four options | `check:instruction_lint Q2` |
| `A9.3` | Options look alike | `check:instruction_lint Q3` · `check:instruction_lint Q4` · `check:instruction_lint Q9` · `check:instruction_lint Q11` |
| `A9.4` | Distractors are real, tagged errors | `check:contract_check C10` · `rubric:R4` |
| `A9.5` | Shuffled, no answer streaks | `tool:lesson-kit` |
| `A9.6` | A hint per wrong option, never the answer | `check:contract_check C11` · `check:instruction_lint Q5` · `check:instruction_lint Q7` · `rubric:R3` |
| `A9.7` | No hints in the final checks | `check:contract_check C12` · `check:instruction_lint Q6` |
| `B1.1` | Meaning, sound, form, use | `rubric:R2` |
| `B1.2` | Contrasting cases with a CCQ each | `rubric:R2` |
| `B1.3` | Say the marker sentence | `tool:speech-engine` · `rubric:R2` |
| `B1.4` | The learner builds the rule | `rubric:R2` |
| `B1.5` | Practice order | `rubric:R1` |
| `B1.6` | HOTS with real errors | `rubric:R4` |
| `B2.1` | Follow the vocabulary author spec | `plan` |
| `B2.2` | After the lead-in, 3–5 words, two tiers | `plan` · `rubric:R1` |
| `B2.3` | One card, four gated beats | `rubric:R8` |
| `B2.4` | One Noro; short-clip peaks | `check:spark_audit` · `rubric:R9` |
| `B2.5` | The book's word list, recycled | `rubric:R5` |
| `B3.1` | Reading in AjyalReader, silent first | `tool:reading-stage` · `contract` |
| `B3.2` | Before reading | `plan` |
| `B3.3` | Task before text, gist then detail | `rubric:R2` |
| `B3.4` | After reading: response and reuse | `rubric:R8` |
| `B3.5` | Questions follow the text order | `rubric:R1` |
| `B4.1` | Before listening | `plan` |
| `B4.2` | Task before audio, learner replays | `rubric:R2` |
| `B4.3` | Transcript and sound features after | `rubric:R8` |
| `B4.4` | Test understanding, follow audio order | `rubric:R1` |
| `B5.1` | Speaking task cycle | `rubric:R8` |
| `B5.2` | Fluency first, accuracy after | `rubric:R3` |
| `B5.3` | Sound shape compared and self-checked | `tool:speech-engine` |
| `B5.4` | Recordings stay on the device | `tool:speech-engine` |
| `B6.1` | Model, notice, guided, independent | `rubric:R8` |
| `B6.2` | Success criteria and self-check | `rubric:R3` |
| `B6.3` | Sentence before paragraph for young learners | `rubric:R6` |
| `B6.4` | Auto-check closed items only | `tool:writing-workshop` |
| `B7.1` | Systematic phonics order | `rubric:R2` |
| `B7.2` | Model audio and mouth shape per sound | `rubric:R8` |
| `B7.3` | Minimal pairs for Arabic speakers | `rubric:R4` |
| `B7.4` | Tricky words apart | `rubric:R8` |
| `G.1` | Composed from the toolbox, never a cloned shell | `check:sync_shared` · `check:gate_audit` · `check:token_check` · `rubric:R8` |
| `G.2` | Noro guides; real audiences for tasks | `rubric:R8` |
| `G.3` | Grounded 3D scenes with a decision | `tool:sim-board` · `rubric:R8` |
| `G.4` | AjyalReader for every model text | `tool:reading-stage` · `rubric:R5` |
| `G.5` | Arabic writing ladder | `tool:arabic-writing` |
| `G.6` | Writing Workshop feedback codes and gates | `tool:writing-workshop` |
| `G.7` | Factual video standard | `rubric:R8` · `approval` |
| `G.8` | Cultural screening of every asset | `plan` · `rubric:R10` |
| `G.9` | Target words vs quiet blockers | `tool:reading-stage` · `plan` |
| `G.10` | One step per task line on multi-step screens | `check:instruction_lint T4` · `rubric:R7` |
| `G.11` | Drag first, tap fallback, keep correct on retry | `rubric:R9` |
| `G.12` | Directed CCQ ladder, misconception-locked hints | `plan` · `check:contract_check C10` · `check:contract_check C11` · `rubric:R2` · `rubric:R3` |
