# Review — Exploring Modern Lifestyles (`eb11-u1-l2-reading`)

> Stage 5 of the `lesson-authoring` skill. Written by a reviewer who did not build the lesson (a different model,
> or a fresh session). Every score has quoted evidence: the screen id and the words on it. A score without
> evidence counts as 1. Score with `.agents/skills/lesson-authoring/references/rubric.md` (levels, floor, caps),
> following `references/review-method.md`; `references/examples.md` shows each item done well and badly.

| | |
|---|---|
| Reviewer (model and session) | Claude Opus 5.5, fresh subagent session with no memory of the build |
| Builder (model and session) | Claude Opus 5.5 (Claude Code session) |
| Commit reviewed | 9d7d25e |
| Date | 2026-12-22 |

Read, in this order: `review-method.md`, `rubric.md`, `examples.md`, `PEDAGOGY.md`, the brief
(`knowledge/curriculum/briefs/eb11-u1-l2-reading.md`), `PLAN.md`, `source/book.md`, `source/workbook.md`,
`VOICE_SCRIPT.md`, `voice_lines.json`, `res/js/lesson-data.js`, `res/js/lesson-player.js`, `res/css/lesson.css`,
`res/index.html` (and, to see what the core screens do, the gate / reteach / second-check part of the shared
`res/js/lesson-engine.js` and the answer handling of `res/js/ajyal-reader.js`). No commit messages, changelog entries
or build notes were read. Every picture in `res/assets/` was looked at. **Audio was not heard:** it is judged from the
transcripts in `voice_lines.json` and `VOICE_SCRIPT.md` only.

## 1. Check results

Both run from the repository root with `PYTHONIOENCODING=utf-8` and `PYTHONUTF8=1`.

| Check | Command | Result |
|---|---|---|
| Shared files | `python scripts/sync_shared.py --check` | `checked 111 lesson copies: 9 out of date — run python scripts/sync_shared.py` (exit 1). The nine lines are all in other lessons: `ew5-u3-reading`, `ew5-u3-writing`, `qd-v-527-bridge` × `js/scorm.js: v2.0.1 differs from source v2.0.1`, `js/lesson-kit.js: v1.0.0 differs from source v1.0.0`, `css/lesson-kit.css: v1.0.0 differs from source v1.0.0`. None is in `eb11-u1-l2-reading`. **Local-only artefact, verified:** `git ls-files --eol` shows `i/lf w/crlf` for the three sources (`.agents/skills/lab-module-skill/scripts/scorm.js`, `assets/lesson-kit/lesson-kit.js`, `assets/lesson-kit/lesson-kit.css`): git stores LF, this Windows checkout has CRLF. With the CRs removed, each source is identical to the copies reported. Sets no cap. |
| Lesson check | `python scripts/lesson_check.py subjects/english/lessons/eb11-u1-l2-reading --browser --out <scratch file outside the repo>` | Layers: `contract 0 / 0`, `functional 0 / 2`, `instructional 0 / 0`, `editorial 0 / 0`, `accessibility 0 / 3` (errors / warnings). Result line: `0 errors, 5 warnings — full list in C:/Users/Mahmoud/AppData/Local/Temp/claude/s/940659866816/scratchpad/review-checks.md`. Warnings: `media` ffprobe not found, so timings were not compared with the recordings · `media` reaches the outside host cdn.jsdelivr.net (allowed; make sure the screen still works without it) · `reading comfort` COMFORT scr_card_processed [["line-height 1.20", "Start with a p sound, a puff of air, not"]] · `reading comfort` COMFORT scr_jre_build [["line-height 1.25", "The text shows that teenagers who sleep "]] · `screen gate` webkit - webkit engine not available here. Passed line includes `access: 0 problems`, `type and reading: 0 problems`, `screen gate: 0 problems`, `fidelity: 74 reading lines against source/book.md and source/workbook.md`. **No errors, so no caps.** |
| Screens looked at | portal, lead-in, vocabulary card, discovery ladder, core skill, final check, finale | All 32 screens of the queue plus `boost_tfng_a`, the gate, reteach and second check, walked in Chromium (Playwright) at 1366 × 768 with `?test=1`; one wrong answer then the right one on every practice item; final check passed once with only `scr_fc1` wrong, and failed once (`scr_fc1`, `scr_fc4`, `scr_fc5`, `scr_fc9` wrong) to take the reteach → second check → finale path. Saved in `review-shots/`: `portal.png`, `scr_hook.png`, `scr_hook_two_misses.png`, `scr_card_wellbeing_beat2.png`, `scr_card_wellbeing_flipped.png`, `scr_gist_hint.png`, `scr_read_p1_evidence.png`, `scr_read_p2_fact_thumbnail.png`, `scr_ladder_function_breadcrumb.png`, `scr_ladder_function_rule.png`, `scr_ladder_tfng_anchor_lit.png`, `scr_ladder_tfng_bridge.png`, `scr_ladder_tfng_rule.png`, `scr_tfng_hint.png`, `boost_tfng_a.png`, `scr_jre_build_done.png`, `scr_jre_talk_record.png`, `scr_value.png`, `scr_value_coffee.png`, `scr_fc3_final_check_type.png`, `scr_fc4_final_check.png`, `scr_mastery_gate_pass_with_O1_missed.png`, `scr_mastery_remedial.png`, `scr_mastery_recheck.png`, `scr_finale_mastered.png`, `scr_finale_not_yet.png`. |

