# Review — Exploring Modern Lifestyles (`eb11-u1-l2-reading`)

> Stage 5 of the `lesson-authoring` skill. Written by a reviewer who did not build the lesson (a different model,
> or a fresh session). Every score has quoted evidence: the screen id and the words on it. A score without
> evidence counts as 1. Score with `.agents/skills/lesson-authoring/references/rubric.md` (levels, floor, caps),
> following `references/review-method.md`; `references/examples.md` shows each item done well and badly.

## Round 2 (current)

| | |
|---|---|
| Reviewer (model and session) | Claude Opus 5.5, fresh subagent session with no memory of the build or of round 1's session |
| Builder (model and session) | Claude Opus 5.5 (Claude Code session) |
| Commit reviewed | 6962ef4 (working tree clean except the untracked `review-shots/`) |
| Date | 2026-12-22 |

Read, in this order: `SKILL.md`, `review-method.md`, `rubric.md`, round 1 below, `PLAN.md` (with §7, the builder's list of
round-1 changes), `source/book.md` (now with SB p. 24), `source/workbook.md`, `voice_lines.json`, `VOICE_SCRIPT.md`,
`res/js/lesson-data.js`, `res/js/lesson-player.js`, `res/css/lesson.css`, and the round-1 diff of the shared engine
(`lesson-engine.js` 1.8.0: `objectiveMin`, mcq `passage`; `lesson-engine.css` 1.1.0). PEDAGOGY `A4.1`, `A4.11`, `A4.12`,
`A5.1`, `A8.1`, `A9.1`–`A9.7`, `G.12`. **Audio was not heard.** Each changed clip was judged by comparing its script
in `voice_lines.json` with the screen text (75 text–clip pairs compared by script) and with the words speech
recognition heard in `res/js/audio-timings.js`.

### 1. Check results (round 2)

Both run from the repository root with `PYTHONIOENCODING=utf-8` and `PYTHONUTF8=1`.

| Check | Command | Result |
|---|---|---|
| Shared files | `python scripts/sync_shared.py --check` | `checked 111 lesson copies: 9 out of date` (exit 1). Same nine lines as round 1, all in `ew5-u3-reading`, `ew5-u3-writing`, `qd-v-527-bridge` (`scorm.js`, `lesson-kit.js`, `lesson-kit.css`, "v… differs from source v…" with the same version). None is in this lesson. CRLF-only local artefact, as verified in round 1. No cap. |
| Lesson check | `python scripts/lesson_check.py subjects/english/lessons/eb11-u1-l2-reading --browser --out <scratch file>` (re-run by this reviewer on 6962ef4) | `contract 0 / 0`, `functional 0 / 2`, `instructional 0 / 0`, `editorial 0 / 0`, `accessibility 0 / 3`. Result line: `0 errors, 5 warnings`. Warnings: `media` ffprobe not found · `media` reaches cdn.jsdelivr.net · `reading comfort` COMFORT scr_card_processed line-height 1.20 · `reading comfort` COMFORT scr_jre_build line-height 1.25 · `screen gate` webkit not available. Passed line includes `contract v1.5.0`, `fidelity: 74 reading lines`, `type and reading: 0 problems`, `Guide Spark 1366/1024/reduced-motion: 38 screens … problems 0, console errors 0`, `screen gate chromium desktop-1366, desktop-1024, ipad, android-tablet: 38 screens, 17 completed states`, `screen gate: 0 problems`, `access: 0 problems`. This agrees with the builder's run after the line-height change (7 − 4 = 3 accessibility warnings). **No errors, so no caps.** |
| Screens looked at | portal, lead-in, vocabulary card, discovery ladder, core skill, final check, finale | Chromium (Playwright), `?test=1`, at 1366 × 768 and 1024 × 768. Every screen's first state was checked for card overflow at both sizes (all 36 fit). Then the states round 1 changed: both ladders rung by rung (wrong, then right; highlight read from the DOM before and after each answer), the rule and example states, the sedentary card's boundary hint, every reader mcq task with a wrong answer and then the right one (hint and *Next* button visibility measured inside the task panel), the chart zoom, all ten final-check items, and four gate paths: all right (pass); only `scr_fc1` wrong (9/10, fails on `objectiveMin`) → reteach → second check passed → mastered finale; only `scr_fc2` wrong (9/10, O2 at one half) → pass; `scr_fc4`, `scr_fc4e`, `scr_fc9` wrong → reteach → second check failed → not-yet finale. For comparison, the reader-panel measurement was also run on round 1's commit (9d7d25e, exported with `git archive` to a scratch folder outside the repository). Saved in `review-shots/round2/` (75 files), e.g. `lf1_before_1366.png`, `lf1_right_lit_1366.png`, `lt1_before_1366.png`, `lt_rule_1366.png`, `lt_rule_1024.png`, `lt_example_1366.png`, `card_sedentary_boundary_hint_1366.png`, `scr_read_p2_wrong_1366.png`, `scr_read_p2_right_1366.png`, `scr_tfng_tfng2_right_1366.png`, `scr_read_p2_chart_zoom_1366.png`, `scr_fc1_1366.png` … `scr_fc9_1366.png` (and `_1024`), `gate_missfc1_1366.png`, `gate_missfc2_1366.png`, `remedial_missfc1_1366.png`, `recheck_missO3O6_recheckfail_1024.png`, `finale_missfc1_1366.png`, `finale_missO3O6_recheckfail_1024.png`. |

