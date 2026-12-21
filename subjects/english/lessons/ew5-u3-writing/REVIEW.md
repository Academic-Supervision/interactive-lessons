# Review — The Channel Tunnel Feature (`ew5-u3-writing`)

> Stage 5 of the `lesson-authoring` skill. Written by a reviewer who did not build the lesson (a different model,
> or a fresh session). Every score has quoted evidence: the screen id and the words on it. A score without
> evidence counts as 1. Score with `.agents/skills/lesson-authoring/references/rubric.md` (levels, floor, caps),
> following `references/review-method.md`; `references/examples.md` shows each item done well and badly.

| | |
|---|---|
| Reviewer (model and session) | Claude Opus 5.5 (`claude-opus-5-5`), a fresh reviewer subagent with no memory of the build. Read only the method, rubric, examples, `PEDAGOGY.md`, `PLAN.md` and the lesson. |
| Builder (model and session) | Not read, as the method requires (§1: no build conversation, commit messages or builder notes). `PLAN.md` says the lesson was built on 2026-12-21. |
| Commit reviewed | `49390b8` (lesson folder clean) |
| Date | 2026-12-21 |

## 1. Check results

| Check | Command | Result |
|---|---|---|
| Shared files | `python scripts/sync_shared.py --check` | `checked 89 lesson copies: no drift` |
| Lesson check | `python scripts/lesson_check.py subjects/english/lessons/ew5-u3-writing --browser` | `0 errors, 17 warnings`. Contract 0/0, functional 0/15, instructional 0/0, editorial 0/1, accessibility 0/1. Warnings: 14 × `G5 [draft]` no recorded guide clip (every guide line except the reader, workshop, value and finale); `media [draft]` clip `gate_pass` missing; `F1 [deferred A2.1]` no `source/book.md`; `screen gate` WebKit not available here. **WebKit is not installed on this machine and was not installed for this review**, so Safari/iPad WebKit is unchecked; Chromium passed at desktop-1366, desktop-1024, iPad and Android tablet. **No caps are set**: every finding is a warning, not an error. |
| Screens looked at | portal, lead-in, vocabulary card, discovery ladder, core skill, final check, finale | Walked at 1366 × 768 (deviceScaleFactor 1) through `res/index.html?test=1`, served over a server that answers byte ranges so the film can seek. I visited all 18 screens. Wrong then right on every practice item: film checkpoints 1–3 (two misses on 3), audience, reader (choose and tap the evidence, then Listen and a gloss), paragraph builder (step 1 by drag with a wrong check, then by tap; step 2 with a wrong job first), choose passive, build passive (trap tile and word order), repair lab (all 3 rounds, including a needless change), red pen (wrong code and wrong fix on each of the 3 errors), workshop (plan with a wrong placement; draft with nonsense, unfilled gaps and copied model; revise with every clue, two failed tries, reveal; checklist; compare and publish), value. Final check answered on both paths: all right (gate → finale) and `scr_mast_4` wrong (gate → remedial → recheck answered wrongly → finale, not mastered). Screenshots in `/tmp/review2-shots/` (not in the repository). There is no vocabulary card or discovery ladder in this lesson (`PLAN.md` §3–4). The reader's gloss popover stood in for the card. |

Not available, and so not judged: the Pupil's Book p. 46 page (not in the repository: `A2.1` deferred, `F1`), and the 14
guide clips plus `gate_pass` (`meta.status: draft`). Where these matter, the item below says so.

## 2. Rubric