## 2. Rubric

| Item | Score (1–4) | Floor | Cap from a check (if any) | Evidence (screen id — "words on it") | Fix needed |
|---|---|---|---|---|---|
| R1 Alignment: objectives, items and final check | **2** | 3 | none | Every graded item has one objective and each objective is practised before its check (map in §2.1). Weakest: `scr_fc3` checks O2 by **typing** — "Teenagers who slept fewer than ___ hours per night…" (→ *seven*) — while O2 was only ever practised by choosing and tapping (`scr_read_p1`, `scr_read_p2`, `scr_review`), and with no text on screen. `scr_fc4` / `scr_fc5` check O3 with no text and no "Tap the line that decides it", the form practised in `scr_tfng`. The gate passes a learner who misses O1's only item: `scr_mastery_gate` "Fantastic Mastery! You showed every skill of today", then `scr_finale` "✓ I can say what a part of an article is mainly about." | Yes, §2.2 F1–F3 |
| R2 Discovery logic (ladders) | **2** | 3 | — | `scr_ladder_function`: lf1 "Is cycling to school a competitive sport?" → lf2 "The sentence before says exercise does not have to be…" → lf3 "The words such as tell us the activities are…" → lf4 "So the writer mentions them to show that…". lf1 and lf2 give the same fact (crumbs "Cycling to school is not a sport." / "Exercise does not have to be sport."): swapped or with lf1 skipped, nothing is lost. lf2 is a find-the-words question whose answer line "This doesn’t necessarily mean competitive sport." is already lit in amber. `scr_ladder_tfng`: the line is lit before the learner answers on lt1 and lt2, and nothing is lit on lt3 "Find the line about boys and girls. Is there one?", which gives away "There is none". | Yes, §2.2 F4–F5 |
| R3 Feedback and hints | **2** | 3 | none | Most hints name their own mistake and ask, e.g. `scr_read_p2` d2a *Processed foods, sugar and caffeine drinks* (`ERR_REF_WRONG_LIST`) "Those foods are in the sentence before. Which list comes just before all of which?"; `scr_context_words` v2 *Measured very carefully* (`ERR_FALSE_FRIEND_ESTIMATE`) "Read but before it: important, but… Is sleep given enough value?". The final check has none ("Answer saved. Tap Continue when you are ready."). Weakest: `scr_card_sedentary` boundary "Sami rests for ten minutes after football. Is his lifestyle sedentary?" (No · Yes), *Yes* (`ERR_VOCAB_ONE_REST`) → "Sedentary describes a habit of sitting, not one short rest. …": it states the rule that alone decides a two-option item, so it gives the answer. Same on `scr_ladder_tfng` lt4 (Not Given · False), *False* → "… An opposite line would make it false." | Yes, §2.2 F6 |
| R4 Distractors (real misconceptions) | **2** | 3 | none | `scr_fc1` "Which sentence best sums up part 3?": ✔ "Caring for the mind, friends and what we take in protects emotional health." (75 characters) · "Yoga is the best way for teenagers to reduce stress and feel calm." (`ERR_EXAMPLE_AS_MAIN`, 66) · "Every school should teach mindfulness lessons to all of its students." (`ERR_OVER_INFERENCE`, 69) · "Talking to friends online is just as good as meeting them face to face." (`ERR_SUMMARY_DISTORT`, 71). The distractors are real reading errors, but the key is the longest. That is so in 15 of the 27 choose items, most clearly `scr_context_words` v3 "Able to be noticed and counted" (30) against "Very large in size" (18) and "Too small to notice" (19). `scr_gist` g2 "Why teens should read Sleep Medicine" is an option no learner would choose. | Yes, §2.2 F7–F9 |
| R5 Fidelity to the book; Workbook isolation | **3** | 3 | — | The article is the book's, letter by letter: `lesson-data.js` S.p1s1–p3s6 = `source/book.md` pp. 21–22 (`fidelity: 74 reading lines` passed). `scr_ladder_tfng` "The book’s first statement, done for you — Teenagers are advised to exercise daily, even if only for a short time. False." Workbook line (PLAN §6): "None of their sentences, names or situations is used: … the Mona, Omar and Salma situations (this lesson uses Ali, Karim, Sami and Youssef)." `scr_finale` "Next practice: Open Performance Tasks and Assessments Lesson 2, pages 4 and 5." Not 4: pp. 23–25 are not in `source/book.md`, so the p. 23 statements, the p. 24 definitions and the p. 25 question are judged from the plan's labels only. See the note in §2.1. | No (recommended: §2.2 R-a) |
| R6 Language level | **2** | 3 | none | Judged against B1+ (brief, assumed). Task lines fit the level and are short imperatives: `scr_ladder_tfng` "Answer each question to build the rule."; `scr_infer` "Choose what the last sentence of part 3 suggests." The tone is warm: `scr_value` "Think again: the text warns about high-caffeine drinks, and coffee cannot replace sleep." Weakest: some things have two names. The part of the text the learner taps is a *sentence* in `scr_read_p1` "Tap the sentence that names three activities that count." but a *line* in its guide line "tap the line in the text" and in `scr_tfng` "Tap the line that decides it.", where the same panel says "Tap the proving sentence directly on the page to the left." The practice book is "Performance Tasks and Assessments" on `scr_finale` and "your Workbook" on `scr_mastery_recheck`, and this course has no Workbook. | Yes, §2.2 F10–F11 |
| R7 Screen clarity and load | **2** | 3 | none | Most screens hold one question and one action, e.g. `scr_who_purpose` "Choose why the writer mentions the study." with three options, and there are no counters. Weakest: `scr_ladder_tfng` after the lock. "The rule" plus "The book’s first statement, done for you" overflow the card: 649 px of content in a 538 px body, the title scrolls out of view and the example's answer "False. Health experts recommend…" falls below the fold (`review-shots/scr_ladder_tfng_rule.png`). On `scr_read_p2` and `scr_tfng`, `fact_sleep_clock.svg` is a 186 × 122 px thumbnail beside the passage. Its labels ("fewer than 7", "8–10", "more anxiety and depression") show at about 4–8 px (`scr_read_p2_fact_thumbnail.png`, `A4.12`). | Yes, §2.2 F12–F13 |
| R8 Variety and fit of tools | **3** | 3 | — | Plan §5 tools match the screens, and each fits its content. `scr_card_*` `vocab_flip` follows the four B2.3 beats (meaning → three sound squares → listen 3× and record → flip). `scr_jre_build` is a tile builder where order is the skill ("Build the answer: claim, reason, evidence."). `scr_jre_talk` has the learner choose a habit, a reason and a line, then answer "Your classmate thinks exercise matters more." (G.2). All text work is in AjyalReader (G.4). The strands are followed: before → while → after (B3) and model → language bank → controlled → purposeful (B5). Not cloned: at most 51 of 477 lines match any other lesson's `lesson-player.js`. Not 4: 16 of 32 learner screens are pure choose items, and beat 2 of the cards takes any tap as the choice. | No |
| R9 Accessibility | **2** | 3 | none (`access: 0 problems`) | Level 3 lines hold. The browser check reports `access: 0 problems` and `type and reading: 0 problems`. Every key word has its own clip (`word_wellbeing` … `word_processed_food`), each part has a passage clip with word timings, and there are model clips (`model_sedentary`, `speak_jre_1–3`). Build tiles are tap-first ("Tap the tiles in order…"). Weakest: the fact picture on `scr_read_p2` and `scr_tfng` puts English the learner must read at about 4–8 px. The SVG's 30-unit labels are drawn at 0.145 scale, far below the 18–24 px floor (`A4.11`). The type audit cannot see text inside a picture. Also `scr_card_sedentary` imageAlt says "with a phone", but the picture shows a games controller and a TV. | Yes, §2.2 F13 (same fix as R7) |
| R10 Cultural fit | **4** | 3 | — | The `VOICE_SCRIPT.md` "Pictures" table logs all 16 pictures with a G.8 line ("only men and boys, in modest clothes; no pigs, no alcohol, no brand names"); I checked each one. `scr_card_wellbeing` "Look at Ali with his family by the Nile": a father and two sons on the corniche. `scr_value` "It is 1 a.m., and you have a test tomorrow. Your friend messages: “One more episode?”": the values task comes from the text's sleep and screen lines, with responses tied to the text. The names Ali, Karim, Sami and Youssef and the Egyptian settings are familiar. Closest to the line: `card_mindfulness.jpg` (a boy with eyes closed and a hand on his chest). It passes: no yoga or meditation pose and no religious symbol, and the text's *yoga* is never pictured. | No |

