# Review — The Channel Tunnel Feature (`ew5-u3-writing`)

> Stage 5 of the `lesson-authoring` skill. Written by a reviewer who did not build the lesson (a different model,
> or a fresh session). Every score has quoted evidence: the screen id and the words on it. A score without
> evidence counts as 1. Score with `.agents/skills/lesson-authoring/references/rubric.md` (levels, floor, caps),
> following `references/review-method.md`; `references/examples.md` shows each item done well and badly.

| | |
|---|---|
| Reviewer (model and session) | Claude Opus 5.5, fresh reviewer subagent with no memory of the build. I read only the method, rubric, examples, `PEDAGOGY.md`, `PLAN.md`, the round 2 `REVIEW.md` (as the list of fixes asked for) and the lesson with its shared engine and Writing Workshop. I did not read commit messages, CHANGELOG entries or builder notes. |
| Builder (model and session) | Not read, as the method requires (§1). |
| Commit reviewed | `a9aaddb` (lesson folder clean before this file was written) |
| Round | **3 of 3** (`SKILL.md` §6) |
| Date | 2026-12-21 |

## 1. Check results

| Check | Command | Result |
|---|---|---|
| Shared files | `python3 scripts/sync_shared.py --check` | `checked 89 lesson copies: no drift` |
| Lesson check | `CHROME=/opt/pw-browsers/chromium python3 scripts/lesson_check.py subjects/english/lessons/ew5-u3-writing --browser` | `0 errors, 20 warnings`. Contract 0/0, functional 0/18, instructional 0/0, editorial 0/1, accessibility 0/1. Warnings: 14 × `G5 [draft]` no recorded guide clip; 4 × `media [draft]` clips `finale_keep_going`, `gate_pass`, `recheck_not_yet`, `recheck_pass` missing; `F1 [deferred A2.1]` no `source/book.md`; `screen gate` WebKit not available. Passed: type and reading 0, Guide Spark 0, screen gate 0 (Chromium at desktop-1366, desktop-1024, iPad, Android tablet), access 0. **No caps are set**: every finding is a warning. |
| WebKit | — | **Not installed on this machine, and not installed for this review.** Safari/iPad WebKit is unchecked. |
| Screens looked at | portal, lead-in, a gloss card, the core skill, final check, finale | Walked at 1366 × 768 (and the workshop and film again at 1024 × 768) through `res/index.html?test=1`, served with byte ranges so the film seeks. I visited all 18 screens. Wrong then right on every practice item: film checkpoints vc1–vc3 (two misses on vc3), audience (two misses), reader (wrong choice, wrong evidence, gloss popover), paragraph builder (wrong order, wrong job; by drag, by tap and **by keyboard**), choose passive (two misses), build passive (trap tile), repair lab (needless change, then all 3 rounds, both wrong linkers), red pen (wrong code, two wrong fixes), workshop (two wrong plan placements; draft with a gap, copied model and keyboard mash; revise with every clue; checklist; compare; model and my-feature tabs), value. Final check on both paths: all right (gate → celebration finale), and `scr_mast_4` wrong (gate → four keys → recheck right; and again with the recheck wrong → warm not-mastered finale). I also tested the `scr_mast_4` scorer on 24 sentences. Screenshots: `/tmp/review3/` (not in the repository). This lesson has no vocabulary card and no discovery ladder (`PLAN.md` §3–4); the reader's gloss popover stands in for the card. |

Not available, so not judged: Pupil's Book p. 46 (not in the repository; `A2.1` deferred, `F1`), the recorded
guide and mastery clips (`meta.status: draft`), and a WebKit run. Where these matter, the item says so.

### Round 2 fixes: what I found

