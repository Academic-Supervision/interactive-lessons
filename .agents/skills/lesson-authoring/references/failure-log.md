# Failure log — what models get wrong, and what stops it

Part of the [`lesson-authoring`](../SKILL.md) skill. Each row is a failure that has happened in this
repository or that any model is prone to, the sign that shows it, the guard that catches it, and what to do.
Read it before stage 3 and again before stage 5. **When you meet a new failure, add a row** (with the date
and the lesson) in the same pull request as the fix.

| # | Failure | How it shows | Guard | Do instead |
|---|---|---|---|---|
| F1 | Building before approval | HTML, data or audio exist while `PLAN.md` has no approval date | `approval` (`A1.2`), `SKILL.md` §4 | Send the plan and stop. |
| F2 | Cloning a lesson and swapping words | A new `lesson-player.js` the size of another lesson's; same screen ids and order | `rubric:R8` (`G.1`) | Start with `python scripts/new_lesson.py`; compose from the toolbox. |
| F3 | Editing a shared copy inside a lesson | `sync_shared.py --check` reports drift | `check:sync_shared` | Edit the source under `.agents/skills/…` or `subjects/<subject>/components/…`, then sync. |
| F4 | Generic or shared hints | *"Try again"*, one hint on two options, one hint clip reused across screens | `check:contract_check C11`, `check:instruction_lint Q5`, `rubric:R3` | One hint per wrong option, aimed at its misconception, with its own clip (`G.12`). |
| F5 | A hint that contradicts the target | A passive item's hint asks *who does the action?* about the subject (grammar lesson, slide 2, fixed 2026-12-15) | `rubric:R3`, plan's zero-contradiction test | Run the zero-contradiction test on every ladder row. |
| F6 | Abstract CCQs | *"What matters most here?"* for Grade 5 (`ew5-u3-grammar` `scr_warmup_ccq`) | `plan` ladder tests, `rubric:R2` | Use the four rungs; each CCQ has one concrete answer. |
| F7 | Distractors no one would choose | A wrong option of another kind (a noun among verb forms) | `check:contract_check C10`, `rubric:R4` | Take distractors from the error bank and name each code. |
| F8 | Hints in the final check | The final check helps the learner | `check:contract_check C12` | No hints, one attempt (`A5.3`). |
| F9 | An objective never checked | Objective listed, no final-check item | `check:contract_check C13`, `rubric:R1` | Map every objective to at least one final-check item in the plan. |
| F10 | Copying the Workbook | A Workbook sentence or picture on a screen | `plan`, `rubric:R5` (`A2.2`) | Read the Workbook only to avoid repeating it. |
| F11 | Unverified facts and pictures | A record, date or place with no source; an illustration of a real place | `rubric:R5` (`A2.3`, `A4.7`) | Verify, cite, and use real photographs for real places. |
| F12 | Text and audio drift | The clip says different words from the screen | `check:media_check`, `audio_timings.py` | Write once in the data, generate the clip from the same words (`G.12`). |
| F13 | Missing or unprocessed clips | `G5` findings; loud or clipped short clips | `check:media_check`, `check:spark_audit` | Record every guide line and hint; process per `.agents/rules/audio-tts-workflow.md`. |
| F14 | Small text and overflowing screens | `type_audit` sizes under the floor; `gate_audit` overflow (the writing lesson, 2026-12-20) | `check:type_audit`, `check:gate_audit` | Use the frame tokens; one idea per screen. |
| F15 | Browser speech or another voice | `speechSynthesis` in code; a second voice | `rubric:R9`, `A7.1` | Studio clips in the subject's one voice. |
| F16 | Scores or counters during the lesson | *3/5*, points, a live score bar | `tool:lesson-engine`, `rubric:R7` (`A6.1`) | Results go to the teacher report only. |
| F17 | Weakening a check to pass | A schema edit, an exception added, a test skipped | `SKILL.md` §6, `AGENTS.md` | Fix the cause; a contract change is its own pull request with approval. |
| F18 | Saying "done" without evidence | No `REVIEW.md`, no check output, red CI | `SKILL.md` §5 | Done means the checks and the review exist and pass. |
| F19 | Endless fixing | The same failure after many rounds | `SKILL.md` §6 | Three rounds, then stop and write what blocks you. |
| F20 | Merging or asking to merge on red | A merge request while a check is red or running | `AGENTS.md` (*Never merge on red*) | Wait for green; never merge yourself. |
| F21 | Reviewing your own lesson | `REVIEW.md` written by the builder's session | [`review-method.md`](./review-method.md) §1 | A different model, or a fresh session. |
| F22 | Engine words in the wrong language | English words on an Arabic lesson's core screens (finale, mastery gate) | `rubric:R6` (`A7.5`) | Known engine gap (system plan stage 4); until then, report it in `REVIEW.md`. |
| F23 | A fix recorded but not made | A doc says an asset *is replaced* while the old file is still in the lesson (`team_engineers.jpg`, found 2026-12-20) | `rubric:R10`, [`review-method.md`](./review-method.md) §4 | Review the files themselves, never the notes about them. |
| F24 | One key press acts twice | Enter in a typing box answers and also presses the button that takes the focus after the redraw, so the feedback is skipped (`tg1-u5-l1-vocabulary`, review round 3, 2026-12-22) | `rubric:R3`, `rubric:R9` | Play every typing item with Enter, not only with the button; stop the key's own action when a redraw moves the focus. |
| F25 | Every yes/no question has the same answer | All ten boundary questions answered *No*; a learner taps *No* without looking (`tg1-u5-l1-vocabulary`, review round 1, 2026-12-22) | `rubric:R4` | Count the *Yes* and *No* answers in the plan's ladder tables and balance them before sending the plan. |