### 2. What each round-1 fix did

| # | Verdict | What the lesson does now (screen id — "words on it", or what was measured) |
|---|---|---|
| F1 | **Done** | `scr_fc3` is a choice with part 2 beside it: "Teenagers who slept fewer than ___ hours per night were more likely to report anxiety and depression." · "seven / eight / ten" (fixed order, numbers). It recycles `scr_review` ("Teenagers who slept fewer than seven hours a night were more likely to report…") turned round (`A5.4`). The stem is almost word for word p2s6, so it is an easy scanning item, but it is the skill O2 practised. |
| F2 | **Done**, one gap | `scr_fc4` and `scr_fc4e` show part 3, `scr_fc5` the whole article ("The article", scrolling panel, 24 px at 1366). New `scr_fc4e`: "“Ten minutes of mindfulness a day lowers stress hormones within one week.” Which sentence decides it?" · "Studies suggest that even ten minutes…" / "Mindfulness involves paying deliberate…" / "In recent years, mindfulness has moved…". O3's "show the sentence" is now checked. Two gaps: the builder's claim that every final-check item about a part of the text shows that part is not true for `scr_fc1` ("Which sentence best sums up part 3?") and `scr_fc6` ("Why does the writer list meditation, slow breathing exercises, yoga and sitting quietly?"), which have no passage. That is not a floor problem, because O1 and O4 were practised the same way without the text (`scr_summary_p1`, `scr_who_purpose`, `scr_infer`). And the second check for O3 ("Teenagers need less than six hours of sleep a night.") still has no text and no sentence step (R-e below). |
| F3 | **Done** (the optional part not done) | `scr_mastery_gate` `passThreshold: 9, objectiveMin: 0.5` (engine `objectiveShares()`). Walked: only `scr_fc1` wrong → "Almost there! Let’s look at the six reading keys together, then try one more check.", queue `scr_mastery_remedial`, `scr_mastery_recheck`, recheck items `["O1: Which sentence sums up part 2 best?"]`. Only `scr_fc2` wrong → "Well done! You showed every reading skill. Tap Continue." (O2 at 1 of 2 = one half). Three wrong and the second check failed → finale "Good work today!" with no can-do ticks and "Your teacher will help you practise the parts that need more time." The reteach still shows all six keys whatever was missed, and ends in a button, not a micro-question (PLAN §5 #23). |
| F4 | **Done** | `scr_ladder_function`: lf1 "What do experts say teenagers need every day?" (60 minutes of activity · a competitive sport) → lf2 "Does that activity have to be a competitive sport?" (No · Yes) → lf3 "The words such as tell us the activities are…" → lf4 "So the writer mentions them to show that…". Measured: no sentence lit before the answer or after the wrong one; `p1s1` lit only after the right one (`lf1_right_lit_1366.png`). |
| F5 | **Done** | `scr_ladder_tfng`: nothing lit before lt1, lt2 or lt3 is answered (measured at both sizes, `lt1_before_1366.png`, `lt3_before_1366.png`). The learner now searches the 19-sentence text on every rung alike. |
| F6 | **Done** | `scr_card_sedentary` boundary, *Yes* → "Think of Karim on the sofa all day. Is Sami’s day like Karim’s?" (`card_sedentary_boundary_hint_1366.png`). `scr_ladder_tfng` lt4, *False* → "What did you find when you searched the text for boys or girls?". Both clips were re-recorded and the recogniser heard the same words (it wrote "search" for "searched" in `hint_lt4`, most likely the joined "-ed the"; a person should listen once). |
| F7 | **Done**, with a side effect | Over 38 choose items (practice, final, boosters, second check), the key is the longest only in 7 two-option items whose two answers differ by nature ("It says the opposite" / "It agrees"; "60 minutes of activity" / "a competitive sport"), and never in a 3- or 4-option item. Round 1: 15 of 27. Two side effects: (a) the key is now the **shortest** in 17 of 38, including four of the seven final-check choose items (`scr_fc1` 61 characters against 66 / 69 / 71; `scr_fc6` "To show the forms mindfulness can take" 38 against 43 / 48 / 48; `scr_fc2`; `scr_fc4e`) and three of the five second-check items with three options (R-d); (b) the longer distractors in `scr_read_p1` d1b and d1c, `scr_read_p2` d2a and `scr_tfng` tfng2 push the hint and the *Next* button out of the reader's task panel (N2). |
| F8 | **Done** | `scr_gist` g2 "How many hours teenagers should sleep" (`ERR_DETAIL_AS_MAIN`), hint "Sleep hours are one detail. Does the part also talk about food?". |
| F9 | **Done** | `scr_fc2`: "Look at the second sentence of part 3. What can take many forms?" with part 3 beside it; "deliberate attention" (`ERR_REF_OBJECT`), "wellness programs" (`ERR_REF_FAR`), "the present moment" (`ERR_REF_NEAREST_NOUN`): one code each, and every option is now on screen. |
| F10 | **Mostly done** | Task lines, guide lines, hints, clips and the reader's card now say *sentence*: `scr_read_p1` guide "tap the sentence in the text when you are asked", `scr_tfng` "then tap the sentence that decides it", reader "👆 Tap the proving sentence directly on the page to the left.", `scr_ladder_tfng` lt3 "Find the sentence about boys and girls. Is there one?". **One left:** the second-check item for O6, "Which line is good evidence for the claim that sleep matters most?" (`recheckBank`, shown when O6 is missed; walked). |
| F11 | **Mostly done** | `scr_mastery_gate` pass / almost texts now equal their clips (`gate_pass`, `gate_remedial`, compared word for word); `scr_mastery_remedial` cue "Read the keys, then tap Check again." and button "✓ Check again"; `scr_mastery_recheck` pass / not-yet texts equal `recheck_pass` / `recheck_not_yet`; cards: badge "Vocabulary", title "Key word 1"; the finale names "Performance Tasks and Assessments". **One left:** the gate card's first line is still the engine default, "You finished every mastery check! Tap below to check your mission and unlock your next step.", under the badge "Final check" and the cue "Tap Check My Mission to see your next step." (`gate_missfc1_1366.png`). |
| F12 | **Partly done** | The example is now its own step ("See the example"), and the title stays in view. But the rule state still overflows the card: 558 / 538 px at 1366 and 557 / 537 at 1024, so the "See the example" button is cut in half by the card's bottom edge (`lt_rule_1366.png`, `lt_rule_1024.png`). The example state is 549 / 538: all its text shows, only the box's lower border is clipped (`lt_example_1366.png`). |
| F13 | **Mostly done** | Both fact charts open on tap or Enter in an overlay 1100 × 614 px at 1366 with labels readable ("fewer than 7", "8–10", "what teenagers need", "more anxiety and depression"; `scr_read_p2_chart_zoom_1366.png`), and close with Escape or "Close". The thumbnail itself is unchanged, 186 × 122 px at 1366 (139 × 91 at 1024), and nothing on screen says it opens: there is only a zoom-in mouse cursor, so a tablet shows no cue at all (R-f). `scr_card_sedentary` imageAlt now reads "A teenage boy on a sofa with a games controller in front of the TV; the clock and the night sky show the hours have passed". |
| R-a | **Partly done** | `source/book.md` now has SB p. 24's word list. The card meanings match it letter for letter: `scr_card_wellbeing` "a state of being comfortable, healthy and happy" = c.; `scr_card_sedentary` "involving little physical movement" = a.; `scr_card_mindfulness` "paying careful attention to the present moment" = b.; `scr_card_processed` is a shortened form of d. So round 1's note is settled: these are the Student Book's definitions, which the assessment book reuses, so this is not a Workbook leak. The page could not be checked independently (no other copy of it is in the repository). Pp. 23 (Comprehension Check, used in `scr_tfng` and the ladder example) and 25 (the speaking question) are still not in `source/book.md`. The WHO bar is dropped, recorded in PLAN §7. |
| R-b | **Not done** | The core mcq and reader hints still play the shared `try_again_clue` (`lesson-player.js` `questionBlock`: `if (opt.hintAudio) say(opt.hintAudio); else say('try_again_clue')`; reader tasks carry no `hintAudio`). Keeps R3 below 4 (`G.12`). |
| R-c | Open | `VOICE_SCRIPT.md` asks a person to listen to `guide_scr_jre_talk` once: the recogniser did not hear "today" ("which habit is most important for teenagers choose a habit…"). Same request here. |

Clip bookkeeping: `git diff 9d7d25e 6962ef4` shows 15 clips changed and 1 added (`guide_scr_fc4e`). PLAN §7 and
`VOICE_SCRIPT.md` say "sixteen … re-recorded, one new". The fifteen are the ones whose scripts changed in
`voice_lines.json`; the count in the documents is one too high. Every changed clip's script equals its screen text. The
only differences are typographic: "→" read as "then" (`rule_lf`), "·" read as a full stop (`rule_lt`), and "!" read as
"." (`gate_pass`, `gate_remedial`, whose clips do not say "Almost there").

### 3. Rubric (round 2)

| Item | Score (1–4) | Floor | Cap from a check (if any) | Evidence (screen id — "words on it") | Fix needed |
|---|---|---|---|---|---|
| R1 Alignment: objectives, items and final check | **3** | 3 | none | Every graded item has one objective, and each objective is practised before its check in the same form (map in §3.1). `scr_fc4e` "Which sentence decides it?" now checks the second half of O3, "show the sentence that decides it", which `scr_tfng` practised ("Tap the sentence that decides it."). The final check has one try and no hints (`scr_fc4` after an answer: "Answer saved. Tap Continue when you are ready."), and it mixes choose, type (`scr_fc7`) and build (`scr_fc9`). The gate now refuses 9/10 when O1's only item is wrong (walked). Not 4: the reteach `scr_mastery_remedial` "Six reading keys" shows all six keys whatever was missed, so it does not target the exact objective missed. | No (recommended R-e) |
| R2 Discovery logic (ladders) | **3** | 3 | — | `scr_ladder_function`: lf1 "What do experts say teenagers need every day?" → lf2 "Does that activity have to be a competitive sport?" → lf3 "The words such as tell us the activities are…" → lf4 "So the writer mentions them to show that…". lf2 cannot come first: "that activity" is the 60 minutes lf1 found. The lock needs both lf2 ("not only sport") and lf3 ("examples"). `scr_ladder_tfng`: lt3 "Find the sentence about boys and girls. Is there one?" must come before lt4 "When the text says nothing about it, the answer is…", whose hint asks what that search found. The learner now commits before every highlight (F4, F5 measured), and the rule shows after the lock. Not 4: lt1 and lt2 (same idea / opposite idea) could be swapped with little loss, and the rule is the lesson's wording, not the learner's. | No |
| R3 Feedback and hints | **3** | 3 | none | `scr_card_sedentary` boundary, *Yes* (`ERR_VOCAB_ONE_REST`) → "Think of Karim on the sofa all day. Is Sami’s day like Karim’s?". `scr_read_p2` d2a, *Processed foods, too much sugar and caffeine drinks* (`ERR_REF_WRONG_LIST`) → "Those foods are in the sentence before. Which list comes just before all of which?". `scr_tfng` tfng, *True* (`ERR_WORLD_KNOWLEDGE`) → "Does the text name Egypt or the USA? Answer from the text, not from what you think.". Every practice wrong option has its own hint, none gives the answer (round 1's two are fixed), the final check has none, and right answers confirm ("Yes. All three problems affect schoolwork."). Not 4: most spoken hints are still the shared `try_again_clue` (R-b), and on d2a the written hint is mostly hidden below the task panel's edge (N2, fixed under R7). | No |
| R4 Distractors (real misconceptions) | **3** | 3 | none | `scr_fc1` "Which sentence best sums up part 3?": ✔ "Caring for mind, friends and what we take in protects health." · "Yoga is the best way for teenagers to reduce stress and feel calm." (`ERR_EXAMPLE_AS_MAIN`: one item of the p3s2 list taken as the main idea) · "Every school should teach mindfulness lessons to all of its students." (`ERR_OVER_INFERENCE`: p3s1 stretched) · "Talking to friends online is just as good as meeting them face to face." (`ERR_SUMMARY_DISTORT`: p3s5 reversed). Real reading errors, one problem, four options, full stops on all; the key is no longer the longest in any 3- or 4-option item (F7), and `scr_gist` g2 and `scr_fc2` now offer only plausible errors (F8, F9). Not 4: the codes are the lesson's own (PLAN §4: "the error bank has no reading-skill codes"); the key is now often the shortest (R-d); and in `scr_fc4e` the key is the only option that shares "ten minutes" with the statement, a surface match. | No (recommended R-d) |
| R5 Fidelity to the book; Workbook isolation | **3** | 3 | — | The reader text is the book's, letter by letter (`fidelity: 74 reading lines` passed; S.p1s1–p3s6 = `source/book.md` pp. 21–22). SB p. 24 matches the cards word for word: `scr_card_mindfulness` "paying careful attention to the present moment" = p. 24 "b. paying careful attention to the present moment"; `scr_context_words` v2 "Not valued enough" = "f. not valued enough". Workbook line, PLAN §6: "None of their sentences, names or situations is used". The new items (`scr_fc4e`, `scr_fc3`, g2, fc2's "deliberate attention") were checked against `source/workbook.md`: none comes from it. Not 4: pp. 23 and 25 are still not in `source/book.md`, so the Comprehension Check statements in `scr_tfng` and the ladder example are judged from the plan. | No |
| R6 Language level | **2** | 3 | none | Judged against B1+ (PLAN §1). Task lines are short imperatives at the level: `scr_fc4e` "Choose the sentence that decides it."; `scr_mastery_remedial` "Read the keys, then tap Check again.". The tone is warm: `scr_mastery_recheck` "Good try. You worked hard today. Your teacher will help you practise the reading keys. Tap Continue.". *Sentence* is now used in every practice screen (F10). Weakest: two places still give one thing two names (`A8.1`). `scr_mastery_gate` has the badge "Final check" and the cue "Tap Check My Mission to see your next step.", then the card "You finished every mastery check! Tap below to check your mission and unlock your next step." The second check for O6 asks "Which line is good evidence for the claim that sleep matters most?", where the rest of the lesson says *sentence*. | Yes, §3.3 F14–F15 |
| R7 Screen clarity and load | **2** | 3 | none | All 36 first states fit the card at 1366 and 1024 (measured), there are no counters, and the hook's hint after two misses now fits (`scr_hook_two_misses_1366.png`). Weakest: (1) `scr_ladder_tfng` after the lock, "The rule" plus the "See the example" button take 558 px in a 538 px body (557 / 537 at 1024), so the button is cut in half (`lt_rule_1366.png`). (2) In the reader's task panel the feedback and the *Next* button fall below the panel's edge, with no scroll to them. `scr_read_p2` d2a after a wrong answer shows 21 % of the hint "💡 Those foods are in the sentence before…" (18 % at 1024; `scr_read_p2_wrong_1366.png`). `scr_tfng` tfng2 shows 42 %. After the right answer "Next Question →" is 0 % visible on `scr_read_p1` d1b and d1c, `scr_read_p2` d2a and `scr_tfng` tfng2, and 27 % on tf3 and `scr_context_words` v2 (`scr_read_p2_right_1366.png`, `scr_tfng_tfng2_right_1366.png`). The learner must find and scroll the inner panel to read the hint or move on. This was already so in round 1 (d2a hint 53 %, *Next* 0 %, measured on 9d7d25e) and missed then; F7's longer options made d2a and tfng2 worse. | Yes, §3.3 F16–F17 |
| R8 Variety and fit of tools | **3** | 3 | — | Unchanged from round 1, and still true. `scr_card_*` `vocab_flip` in the four B2.3 beats; `scr_jre_build` "Build the answer: claim, reason, evidence." (a tile builder where order is the skill); `scr_jre_talk` "Your classmate thinks exercise matters more. Give your view and answer them."; all text work in AjyalReader. New uses fit their content: the mcq `passage` puts the text beside a reading check (`scr_fc4e`), and the chart opens large on tap. Not 4: about half the learner screens are choose items. | No |
| R9 Accessibility | **3** | 3 | none (`access: 0 problems`) | The browser check reports `access: 0 problems` and `type and reading: 0 problems`. Every key word has its own clip, each part has a passage clip with word timings, and the model sentences have clips (`model_sedentary`, `speak_jre_1–3`). Build tiles are tap-first. The fact charts, round 1's level-2 finding, now open large on tap or Enter (keyboard: `role="button"`, `tabindex="0"`; overlay closes with Escape), with labels readable (`scr_read_p2_chart_zoom_1366.png`). The sedentary card's alt text now matches its picture. Not 4: the chart thumbnail shows no visible cue that it opens (R-f), and most hints have no spoken clip of their own (R-b). | No (recommended R-f) |
| R10 Cultural fit | **4** | 3 | — | No picture was added or changed in round 1 (`git diff` touches no file in `res/assets/`). `VOICE_SCRIPT.md` "Pictures" logs all 15 pictures and the 2 SVG charts with a G.8 line. `scr_card_wellbeing` "Look at Ali with his family by the Nile." `scr_value` "It is 1 a.m., and you have a test tomorrow. Your friend messages: “One more episode?”": the values task grows from the text's sleep and screen sentences. Closest to the line, as in round 1: `card_mindfulness.jpg` (a boy with eyes closed by a window). It passes: no yoga or meditation pose and no religious symbol. | No |

#### 3.1 Objective map (round 2)

| Objective | Practised in | Checked in | Same form? |
|---|---|---|---|
| O1 main idea | `scr_gist` g1–g3, `scr_summary_p1` (choose; the second without the text) | `scr_fc1` (choose, no text) | yes |
| O2 detail and reference | `scr_read_p1` d1a–d1c, `scr_read_p2` d2a–d2c (choose or tap, text open), `scr_review` (choose) | `scr_fc2` (choose, part 3 beside), `scr_fc3` (choose, part 2 beside) | yes |
| O3 T/F/NG and the sentence | `scr_ladder_tfng`, `scr_tfng` (choose, then tap the sentence, text open), boosters | `scr_fc4` (choose, part 3 beside), `scr_fc4e` (choose the sentence, part 3 beside), `scr_fc5` (choose, whole article beside) | yes: the sentence is chosen from its first words, not tapped, but the skill and the selection are the same |
| O4 writer's purpose, inference | `scr_ladder_function`, `scr_who_purpose`, `scr_infer` (choose, the last two without the text) | `scr_fc6` (choose, no text) | yes |
| O5 seven words | `scr_card_*`, `scr_context_words` v1–v3, `scr_type_sedentary` (type) | `scr_fc7` (type), `scr_fc8` (choose) | yes |
| O6 JRE | `scr_jre_build` (build), `scr_speak_jre`, `scr_jre_talk` | `scr_fc9` (build) | yes |
| A1 | `scr_value` | — (affective) | — |

Pass rule: 9 of 10, and each objective at least half of its own items. O1, O4 and O6 have one item each, so missing
any of them sends the learner to the reteach. Walked in four paths (§1).

#### 3.2 New problems found in round 2

- **N1** (R7) `scr_ladder_tfng` rule state overflows by 20 px (F12 above).
- **N2** (R7, also affects R3) The reader task panel hides the hint after a wrong answer and the *Next* button after a
  right one on six tasks (R7 row). It is not new (round 1's commit measures the same on d1b, d1c and d2a), but round 1
  did not report it, and F7's longer options made d2a (53 % → 21 % of the hint visible) and tfng2 (66 % → 42 %) worse.
- **N3** (R4, watch) The key is now often the shortest option (R-d).
- **N4** (R4, level-4 note) `scr_fc4e`'s key is the only option sharing "ten minutes" with the statement, and its two
  distractors share one code (`ERR_EVIDENCE_TOPIC_ONLY`). It still checks the skill, but a keyword match is enough.
- **N5** (docs) "Sixteen clips re-recorded" in PLAN §7 and `VOICE_SCRIPT.md`: git shows fifteen changed and one new.

#### 3.3 Fixes (items under 3)

| # | Item | Screen | What is wrong | What to do | Rule |
|---|---|---|---|---|---|
| F14 | R6 | `scr_mastery_gate` | The card's first line is the engine default "You finished every mastery check! Tap below to check your mission and unlock your next step.": *mastery check* beside the badge "Final check", and the line does not match the `gate_intro` clip ("You finished the final check. Tap Check My Mission to see your next step."). | Set `text.intro` on the gate, e.g. "You finished the final check." (or the clip's two sentences word for word). No new clip is needed if the words are the clip's. | `A8.1` |
| F15 | R6 | `scr_mastery_recheck` (`recheckBank` O6) | "Which line is good evidence for the claim that sleep matters most?" uses *line* for *sentence*. | "Which sentence is good evidence for the claim that sleep matters most?" (no clip plays this prompt). | `A8.1` |
| F16 | R7 | `scr_ladder_tfng` (after the lock) | The rule state is 558 px in a 538 px body (557 / 537 at 1024); "See the example" is cut in half by the card's edge. The example state is 11 px over. | Make both states fit: e.g. drop the breadcrumb once the rule shows (the rule already sums it up, as the example state does), or put "See the example" beside "🔊 Listen" inside the rule box. Check with a measure of `.screen-body` scrollHeight ≤ clientHeight at 1366 and 1024. | `A4.1` |
| F17 | R7 | `scr_read_p1` d1b, d1c; `scr_read_p2` d2a; `scr_tfng` tf3, tfng2; `scr_context_words` v2 | In the reader's task panel the hint after a wrong answer (d2a: 21 % visible at 1366, 18 % at 1024; tfng2: 42 %) and the *Next Question / Next Part* button after the right answer (0 % on d1b, d1c, d2a, tfng2; 27 % on tf3, v2) are below the panel's edge, and nothing scrolls to them. | Best: in the AjyalReader source, scroll the new feedback and then the *Next* button into view inside the task panel when they appear (`block: 'nearest'`), then `sync_shared.py`; this fixes every lesson that uses the reader. Or, in this lesson only, shorten those items so each task, its hint and *Next* fit the panel (e.g. d2a options on one line each, keeping the three lengths alike). Then re-measure the six tasks at both sizes. | `A4.1`, `A5.1` |

#### 3.4 Recommendations (items at or above the floor)

- **R-b** (R3, carried over) Record a clip for each written hint that now plays `try_again_clue` (`G.12`).
- **R-d** (R4) Even out lengths in the other direction too: in `scr_fc1`, `scr_fc6` and second-check O4 and O5 the key is
  5–10 characters shorter than every distractor (`A9.3`, "similar length"). In `scr_fc4e`, consider options that all share a
  word with the statement (e.g. three sentences that each mention *mindfulness* or *stress*), with one code each.
- **R-e** (R1) Make the O3 second-check item match the final check: show the text beside it, as `passage` now allows,
  and ask for the deciding sentence. Optionally show only the missed objectives' keys in the reteach (PLAN §5 #23).
- **R-f** (R9, R7) Give the chart thumbnails a visible cue, e.g. a small "🔍 Tap to enlarge" label on the picture, since
  touch screens show no cursor.
- **R-a** (R5, carried over) Add SB pp. 23 and 25 to `source/book.md`.
- **R-c** A person should listen once to `guide_scr_jre_talk` ("today") and `hint_lt4` ("searched").
- **N5** Correct "sixteen" to "fifteen" re-recorded clips in PLAN §7 and `VOICE_SCRIPT.md`.

### 4. Verdict (round 2)

- [ ] Every item at or above its floor: ready for delivery (stage 6).
- [x] Back to stage 3, with fixes F14–F17 (**round 2** of at most three, `SKILL.md` §6).

Scores: R1 3 · R2 3 · R3 3 · R4 3 · R5 3 · R6 2 · R7 2 · R8 3 · R9 3 · R10 4. Two items are under the floor (round 1:
seven). Round 1's fixes are real: the gate rule, the text beside the final check, the evidence item `scr_fc4e`, both
ladders and both hints are fixed. What is left is four small, specific fixes: two strings (F14, F15), one layout step
(F16) and one panel scroll (F17, best done once in the shared reader). The next review is round 3, the last; after it,
anything still failing is written here with what was tried and what is needed.

What still fails after three rounds, what was tried, and what is needed: — (round 2; not applicable yet)

---

## Round 1 (history, commit 9d7d25e)

Kept as written in round 1. Its screenshots are in `review-shots/` (top level); round 2's are in `review-shots/round2/`.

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

### 1. Check results

Both run from the repository root with `PYTHONIOENCODING=utf-8` and `PYTHONUTF8=1`.

| Check | Command | Result |
|---|---|---|
| Shared files | `python scripts/sync_shared.py --check` | `checked 111 lesson copies: 9 out of date — run python scripts/sync_shared.py` (exit 1). The nine lines are all in other lessons: `ew5-u3-reading`, `ew5-u3-writing`, `qd-v-527-bridge` × `js/scorm.js: v2.0.1 differs from source v2.0.1`, `js/lesson-kit.js: v1.0.0 differs from source v1.0.0`, `css/lesson-kit.css: v1.0.0 differs from source v1.0.0`. None is in `eb11-u1-l2-reading`. **Local-only artefact, verified:** `git ls-files --eol` shows `i/lf w/crlf` for the three sources (`.agents/skills/lab-module-skill/scripts/scorm.js`, `assets/lesson-kit/lesson-kit.js`, `assets/lesson-kit/lesson-kit.css`): git stores LF, this Windows checkout has CRLF. With the CRs removed, each source is identical to the copies reported. Sets no cap. |
| Lesson check | `python scripts/lesson_check.py subjects/english/lessons/eb11-u1-l2-reading --browser --out <scratch file outside the repo>` | Layers: `contract 0 / 0`, `functional 0 / 2`, `instructional 0 / 0`, `editorial 0 / 0`, `accessibility 0 / 3` (errors / warnings). Result line: `0 errors, 5 warnings — full list in C:/Users/Mahmoud/AppData/Local/Temp/claude/s/940659866816/scratchpad/review-checks.md`. Warnings: `media` ffprobe not found, so timings were not compared with the recordings · `media` reaches the outside host cdn.jsdelivr.net (allowed; make sure the screen still works without it) · `reading comfort` COMFORT scr_card_processed [["line-height 1.20", "Start with a p sound, a puff of air, not"]] · `reading comfort` COMFORT scr_jre_build [["line-height 1.25", "The text shows that teenagers who sleep "]] · `screen gate` webkit - webkit engine not available here. Passed line includes `access: 0 problems`, `type and reading: 0 problems`, `screen gate: 0 problems`, `fidelity: 74 reading lines against source/book.md and source/workbook.md`. **No errors, so no caps.** |
| Screens looked at | portal, lead-in, vocabulary card, discovery ladder, core skill, final check, finale | All 32 screens of the queue plus `boost_tfng_a`, the gate, reteach and second check, walked in Chromium (Playwright) at 1366 × 768 with `?test=1`; one wrong answer then the right one on every practice item; final check passed once with only `scr_fc1` wrong, and failed once (`scr_fc1`, `scr_fc4`, `scr_fc5`, `scr_fc9` wrong) to take the reteach → second check → finale path. Saved in `review-shots/`: `portal.png`, `scr_hook.png`, `scr_hook_two_misses.png`, `scr_card_wellbeing_beat2.png`, `scr_card_wellbeing_flipped.png`, `scr_gist_hint.png`, `scr_read_p1_evidence.png`, `scr_read_p2_fact_thumbnail.png`, `scr_ladder_function_breadcrumb.png`, `scr_ladder_function_rule.png`, `scr_ladder_tfng_anchor_lit.png`, `scr_ladder_tfng_bridge.png`, `scr_ladder_tfng_rule.png`, `scr_tfng_hint.png`, `boost_tfng_a.png`, `scr_jre_build_done.png`, `scr_jre_talk_record.png`, `scr_value.png`, `scr_value_coffee.png`, `scr_fc3_final_check_type.png`, `scr_fc4_final_check.png`, `scr_mastery_gate_pass_with_O1_missed.png`, `scr_mastery_remedial.png`, `scr_mastery_recheck.png`, `scr_finale_mastered.png`, `scr_finale_not_yet.png`. |

### 2. Rubric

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

#### 2.1 Evidence in detail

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

#### 2.2 Fixes (items under 3)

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

### 3. Verdict

- [ ] Every item at or above its floor: ready for delivery (stage 6).
- [x] Back to stage 3, with the fixes above (**round 1** of at most three, `SKILL.md` §6).

Scores: R1 2 · R2 2 · R3 2 · R4 2 · R5 3 · R6 2 · R7 2 · R8 3 · R9 2 · R10 4. Seven items are under the floor.
The fixes F1–F13 are specific and mostly small (text, option lengths, highlight timing, one layout step, the gate
rule). The biggest are F2 (text in the final check) and F3 (the per-objective pass rule). The lesson's strengths are
real: the book's text letter by letter in the reader, a sound before-while-after sequence, a well-made speaking cycle
ending in a real exchange with a classmate, and carefully screened pictures.

What still fails after three rounds, what was tried, and what is needed: — (round 1; not applicable yet)