| Fix (round 2 §2a) | Found at `a9aaddb` |
|---|---|
| 1 `scr_mast_4` scorer | Done: five parts scored, any agreeing verb. Edge cases remain (see note under R1). |
| 2 `scr_mast_2` stem | Done: *"Build one sentence: what happens to cars and buses?"* is on screen. |
| 3, 4 Eurostar code; Seikan job | Done (`ERR_PARA_OVERVIEW_FACT`; *"How deep the trains go"*). |
| 5 remedial answered the recheck | Done: key 4 is *"2½ hours / London to Paris"*, key 1 gives the rule only. |
| 6, 7, 8 workshop plan hints, double-letter clue, *because* hint | Done. |
| 9 red pen after two misses | Done: tried options marked, *"The right fix is glowing."* |
| 10 audience task on screen | Partly: the prompt now names the magazine; the second hint still asks *"how many paragraphs will you write"*, which the screen does not say. |
| 11, 12 checklist before writing; not-mastered clips | Done in the data (*Remember:* chips; `recheck_not_yet`, `finale_keep_going`); clips not recorded. |
| 13, 14, 15 distractors | Done. |
| 16 Seikan picture | Done as a drawn cutaway, but shown as a thumbnail and with red-cross symbols (R7, R10). |
| 17 workshop model in `AjyalReader` (`G.4`) | Not done (PLAN §9 says so). |
| 18 book page | Waiting (supervisor). |
| 19 film captions at A2 | Not done. |
| 20–23 language | Done, except the film captions (*rail tunnels*). |
| 24 revise layout | Done: each paragraph once. The checklist state still overflows by 8 px (R7). |
| 25 film checkpoint fit | **Not done**: 572 / 549 px after a miss on vc3 (R7). |
| 26, 27, 28 reader fit; task lines; five measures | Done. |
| 29, 31 model clips; WebKit | Waiting. `voice_lines.json` still has no line for any target sentence (R9). |
| 30 workshop type size | Partly: learner text 24 px, clue 18 px; the praise bar, code legend and tags are still under the floor (R9). |

## 2. Rubric