### 2.1 Evidence in detail

**R1, the objective map** (`lesson-data.js` `objectives`, practice → final check):

| Objective | Practised in | Checked in | Same form? |
|---|---|---|---|
| O1 main idea | `scr_gist` g1–g3 "What is part 1 mainly about?", `scr_summary_p1` "Which sentence sums up part 1 best?" | `scr_fc1` "Which sentence best sums up part 3?" | yes (choose) |
| O2 detail and reference | `scr_read_p1` d1b "what does This refer to?", d1a/d2b tap evidence, `scr_read_p2` d2a, `scr_review` (all choose or tap, text open) | `scr_fc2` "What can take many forms?" (choose) · `scr_fc3` type *seven* | `scr_fc2` yes · **`scr_fc3` no**: typing a recalled number, never practised, text hidden |
| O3 T/F/NG and the line | `scr_ladder_tfng`, `scr_tfng`: choose, then "Tap the line that decides it.", text open | `scr_fc4` "Ten minutes of mindfulness a day lowers stress hormones within one week.", `scr_fc5` "Teenagers who eat processed foods sleep fewer hours." | **partly**: the decision from memory, the line never asked |
| O4 writer's purpose, inference | `scr_ladder_function`, `scr_who_purpose`, `scr_infer` | `scr_fc6` "Why does the writer list meditation, slow breathing exercises, yoga and sitting quietly?" | yes |
| O5 seven words | `scr_card_*`, `scr_context_words` v1–v3, `scr_type_sedentary` (type) | `scr_fc7` type *nutritionist*, `scr_fc8` *underestimated* | yes |
| O6 JRE | `scr_jre_build` (build), `scr_speak_jre`, `scr_jre_talk` | `scr_fc9` build | yes |
| A1 | `scr_value` | — (affective) | — |