| Item | Score (1–4) | Floor | Cap from a check (if any) | Evidence (screen id — "words on it") | Fix needed |
|---|---|---|---|---|---|
| R1 Alignment: objectives, items and final check | **2** | 3 | none (contract 0 errors) | Every graded item has an objective, and each objective is practised before its final check: O1 `scr_para_architect` → `scr_mast_1`; O2 `scr_passive_build` → `scr_mast_2`; O3 `scr_red_pen` → `scr_mast_3`; O4 `scr_writing_workshop` → `scr_mast_4`. Weakest: `scr_mast_4` scores a fixed verb list, not the objective. Measured: *"The Channel Tunnel has three tunnels under the sea."* and *"Three tunnels were built under the sea."* score **wrong**, while *"Three tunnels are go under the sea."* and *"3 tunnels under the sea are."* score **right** (`validateMastType`). Also, `scr_mast_2` shows no question: its `"prompt": "Build one sentence: what happens to cars and buses?"` sits outside `item`, so only the title and tiles appear (screenshot `12_mast2`). | yes, see §2a R1 |
| R2 Discovery logic (ladders) | **2** | 3 | — | There are no ladders, by design (`PLAN.md` §4: the writing sequence). Judged on `A4.2` and `B6.1`. Good: `scr_punct_lab` shows no marks and *"a needless change is as wrong as a missed one"*, and the reader asks before any audio. Weakest: `scr_mastery_remedial` key 4 shows *"38 km / under the sea → Thirty-eight kilometres of the tunnel go under the sea."* Then `scr_mastery_recheck` asks *"Which sentence turns the note "38 km / under the sea" into a sentence?"* with that same sentence as the right option. The answer is shown before its question (`A4.2`), so the second check measures memory. Key 1 *"Paragraph 1: where, how long, how fast."* does the same for the O1 recheck *"Where it goes, how long it is, and the travel time."* | yes |
| R3 Feedback and hints | **2** | 3 | none | Good: `scr_passive_micro` *are carry* (`ERR_PASSIVE_BASE_VERB`) → *"Look at the verb after are. Is it the base form or the past participle?"*; `scr_hook_channel` vc2 *Two: …* (`ERR_FACT_TUNNEL_COUNT`) → *"Count the round tunnels in the seabed picture. Look in the middle too."* Weakest: workshop plan step. All six facts share one hint, *"Is this fact about the tunnel itself (where it goes, how long it is, how fast the trip is), or about how it works inside?"*, and that hint lists the categories that decide every placement. Also: revise clue for *shutle* / *pasages* (double-letter errors) is *"Sound out the vowels and try again."*; `scr_punct_lab` r3 *because* → *"Choose the linker that shows a result."*; `scr_red_pen` never highlights the fix after two misses (`A5.1`); `scr_audience_check` hint *"Look at the task again: how many paragraphs will you write"* points to a task that is not on the screen. | yes |
| R4 Distractors (real misconceptions) | **2** | 3 | none (C10 0 errors) | Good: `scr_passive_micro` *Cars and buses carried …* (`ERR_MISSING_BE_VERB`, error bank: zero-*be*). Weakest: `scr_model_read` t_mod_1, *"Paragraph 1: snowy roads. Paragraph 2: snowy roads again."* No learner would choose it. `scr_mast_3`: the two wrong options change the source's words (*"the undersea tunnel goes under water … every lorrie"*, *"The tunnel go smoothly under water"*), so the right answer is the only one that keeps them, a surface clue. | yes |
| R5 Fidelity to the book; Workbook isolation | **2** | 3 | — | The book page is not in the repository, so fidelity is judged from the labels (`meta.subtitle` *"Pupil's Book p. 46 • Writing a Factual Explanation"*, reader *"Writing Model • The Lærdal Tunnel"*) and `PLAN.md`. Workbook: plan *"not in the repository; none used"*; `scr_finale` *"Try the Unit 3 writing page in your Workbook."* No Workbook content seen. The facts I checked hold (50.45 km, 375 m passages, 11 TBMs, chalk marl; Seikan 53.85 / 23.3 km, sourced in `sourceNote`). Weakest: `scr_para_architect` gives a real landmark's facts with no picture. *"The Seikan Tunnel is an undersea rail tunnel in Japan."* and `PLAN.md` §6 *"Seikan Tunnel facts … no picture"* break `A4.7`. The workshop's compare step shows *"MODEL FEATURE The Channel Tunnel"* as a plain static box, not `AjyalReader` (`G.4`). | yes |
| R6 Language level | **2** | 3 | none (no L-rule error) | Good: task lines are short imperatives, e.g. `scr_para_architect` *"Drag each sentence into the right paragraph."* Weakest, judged against A2 (Grade 5): film captions *"engineers dug through a special layer of soft, waterproof rock called chalk marl. Eleven giant tunnel boring machines…"*, *"sleek high-speed passenger trains race through the two outer rail tunnels"*; `scr_value` *"Care in every calculation keeps a tunnel safe…"*, *"Clear structure helps every reader follow complex engineering safely."*; `scr_passive_micro` *"How should we explain shuttle transport inside your Channel Tunnel draft?"*; gate *"click Continue for your celebration!"* (*click*); revise clue *"the past participle (V3)"*. Two names for one thing: *mistake / error* on `scr_red_pen` (*"Hunt and fix three mistakes"* / *"Tap another highlighted error!"*); *rail tunnels* (film) vs *train tunnels* (checks); *"Paragraph 1 — Tap highlights, then edit below"* vs *"Paragraph 1: About the tunnel"*. | yes |
| R7 Screen clarity and load | **2** | 3 | none (gate_audit / type_audit 0) | Good: `scr_passive_build` has one prompt, one tile line and one action. Weakest: `scr_writing_workshop` step 3 (revise). The annotated draft and a 64-px textarea show each paragraph twice, the textarea scrolls (128 / 64 px), and a legend, a praise bar and a nudge are all on screen. Step 4 overflows (`screen-body` 566 / 549 px) and its buttons are cut at the card's edge. `scr_hook_channel` after two misses on vc3: `screen-body` 603 / 549 px, and *Keep watching* is hidden below the fold. `scr_model_read`: the passage scrolls (`ar-paper` 572 / 450 px), so the evidence sentence s6 is out of view. Task lines do not follow the step (`G.10`): `scr_punct_lab` round 3 still says *"Tap each word that needs a capital or full stop."* while the action is *"Choose the best linker…"*. The workshop keeps *"Write and check your two paragraphs."* through plan, draft, revise and publish. | yes |
| R8 Variety and fit of tools | **2** | 3 | none (no cloned shell) | Good: the tools fit the content and vary. A film with checkpoints for the real-world hook (`scr_hook_channel`, 117.6 s, within `A4.5`'s ~2 min for documentary input with checks). A reader for the model (`scr_model_read`). A drag builder where paragraph membership is the point (`scr_para_architect`). An in-place repair where capitals and stops are the point (`scr_punct_lab`). The writing cycle model → notice → guided → independent is followed. Weakest: the Writing Workshop breaks the rule written for it. `G.6` requires that *"After writing, the learner compares their text with the model on five measures"*, but step 4 shows only the six fact chips (*"✓ England & France … ✓ Service tunnel & 375 m passages"*). No word count, sentence or paragraph balance, complexity or real-English share appears; none exists in `writing-workshop.js`. | yes |
| R9 Accessibility | **2** | 3 | none (`access: 0 problems`; WebKit not run) | Good: `lesson_check --browser` *"access: 0 problems"*. `scr_para_architect` passes by drag and by tap (both tried). The reader's words light up during Listen. Weakest: target sentences have no model audio (`A7.3`). On `scr_passive_micro`, `scr_mast_1` and `scr_mast_3`, *"🔊 Hear Question"* plays only the guide clip, which is not recorded. The built, repaired and final-check sentences have no clip at all. Type floor (`A4.11`) on `scr_writing_workshop` revise at 1366 and at 1024 (fit 0.88): the learner's own English is 16 px (about 14 px drawn, floor 24), the clue card text 14 px and 12.5 px, the nudge 13.5 px, the code tags 10.5 px. The paragraph headings are 14.5 px (floor 18). | yes |
| R10 Cultural fit | **3** | 3 | none | `PLAN.md` §6 lists every asset with a screening line. I looked at the four gloss pictures (diagram, snowy road, lit caves, SOS station: no people) and at a 20-frame contact sheet of the film (map cutaways, trains, cars in a shuttle carriage; no person visible at that size). Closest to the line: the film's car-in-shuttle shots, which could show a driver. None is visible, and the plan records *"no people"*. The Lærdal photo is an empty road tunnel. The values screen (`scr_value`, *"Accuracy First"*) ties to the content, but it is a separate screen rather than arising in the task, so this is not level 4. | — |

### 2a. Fixes (every item under 3), with screen id and rule

**R1 (`A5.3`, `A1.3`, `B6.4`)**
1. `scr_mast_4`: score what O4 asks: a sentence from the note with a capital letter, a verb and a full stop. Accept any finite verb form that agrees (*has, were built, are, run, lie…*). Reject an extra base verb after *are* (*are go*) and a verb-final string (*under the sea are.*). Test the validator on at least the six sentences quoted above. Write the accepted patterns into the data so the teacher report can show why an answer passed or failed.
2. `scr_mast_2`: move `"prompt"` into `item` (or have the engine read the screen's `prompt` for `check`), so the final-check stem *"Build one sentence: what happens to cars and buses?"* is on screen.
3. `scr_mast_1`: the option *"Fast Eurostar passenger trains reach central Paris from London in 2½ hours."* is coded `ERR_OFF_TOPIC_FACT`. The workshop teaches that fact as Paragraph 1 (*"Travel time is part of the general information in Paragraph 1."*). Code it as a Paragraph 1 fact (e.g. `ERR_PARA_OVERVIEW_FACT`), so the teacher report names the right mistake.
4. `scr_para_architect` / `scr_writing_workshop` (O1 taught two ways): the Seikan job *"How the trains travel"* goes in Paragraph 2, while the workshop puts *"how fast the trip is"* in Paragraph 1. Rename the Seikan job to what the sentence does inside the tunnel (e.g. *"How deep the trains go"*), so "travel" does not mean two paragraphs.

**R2 (`A4.2`)**
5. `scr_mastery_remedial` key 4: replace the worked example *38 km / under the sea → Thirty-eight kilometres…* with a different note (e.g. *2 train tunnels / one service tunnel*). Or change `recheckBank["EW5.U3.WRIT.O4"]` to a new note, so the recheck is not answered on the screen before it. Do the same for key 1 against the O1 recheck: show the rule (*Paragraph 1 = the tunnel itself*) without the recheck's words.

**R3 (`A5.1`, `A9.6`, `B6.2`, `G.12`)**
6. `scr_writing_workshop` plan (`ew5-u3-writing-config.js` `facts[].hint`): give each fact its own hint that asks about that fact and does not list the deciding categories. For example f3: *"Does this tell us about the trip, or about what is inside the tunnel?"*; f5: *"What do the trains do inside the tunnel?"*.
7. Workshop revise clue for double-letter spelling (*shutle*, *pasages*): add a clue rule that asks about double letters (*"Say it slowly: is one letter said twice as long?"*). *"Sound out the vowels"* does not target this mistake.
8. `scr_punct_lab` r3, option *because*: replace *"Choose the linker that shows a result."* with a question that does not name the deciding rule (e.g. *"Read it aloud: does the second idea explain why there is a service tunnel?"*).
9. `scr_red_pen` (own type): after two wrong fixes on one error, mark the tried options and highlight the right one, as the engine does for `mcq` (`A5.1`).
10. `scr_audience_check`: put the task on the screen before asking (e.g. a prompt line *"Your class is making a school science magazine."*). Then the hints *"Who reads the school science magazine…"* and *"Look at the task again…"* point at evidence the learner can see.
11. `scr_writing_workshop`: show the three checklist lines on the draft step, before writing (`B6.2`), not only after revising.
12. Not mastered after the recheck: the engine plays `finale_celebrate` (*"Fantastic work. Your Channel Tunnel magazine feature is published…"*). Give the not-mastered path its own warm, non-celebrating clip (`A6.3`), and add the missing `recheck_pass` clip.

**R4 (`A9.3`, `A9.4`)**
13. `scr_model_read` t_mod_1: replace *"Paragraph 1: snowy roads. Paragraph 2: snowy roads again."* with a near miss, e.g. *"Paragraph 1: place and caves. Paragraph 2: length and safety."* (`ERR_PARA_MIXED_FACTS`).
14. `scr_mast_3`: keep the source's words in every option and change only the errors. For example *"The tunnel goes under the sea, and 35 minute are needed for lorries."* and *"the tunnel goes under the sea, and 35 minutes are needed for lorrie."*, so the right answer has no surface clue.
15. `scr_passive_micro`: the option *"… are carry through the tunnel with shuttle trains."* has two errors (base verb and *with* for *by*). Keep *by*, so the option tests one problem, the one its hint names.

**R5 (`A4.7`, `G.4`, `A2.1`)**
16. `scr_para_architect`: add a verified real photograph (or an accurate cutaway) of the Seikan Tunnel beside the sentences, with its source in `PLAN.md` §6 and a `G.8` screening line.
17. Workshop step 4: show the Channel Tunnel model with `AjyalReader` (or the shared reader's compact mode), not a static box (`G.4`).
18. Still open from the plan: put Pupil's Book p. 46 into `source/book.md` letter by letter, so the reader text and the six facts can be proved to be the book's.

**R6 (`A2.1`, `A8.1`, `A7.4`)**
19. `scr_hook_channel`: shorten the film captions to A2 (e.g. *"Engineers dug through soft rock that keeps water out. Big machines cut the tunnels."*). If the narration cannot change, make the subtitle shorter and A2-level, and gloss *chalk marl* if it stays.
20. `scr_value`: rewrite the quote and the responses at A2 (e.g. *"Careful engineers keep a tunnel safe. Careful writers keep facts clear."*).
21. `scr_passive_micro` prompt: *"Which sentence tells how cars and buses go through the tunnel?"*
22. Engine gate text `passBody`: *"tap Continue"*, not *"click Continue"*. Workshop clue: drop *"(V3)"*.
23. One word per thing: choose *mistake* everywhere on `scr_red_pen` (*"Tap another highlighted mistake"*, *"What kind of mistake is…"*), *train tunnels* in the film captions, and the same paragraph names in the revise step (*Paragraph 1: About the tunnel*, with the instruction in the task line).

**R7 (`A4.1`, `G.10`)**
24. `scr_writing_workshop` revise: show each paragraph once (an editable annotated text, or the textarea with the marks under it), give the textarea room for its text, and move *"Tap highlights, then edit below"* into the task line. Then make step 4 fit 1366 × 768 with its buttons inside the card, and check both at 1024.
25. `scr_hook_channel` checkpoint panel: after two misses it must fit with *Keep watching* visible (shorter hint, or the options in a tighter layout). Add this state to the screen gate.
26. `scr_model_read`: fit the six-sentence passage without scrolling (a smaller picture row, or the passage beside the picture), so the evidence sentence is in view when the task asks for it.
27. `scr_punct_lab` and `scr_writing_workshop`: update the task line for the active round or step (`G.10`). For example r3: *"Choose the linker that joins the two facts."*; plan: *"Sort the six facts into the two paragraphs."*; draft: *"Write two sentences in each paragraph."*; revise: *"Tap each highlight and fix it."*

**R8 (`G.6`)**
28. Workshop step 4: add the five-measure comparison with the model that `G.6` names (word count, sentence count and paragraph balance, sentence complexity and target grammar, topic coverage, real-English share), as slots or words, not percentages (`A6.1`).

**R9 (`A7.3`, `A4.11`)**
29. Record model clips for the target sentences the learner chooses or builds: `scr_passive_micro`, `scr_passive_build`, `scr_mast_2` (played after the answer), the repaired sentences of `scr_punct_lab`, `scr_red_pen`, and the Seikan sentences. Give each a replay button. Record the 14 guide clips and `gate_pass` (`G5`), so *Hear Question* is not silent.
30. `scr_writing_workshop` revise and compare: raise the learner's text to ≥ 24 px after fit, the clues, nudge and headings to ≥ 18 px, and the code tags to ≥ 14 px. Show fewer things at a time rather than shrinking (`A4.11`).
31. Run the WebKit screen gate on a machine that has it before delivery.

## 3. Verdict

- [ ] Every item at or above its floor: ready for delivery (stage 6).
- [x] Back to stage 3, with the fixes above (**round 2** of at most three, `SKILL.md` §6).

Score row: **R1 2 · R2 2 · R3 2 · R4 2 · R5 2 · R6 2 · R7 2 · R8 2 · R9 2 · R10 3.** Nine items are under the floor of 3.
The checks are green (0 errors), but they set no cap and earn no score.

What still fails after three rounds, what was tried, and what is needed: not applicable yet; this is round 2. One more
round is allowed. The fixes that need the supervisor rather than the builder are the Pupil's Book p. 46 page (fix 18),
the recorded clips (fixes 12 and 29), and a WebKit run (fix 31). The rest the builder can do from this list.