| Item | Score (1–4) | Floor | Cap from a check (if any) | Evidence (screen id — "words on it") | Fix needed |
|---|---|---|---|---|---|
| R1 Alignment: objectives, items and final check | **3** | 3 | none (contract 0 errors) | Each objective is practised before its final-check item, and every graded item has one objective. O1: practice `scr_para_architect` (*"Paragraph 1: About the tunnel" / "Paragraph 2: How the tunnel works"*), final `scr_mast_1` *"Which Channel Tunnel detail belongs in Paragraph 2 (how the tunnel works)?"*. O2: practice `scr_passive_build` *"Build one sentence: what happens to lorries in the tunnel?"*, final `scr_mast_2` *"Build one sentence: what happens to cars and buses?"* (same build form, trap tile *carry* in both). O3: practice `scr_red_pen` *"Hunt and fix three mistakes"*, final `scr_mast_3` *"Which repair fixes every mistake?"*. O4: practice `scr_writing_workshop` draft, final `scr_mast_4` *"Turn this plan note into one sentence… Plan note: 3 tunnels / under the sea"*. Final check: one try, no hints (*"Answer saved. Tap Continue when you are ready."*), formats choose, build, choose, type. The recheck asks only about the missed objective. Not 4: `scr_mastery_remedial` shows all four keys whatever was missed, and O3 is practised as code-then-fix but checked as choose-a-whole-sentence. | — (note below) |
| R2 Discovery logic | **3** | 3 | — | No ladders, by design (`PLAN.md` §4, writing sequence `B6.1`). Judged on `A4.2` and `B3.3`. The learner commits before each reveal: `scr_model_read` asks *"How are the two paragraphs organised?"* while *"🔒 Read First"* keeps the audio locked, and only then does `scr_para_architect` name the two paragraphs. The workshop shows the model only at step 4, after the learner has written. The remedial no longer answers the recheck: key 4 *"2½ hours / London to Paris → The train from London to Paris takes 2½ hours."*, recheck *"Which sentence turns the note "38 km / under the sea" into a sentence?"*. Swap test on the writing chain: the paragraph builder before the reader would hand over the structure before it is noticed. Not 4: no breadcrumb of facts building. | — |
| R3 Feedback and hints | **3** | 3 | none | `scr_passive_micro` *are carry* (`ERR_PASSIVE_BASE_VERB`) → *"Look at the verb after are. Is it the base form or the past participle?"*; *carried* (`ERR_MISSING_BE_VERB`) → *"Cars and buses do not carry themselves. What helper verb comes before carried?"*. `scr_punct_lab` r3 *because* (`ERR_LINKER_CAUSE_RESULT`) → *"Read it aloud: does the second idea explain why there is a service tunnel?"*. `scr_red_pen` e3 *pasenger* (`ERR_SPELLING_DOUBLE_LETTER`) → *"Is it one person, or thousands of them? And count the s letters."*. Workshop plan, each fact its own: f3 *"Does this tell us about the trip, or about what is inside the tunnel?"*. Revise clue for *pasages*: *"Say "pasages" slowly: is one letter said twice as long?"*. Right answers say why: *"Well built! Lorries are carried: the lorries do not move by themselves."* Final check has no hints. Weakest: `scr_audience_check` second hint *"Look at the task again: how many paragraphs will you write…"*, while the screen never states a number of paragraphs. Not 4: the spoken hint is the generic `try_again_clue`, not the written hint. | — (note below) |
| R4 Distractors | **2** | 3 | none (C10 0 errors) | Good: `scr_mast_3` keeps the source's words in all options and changes only the errors (*"…35 minute are needed for lorries."* `ERR_PLURAL_AFTER_NUMBER`; *"the tunnel goes … for lorrie."* `ERR_CAPITAL_AND_SPELLING`). Weakest: the O3 second check (`recheckBank`, shown on `scr_mastery_recheck`): *"What kind of mistake is "paris" without a capital?"* with *"P — Capital / Punctuation"* / *"SP — Spelling error"* / *"G — Plural noun grammar"*. The stem names the mistake (*without a capital*), the right option repeats the word *Capital*, and no learner calls a lower-case name a *plural noun* error. Also `scr_hook_channel` vc2, right answer longest and most detailed: *"Three: two train tunnels and a service tunnel"* (45 characters) vs *"Two: one train tunnel for each direction"* (40) and *"One: a wide road tunnel for cars"* (32); vc3 the same (48 / 45 / 41). | yes |
| R5 Fidelity to the book; Workbook isolation | **3** | 3 | — | The book page is not in the repository, so, as the rubric says, I judged fidelity from the labels: `meta.subtitle` *"Pupil's Book p. 46 • Writing a Factual Explanation"*, reader *"Writing Model • The Lærdal Tunnel"*, workshop *"Sort the six facts from Pupil's Book p. 46…"*. Workbook: `PLAN.md` *"not in the repository; none used"*; `scr_finale` *"Try the Unit 3 writing page in your Workbook."* No Workbook content seen. Facts I checked hold: Lærdal 24.5 km and three caves; Channel Tunnel 50.450 km, 38 km under the sea, 11 boring machines, 375 m passages, 160 km/h, 35 minutes; Seikan 53.85 km, 23.3 km under the sea, track 240 m below the sea, two former stations as emergency exits (`sourceNote`). Real places: Lærdal photograph; Seikan cutaway for depth a camera cannot show (`A4.7` allows it). Not 4: the reader text cannot be matched letter by letter without p. 46, and the workshop model is still a static card (`G.4`). | — (note below) |
| R6 Language level and tone | **2** | 3 | none (no L-rule error) | Good, A2: `scr_para_architect` *"Drag each sentence into the right paragraph."*; `scr_value` *"Careful engineers keep a tunnel safe. Careful writers keep facts clear."* Weakest, against A2 (Grade 5): `scr_hook_channel` captions, on screen for the whole film: *"engineers dug through a special layer of soft, waterproof rock called chalk marl"*, *"Three parallel tunnels run side by side: two wide outer rail tunnels"*, *"sleek high-speed passenger trains race through the two outer rail tunnels"*, *"pumping in fresh air"*. The captions call them *rail tunnels*, every check *train tunnels* (`A8.1`). Also `scr_finale` *"Organised an explanation clearly across two purposeful paragraphs"*, *"Joined engineering facts cleanly…"*; workshop gate *"Only 0% of these words are real English words. Please write…"* (a percentage, `A6.1`, and *please*); `scr_passive_micro` feedback *"…builds clean Present Simple Passive."*; `scr_mast_1` *"paragraph two"* where every other screen says *Paragraph 2*. | yes |
| R7 Screen clarity and load | **2** | 3 | none (gate_audit / type_audit 0) | Good: `scr_model_read` now fits (549 / 549) with the evidence sentence in view; workshop plan, draft and compare fit at 1366. Weakest: `scr_hook_channel` checkpoint vc3 after one miss: `screen-body` 572 / 549 px, *Keep watching* bottom at 682 px against the card's 670 px, so it is cut. The film is drawn `object-fit: cover` in a 1204 × 338 box (3.6 : 1) from a 1280 × 720 film. The crop removes *"ENGLAND"* / *"FRANCE"* and *"50.450 km TOTAL LENGTH"* (screenshot `18_film_t14`), the labels under the three tunnels (`19_film_t56`) and most of both rail tunnels (`19_film_t95`), while vc1's hint says *"Watch the map at the start again: where does the tunnel come out on the other side?"*. `scr_writing_workshop` revise with the checklist: 557 / 549 at 1366, 558 / 547 at 1024. `scr_para_architect` step 2: the Seikan cutaway is a thumbnail of about 250 × 110 px beside the sentences, with its labels (*"23.3 km under the sea"*) at about 8–10 px (`A4.12`). | yes |
| R8 Variety and fit of tools | **2** | 3 | none (no cloned shell) | Good: each tool fits its content and they vary. A film with checkpoints for the real tunnel (117.6 s, within `A4.5`). A reader for the model. A drag builder where paragraph membership is the point. In-place repair for capitals and stops. Tiles where word order is the point. The workshop follows model → notice → guided → independent. Compare now gives the five `G.6` measures in words (*"Length · Sentences · Joining and passive · Facts · Real English words"*). Five choose screens out of 16. Weakest: the film breaks the caption rule written for it. `A4.5` says *"show captions only for the English being taught, at the type floor"*; `scr_hook_channel` shows the whole narration as a native track at about 17 px, in lines of up to 180 characters across the picture (`17_film_playing`). | yes |
| R9 Accessibility and comfort | **1** | 3 | none (`access: 0 problems`; WebKit not run) | `lesson_check --browser`: *"access: 0 problems"*. Checked by hand, `scr_para_architect` works by drag and by tap, but **not by keyboard**. A focused sentence tile (*"The Seikan Tunnel is an undersea rail tunnel in Japan."*) does nothing on Enter or Space, because the tiles and job chips answer only pointer events. The job rows are `div`s that Tab never reaches (tabIndex −1). So the screen cannot be completed without a pointer (`A4.15`: *"every control can be reached with Tab and used with Enter or Space"*). Also no target sentence has model audio (`A7.3`). `voice_lines.json` lists only guide lines, and *"🔊 Hear Question"* on `scr_passive_micro`, `scr_mast_1` and `scr_mast_3` plays an unrecorded guide clip. Type at 1366 (`A4.11`): workshop praise bar *"Content First: Great explanation!…"* 14 px (feedback floor 18); code legend 12.5 px and pills 11.5 px; step numbers 12 px (meta floor 14); magazine kicker 11.5 px; film captions about 17 px (English floor 24). | yes |
| R10 Cultural fit | **2** | 3 | none | `PLAN.md` §6 lists every asset with a screening line. I looked at the four gloss pictures, the Lærdal photo (empty road tunnel), a 24-frame contact sheet of the film (maps, cutaways, trains; cars in a shuttle from behind, no person visible) and the Seikan cutaway. Closest to the line, and over it as far as I can judge: `assets/seikan_cutaway.png` (`scr_para_architect`) marks the two emergency stations with **red crosses on white circles**, the Red Cross emblem. Learners in this community know the Red Crescent for emergency help, and `G.8` excludes *"symbols … inconsistent with Islamic culture"*. The plan's screening line notes the crosses but does not weigh them. Unsure between 3 and a lower level, I give the lower (rubric). The lesson's own `blocker_emergency.jpg` already shows a neutral alternative: a green emergency sign. | yes |