The final check mixes choose, type and build, has one try and no hints (`A5.3`). The gate is `passThreshold: 8` of 9
with no per-objective floor, although the approved plan says "pass mark 80 % and every objective at least half
right". Walked: only `scr_fc1` wrong gives 8/9 and "Fantastic Mastery! You showed every skill of today — tap
Continue for your celebration!". There is then no reteach for O1, and the finale ticks O1 (`scr_finale_mastered.png`).
The reteach `scr_mastery_remedial` "Six reading keys" shows all six keys whatever was missed and ends in a button,
not a micro-question. The plan said "One short reteach step per missed objective … ending in one micro-question". The
second check does target only the missed objectives (walked: O1, O3, O6).

**R2, the vocabulary mini-ladders hold:** `scr_card_processed` meaning_anchor "Which food has been changed in a
factory?" → boundary "Is a fresh tomato processed food?". The learner commits before every reveal, and the rule comes
after the lock on both ladders.

**R3, audio:** only 16 of the 64 practice hints have a clip of their own (the cards and ladders). The other 48 (core
mcq, reader and check screens) play the shared `try_again_clue`, so the spoken hint is not the written hint (`G.12`).
That keeps R3 below 4 even when F6 is done.

**R4, more items:** the key is also the longest in `scr_summary_p1`, `scr_read_p1` d1b and d1c, `scr_read_p2` d2a
(50 vs 35 / 42), `scr_tfng` tfng2, `scr_context_words` v1 (42 vs 32 / 30), `scr_fc6` (tie), `scr_fc8` (tie), and the
recheck items for O1, O2, O5 and O6. Recheck O2's key "quality time with friends and family" is copied word for word
from its stem. `scr_fc2` "common education" and "specialist wellness programs" come from p3s1, which is not on the
final-check screen. Without the text they read as random, and both share `ERR_REF_FAR`. Every distractor carries a
misconception code. The reading-skill codes are new (PLAN §4: "the error bank has no reading-skill codes"), not L1
transfer.