**Notes on items at 3 (not under the floor; worth doing before delivery):**
- R1, `scr_mast_4`: the scorer still rejects some correct sentences. *"There are three big train tunnels under the sea."* fails (it allows one word between *three* and *tunnels*), and so does *"The train goes under the sea in three tunnels."* (*goes* is not in the verb list). *"Three tunnels go go under the sea."* passes. This is a one-try final check, so a false *no* sends a learner to the remedial path.
- R3: `scr_audience_check` second hint. Either add the two-paragraph task to the prompt, or ask *"Who will read a list in your own notebook?"*.
- R5: put the workshop's model (step 4, *Model feature*) in `AjyalReader` compact mode (`G.4`), and add `source/book.md` from p. 46 when it arrives.
- Engine-wide, not this lesson's: the video bar shows *"Part 1 of 6"* as numbers (`A8.3`). At 1024 the Lesson Frame draws the stage at `zoom: 0.75`, so 22-px CSS text is drawn at 16.5 px. `type_audit.py` reads CSS sizes and cannot see this. This is for the supervisor to decide for all lessons.

### 2a. Fixes (every item under 3), with screen id and rule

**R4 (`A9.3`, `A9.4`)**
1. `recheckBank["EW5.U3.WRIT.O3"]` (on `scr_mastery_recheck`): the stem must not name the mistake, and the options must look alike. For example: *"Read: "The train goes to paris every day." What kind of mistake is it?"* with *"P — capitals and punctuation"* / *"SP — spelling"* / *"G — grammar"*, each with its code (`ERR_CODE_SP_FOR_P`, `ERR_CODE_G_FOR_P`). Better still, ask for the repair, as O3 is taught.
2. `scr_hook_channel` vc2 and vc3: make the right option no longer and no more detailed than the wrong ones. For example, vc2 *"Three: two for trains, one for engineers"* / *"Two: one for each direction"* … with equal detail in each; vc3 *"So engineers can reach trains quickly"* against wrong options of the same length.

**R6 (`A2.1`, `A8.1`, `A7.4`, `A6.1`)**
3. `scr_hook_channel`: the captions must be A2, and say *train tunnels*. Either drop the `.vtt` captions (see fix 10, `A4.5`), or rewrite the narration at A2 (*"Engineers dug through soft rock that keeps water out. Big machines cut the tunnels."*, *"Three tunnels lie side by side: two train tunnels and one service tunnel in the middle."*) and make the film's sound and `.vtt` again in the locked voice.
4. `scr_finale` `canDoSummary`: A2 lines, for example *"I put my facts in two clear paragraphs."*, *"I joined facts with capitals, full stops and are carried."*, *"I found and fixed P, SP and G mistakes."*, *"I planned, wrote and checked my feature."*
5. Writing Workshop nonsense gate (`writing-workshop-engine.js` reason text): no percentage and no *please*. For example *"Some words are not real English yet. Write about the Channel Tunnel with your plan."* Also `scr_passive_micro`: feedback *"Well done! Cars and buses are carried: they do not move by themselves."* and cue *"Choose the sentence with a correct passive verb."* `scr_value` guide line at A2 (*"Choose one way you write with care, like an engineer."*). `scr_mast_1` title and cue: *Paragraph 2*.

**R7 (`A4.1`, `A4.4`, `A4.12`)**
6. `scr_hook_channel` checkpoint vc3: after a miss the panel must fit at 1366 with *Keep watching* inside the card (it is now 572 / 549 px). Shorten the question (*"Why are there cross-passages every 375 metres?"*) or tighten the option layout, and add this state to the screen gate.
7. `scr_hook_channel` (engine `interactive_video`, film mode): show the whole 16 : 9 frame (`object-fit: contain`, or a 16 : 9 stage with the checkpoint panel beside it). The film's labels (*ENGLAND, FRANCE, 50.450 km TOTAL LENGTH*, the tunnel names) and the rail tunnels must be in view, because the hints send the learner back to them.
8. `scr_writing_workshop` revise, checklist state: fit 1366 × 768 and 1024 × 768 (now 557 / 549 and 558 / 547), with *Publish and compare* inside the card. Check the draft step at 1024 too (559 / 547).
9. `scr_para_architect` step 2: show the Seikan cutaway large enough to read its numbers (for example full width above the two paragraphs, at least 600 px wide), not a thumbnail beside the sentences (`A4.12`).