**R5, note for the supervisor (must be confirmed before delivery even though R5 is at the floor):** the card
definitions are, nearly word for word, answer lines in `source/workbook.md` (*Performance Tasks and Assessments*
pp. 4–7):
- `scr_card_wellbeing` "a state of being comfortable, healthy and happy" against "A state of being healthy,
  comfortable, and happy."
- `scr_card_mindfulness` "paying careful attention to the present moment" against "Paying careful attention to the
  present moment is mindfulness."

If SB p. 24 prints these same definitions, this is the book's content and is fine. If it does not, the cards pre-teach
assessment answers (`A2.2`, which would make R5 a 1). `source/book.md` stops at p. 22, so the repository cannot settle
this. The plan's 80 % bar for the WHO figure on screen 11 (`A4.7`, PLAN §5 and §6) was not built: `scr_who_purpose`
has no picture.

**R6, also:** `scr_card_*` badge "Key Word 1" over the title "New word 1". `scr_mastery_remedial` button "✓ I Reviewed
All 6 Keys — Ready to Check Again!" (Title Case, "!", nine words) while its task line says "tap the ready button".
`scr_mastery_gate` "You showed every skill of today", while its clip `gate_pass` says "Well done. You showed every
reading skill. Tap Continue." These are the engine's default strings; the lesson did not set its own `text`.