**R8 (`A4.5`)**
10. `scr_hook_channel`: captions only for the English being taught, at the type floor. Remove the native `<track>` captions of the narration. If captions stay, show short A2 lines in the engine's own caption line under the picture at 24 px or more, never across the film.

**R9 (`A4.15`, `A7.3`, `A4.11`)**
11. `scr_para_architect` (`lesson-player.js`, `attachPointerDrag` and step 2): make every control work by keyboard. Enter or Space on a sentence tile places it in the next open slot. Enter or Space on a job chip selects it. Make each job row a `<button>` (or give it `tabindex="0"`, `role="button"` and a key handler), so that Enter drops the selected job. Then test the screen with the keyboard alone.
12. Model audio for every target (`A7.3`): add to `voice_lines.json` and `VOICE_SCRIPT.md` a model clip, with a replay button, for the target sentences. These are the right options of `scr_passive_micro`, the built sentences of `scr_passive_build` and `scr_mast_2` (play after the answer), the repaired sentences of `scr_punct_lab` and `scr_red_pen`, the right option of `scr_mast_3` (after the answer) and the four Seikan sentences. Record them in Sulafat (`A7.1`), with the 14 guide clips and the 4 mastery clips (`G5`, `media`).
13. Type floor at 1366 (`A4.11`) in the Writing Workshop: praise bar and nonsense gate to 18 px or more; code legend, code pills and step numbers to 14 px or more; magazine kicker and *Written by* to 14 px or more. Film captions to 24 px or more if they stay (fix 10). Show fewer things at a time rather than shrinking type.
14. Run the WebKit screen gate on a machine that has it before delivery.

**R10 (`G.8`)**
15. `assets/seikan_cutaway.png`: replace the two red crosses with a neutral emergency mark, for example the green running-figure exit sign or the green emergency sign used in `blocker_emergency.jpg`. Update `imageAlt` (*"two emergency stations"*) and the `PLAN.md` §6 screening line to say what the mark is and why it passes.

## 3. Verdict

- [ ] Every item at or above its floor: ready for delivery (stage 6).
- [x] Back to stage 3, with the fixes above. This was **round 3 of 3** (`SKILL.md` §6), so the next step is the supervisor's.

Score row: **R1 3 · R2 3 · R3 3 · R4 2 · R5 3 · R6 2 · R7 2 · R8 2 · R9 1 · R10 2.** Six items are under the floor of 3.
The checks are green (0 errors), but they set no cap and earn no score.

**What still fails after three rounds, what was tried, and what is needed:**
- *Fixed across the rounds:* alignment and the final check (R1), the remedial no longer answering the recheck
  (R2), per-option hints and the hint-first ladder (R3), the reader and paragraph-builder layout, the five
  compare measures, and most language.
- *Still failing, the builder can fix from this list:* the O3 recheck item and two film-check option lengths
  (fixes 1–2). The finale, gate and passive wording (4–5). The film checkpoint overflow and the film crop, which
  is an engine change (6–7). The workshop overflow and the Seikan thumbnail (8–9). Dropping or resizing the film
  captions (10). Keyboard operation of the paragraph builder (11). The workshop type sizes (13). The
  red-cross symbol (15). Fixes 6, 7, 8 and 10 were asked for in round 2 (fixes 19, 24, 25); 11 and 15 are new
  findings.
- *Needs the supervisor's inputs:* the recorded clips in the locked voice, both the guide and mastery clips and
  the new model-sentence clips (fix 12; the builder writes the lines first). An A2 narration for the film if the
  captions are to stay as the narration's words (fix 3, a new film soundtrack). Pupil's Book p. 46 for
  `source/book.md`. A WebKit run (fix 14). A decision on the engine-wide notes (the *Part n of 6* counter, and the
  0.75 frame zoom at 1024).