**R7, also:** on `scr_ladder_tfng` the whole 19-sentence article sits in a 358 px scroll box (`lad-text` 1911 / 358);
it does scroll the lit line into view. After two misses on `scr_hook`, the hint box is clipped at the bottom edge
(`scr_hook_two_misses.png`).

### 2.2 Fixes (items under 3)

| # | Item | Screen | What is wrong | What to do | Rule |
|---|---|---|---|---|---|
| F1 | R1 | `scr_fc3` | O2 is checked by typing a recalled number; O2 was never practised by typing, and the text is hidden. | Make it a choose item like O2's practice (e.g. "Teenagers who slept fewer than ___ hours…" seven / eight / ten with `ERR_DETAIL_SWAP`), **or** add an O2 typing item to `scr_read_p2` and show part 2 beside `scr_fc3`. | `A5.3`, `B3.3`, R1 *form* |
| F2 | R1 | `scr_fc4`, `scr_fc5` | O3 ("…and show the line that decides it") is checked without the text and without the line. | Show the article in the final check for the T/F/NG items (reader or a text panel, no hints), and after `scr_fc4` (False) ask "Tap the line that decides it" as in `scr_tfng`. If that is not wanted, drop "and show the line" from O3 and from the finale's can-do list. | `A5.3`, `B3.3`, `A1.3` |
| F3 | R1 | `scr_mastery_gate`, `scr_finale` | 8 of 9 passes even when O1's only item is wrong; "You showed every skill" and "✓ I can say what a part of an article is mainly about." are then untrue. | Build the plan's rule: pass = 8 of 9 **and** every objective at least half right; otherwise reteach and second check on the missed objectives. Tick only mastered objectives on the finale. (Optional, plan: reteach keys only for missed objectives, each ending in one micro-question.) | `A5.3`, `A6.3`, PLAN §5 #22–23 |
| F4 | R2 | `scr_ladder_function` | lf1 and lf2 carry the same fact and can be swapped or lf1 skipped; lf2's answer line p1s2 is lit before the learner answers. | Give the anchor a fact the contrast needs, e.g. lf1 "What do experts say teenagers need every day?" (60 minutes of activity · a competitive sport, evidence p1s1), then lf2 "Does that have to be sport?" breaks the *exercise = sport* belief. Light p1s2 only after lf2 is answered, as the evidence. | `G.12` chain test, `A4.2` |
| F5 | R2 | `scr_ladder_tfng` | The answer line is lit before lt1 and lt2 are answered, and an empty highlight on lt3 gives away "There is none". | Light `evidenceId` only after the right answer (or on a "Show me the line" tap after a miss), the same on every rung, so the learner searches on lt3 as on lt1–lt2. | `A4.2`, `G.12` |
| F6 | R3 | `scr_card_sedentary`, `scr_ladder_tfng` | Hints state the deciding rule of a two-option item: "Sedentary describes a habit of sitting, not one short rest." and "An opposite line would make it false." | Point at the evidence instead, e.g. "Think of Karim on the sofa all day. Is Sami's day like Karim's?" and "What did you find when you searched for boys or girls?". Re-record `hint_sedentary_boundary` and `hint_lt4` word for word. | `A5.1`, `A9.6`, `G.12` |
| F7 | R4 | `scr_fc1`, `scr_summary_p1`, `scr_read_p1` d1b and d1c, `scr_read_p2` d2a, `scr_tfng` tfng2, `scr_context_words` v1 and v3, `scr_fc6`, `scr_fc8`, recheck O1, O2, O5, O6 | The right answer is the longest (or tied), so length gives it away. | Even out the lengths: shorten the key or lengthen the distractors, e.g. v3 "Able to be counted" against "Very large in size" and "Too small to notice"; `scr_fc1` key "Caring for mind, friends and what we take in helps us." Recheck O2: do not copy the key from the stem. | `A9.3` |
| F8 | R4 | `scr_gist` g2 | "Why teens should read Sleep Medicine" is not an error any learner makes. | Replace it with a plausible too-narrow option, e.g. "How many hours teenagers should sleep" (`ERR_DETAIL_AS_MAIN`), with its own hint. | `A9.4`, `A9.1` |
| F9 | R4 | `scr_fc2` | "common education" and "specialist wellness programs" come from a sentence that is not on screen. | Show the preceding sentence (p3s1) in the stem, or replace one of them with a near noun from the stem (e.g. "deliberate attention"). Give the two a distinct code each. | `A9.4`, `A9.3` |
| F10 | R6 | `scr_read_p1`, `scr_read_p2`, `scr_tfng` (task lines, guide lines, hints, tap-evidence card) | The same thing is a *sentence* and a *line*. | Pick one word (e.g. *sentence*) for every task line, guide line, hint and the reader's tap card text, and re-record the guide lines that change (`guide_scr_read_p1`, `guide_scr_read_p2`, `guide_scr_tfng`). | `A8.1` |
| F11 | R6 | `scr_mastery_recheck`, `scr_mastery_gate`, `scr_mastery_remedial`, `scr_card_*` | Engine default strings: "your Workbook" (the course has none); "every skill of today"; button "✓ I Reviewed All 6 Keys — Ready to Check Again!" against the task line "tap the ready button"; "Key Word 1" against "New word 1". | Set each screen's `text` so it names *Performance Tasks and Assessments*, matches the recorded clips (`gate_pass`, `recheck_not_yet`), and gives a verb-first button of three words or fewer that the task line names exactly. Use one name for the cards. | `A8.1`, `A8` (buttons, task line) |
| F12 | R7 | `scr_ladder_tfng` (after the lock) | The rule plus the worked example overflow the card: the title scrolls away and the example's answer is below the fold. | Show the book's example as its own step after the rule (e.g. a "See the book's example" button that replaces the breadcrumb), so each state fits the 538 px body. | `A4.1` |
| F13 | R7, R9 | `scr_read_p2`, `scr_tfng` (`fact_sleep_clock.svg`, `fact_timeline.svg`) | The fact pictures are 186 × 122 px thumbnails, with labels at about 4–8 px. | Show each fact picture at a readable size (e.g. at least 560 px wide in the task panel when its question is asked, or tap to enlarge), with labels at least 18 px on screen. Also fix the imageAlt of `scr_card_sedentary` ("with a phone" → a games controller and a TV), or redraw the picture with a phone as planned. | `A4.12`, `A4.11`, `A4.4` |

Recommended (items at the floor): **R-a** (R5) add SB pp. 23–25 to `source/book.md` (Comprehension Check
statements, the p. 24 word list with its definitions, the p. 25 speaking question) and confirm the card definitions
are the book's, not the assessment's. Build the WHO 80 % bar the plan promised for `scr_who_purpose`. **R-b** (R3)
record a clip for each of the 48 written hints that now play `try_again_clue`. **R-c** (VOICE_SCRIPT) a person should
listen to the word-bank words the recogniser misheard (*all, than, per, pressures, endorphins*).

## 3. Verdict

- [ ] Every item at or above its floor: ready for delivery (stage 6).
- [x] Back to stage 3, with the fixes above (**round 1** of at most three, `SKILL.md` §6).

Scores: R1 2 · R2 2 · R3 2 · R4 2 · R5 3 · R6 2 · R7 2 · R8 3 · R9 2 · R10 4. Seven items are under the floor.
The fixes F1–F13 are specific and mostly small (text, option lengths, highlight timing, one layout step, the gate
rule). The biggest are F2 (text in the final check) and F3 (the per-objective pass rule). The lesson's strengths are
real: the book's text letter by letter in the reader, a sound before-while-after sequence, a well-made speaking cycle
ending in a real exchange with a classmate, and carefully screened pictures.

What still fails after three rounds, what was tried, and what is needed: — (round 1; not applicable yet)
