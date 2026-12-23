# Review — Places in Nature (`tg1-u5-l1-vocabulary`), round 3

> Stage 5 of the `lesson-authoring` skill. Written by a reviewer who did not build the lesson (a different model,
> or a fresh session). Every score has quoted evidence: the screen id and the words on it. A score without
> evidence counts as 1. Score with `.agents/skills/lesson-authoring/references/rubric.md` (levels, floor, caps),
> following `references/review-method.md`; `references/examples.md` shows each item done well and badly.
> Rounds 2 and 1 are kept below as history.

| | |
|---|---|
| Reviewer (model and session) | fresh session (independent subagent), not the builder, not an earlier reviewer |
| Builder (model and session) | the session that built the lesson from the approved plan |
| Commit reviewed | `80a89d8` (draft: no voice clip recorded yet, by design) |
| Date | 2026-12-22 |

## 1. Check results

| Check | Command | Result |
|---|---|---|
| Shared files | `python scripts/sync_shared.py --check` | checked 112 lesson copies: no drift |
| Lesson check | `python scripts/lesson_check.py subjects/english/lessons/tg1-u5-l1-vocabulary` (without `--browser`) | 0 errors, 213 warnings (all in the functional layer: voice findings of a draft; no cap) |
| Lesson check, browser | the same with `--browser` | run separately by the builder; see the pull request or the note under the verdict |
| Voice lines | `lesson-data.js`, `voice_lines.json` and `VOICE_SCRIPT.md` compared by script | 224 lines; the two lists agree, and every clip named in the data is in both. Only the six reader hints have no clip (written only, `PLAN.md` §10) |
| Screens looked at | 1366 × 768; every screen measured again at 1024 × 768 | all 27 screens of the main path and the two reteach screens: every wrong answer of the scenes, cards, review and reader, a wrong part of the map for each place, 24 wrong words in the chant, 27 typed misspellings and other words, 15 malformed questions in the guessing game, a recording with a test microphone, final check all right and all wrong, second check all right and all wrong, all three endings. Keyboard only: scenes, cards, memory game, reader, map, chant, typing, guessing game, *my place*. 0 page errors. |
| Not looked at | — | The portal video, a phone, and anything heard: there are no clips |

## 2. Rubric

| Item | Score (1–4) | Floor | Cap from a check (if any) | Evidence (screen id — "words on it") | Fix needed |
|---|---|---|---|---|---|
| R1 Alignment: objectives, items and final check | 3 | 3 | none | Practice → final check in the same form: O1 `scr_review` "What is this place?" → `scr_mast_1` "What is this place?"; O2 `scr_write_desert` "Look at the ___ in the east." → `scr_mast_3` "It is hot, and there is just sand in the ___."; O3 `scr_chant_map` → `scr_mast_4` "There is a green hill in the south."; O4 `scr_draw_guess` → `scr_mast_5` "Your guess: island. Ask your friend." One try, no hints. Not 4: the second check tests typing, the map and building only by choosing ("Which question is right?", an engine limit) | — |
| R2 Discovery logic (ladders) | 3 | 3 | none | `scr_scene_high`, hill: "Is the green place flat?" → "Is it as high as the rocky place?" Swapped, the second question compares a height the learner has not seen yet. Facts build on screen: "✓ It goes up a little", "✓ It is not very high". The written word comes only after both answers. Not 4: `scr_scene_water` "Is the white water moving?" → "Is the white water fast?" is a thin second step | — |
| R3 Feedback and hints | **2** | 3 | none | Good: `scr_write_fields` "feelds" (`ERR_SPELL_AS_HEARD`) → "You wrote what you hear. This word has two different vowels. Which ones?"; `scr_draw_guess` "Is it Does a hill" (`ERR_EXTRA_WORD`) → "Your question has one word too many. Which word can go?" Below the floor, two faults. **(a)** On the four typing screens, Enter works twice. `scr_write_island`: "island" + Enter jumps straight to screen 16, so "Yes. You remembered the quiet s." is never seen. `scr_write_fields`: "feilds" + Enter counts two tries ("It starts with: f…" appears after one mistake), and the second mistake + Enter ends the item and leaves the screen before the hint or the model sentence is read. With the Check button all is well. Broken: "right answers get a short confirmation" (R3, level 3), `A9.6`, `A5.1`. **(b)** `scr_chant_along`, *desert* for *land*: "You used that word in line one." Line one on the screen is "Behind the forest, there is a hill"; *desert* is in line three. The hint sends the learner to the wrong line | Fixes 1, 2 |
| R4 Distractors (real misconceptions) | 3 | 3 | none | `scr_mast_5` tiles "Does" (`ERR_DO_FOR_BE`) and "a" (`ERR_A_BEFORE_VOWEL`), both from the error bank; `scr_mast_1` "It is a hill. / It is a mountain. / It is a field." on a clearly raised hill; `scr_chant_read` "Which place has no plants?" now has one right answer only. Eight yes/no items are answered *Yes*, seven *No*. Not 4: in `scr_chant_along` "There is a big ___, too." also makes sense with *lake*, and "Behind the forest, there is a ___" with *mountain*. The chant decides, and the learner has just read it and can hear it, so the key is fair; the task line "Tap the word that fits" does not say so | Fix 3 (recommended) |
| R5 Fidelity to the book; Workbook isolation | 3 | 3 | none | Checked against the PDF: the reader and `scr_chant_along` match the chant on Student Book p. 59 letter for letter (`fidelity: 20 reading lines`); "Guess what I’m drawing." / "No, it isn’t. Guess again." are p. 59 ex. 6. Key 2 of the reteach is now true for all twelve words: "Say each part of the word slowly. Write one part, and then write the next one." No item, sentence or picture of Workbook pp. 172–173 was found (plan §6: "None is used"). *desert* is a real photograph of the Rub’ al Khali and *Earth* is NASA’s. Not 4: the other card pictures are generated, and *land* is shown only as brown, while the book’s own picture of it (p. 59, photo 7) is green | — |
| R6 Language level | 3 | 3 | none | `scr_scene_water` "Look at this place and answer."; `scr_chant_read` "Look for that place in this part. Is it here?" (both A1 to A2). The reader’s hard lines are gone from the screen ("Tap the proving sentence…" is no longer used, and its "audio unlocks…" tip is hidden by the lesson frame). Not 4: `scr_mastery_gate` shows "Mastery Verified!" for a moment, above A2 (a line of the shared engine) | — |
| R7 Screen clarity and load | 3 | 3 | none | `scr_chant_along`: *land* is now dry brown land beside the sea, so the picture agrees with "Nothing grows on that ___."; `scr_memory`: six pictures that cannot be taken for each other. Busiest screen: `scr_chant_along`, "Tap the word that fits the glowing space.", ten lines and seven words: readable. Nothing scrolls at 1366 or 1024; no score or counter. Not 4: the pictures inside the chant lines are still small (62 × 38 px) | — |
| R8 Variety and fit of tools | 3 | 3 | none | `scr_chant_map`: the chant describes a map, so putting "island" in the South proves understanding without translation. `scr_draw_guess`: a drawing that grows after "No, it isn’t. Guess again." gives the question a real reason. The screens are this lesson’s own. Not 4: three scenes and five cards in a row make a long run of two-option questions | — |
| R9 Accessibility | 3 | 3 | the builder’s browser result decides (level 3 needs 0 errors) | `scr_chant_read`, the fault of round 2, can now be finished with the keyboard: Tab to "A hill with a cave", Enter, then "Next Part →". `scr_chant_map`: drag, tap-then-tap and Enter all work; right places carry "✓", not colour alone. Every target word and sentence has a replay button and a written voice line; sound is not verified, there are no clips. The Enter fault of the typing screens is counted once, under R3, because what the learner loses is feedback; every screen can still be completed. Not 4: after each reader answer the focus falls back to the top of the page (3 to 11 presses of Tab to return) | Fixes 1, 5 |
| R10 Cultural fit | 4 | 3 | none | Plan §6, §8 and `CREDITS.md` list every asset and its screening. `scr_value`: an empty clean picnic place, and the value grows from the chant’s own line "A place we can enjoy and share."; `scr_word_desert`: a real photograph of the Rub’ al Khali. Closest to the line: the two drawn friends in `scr_hook_trip`; long trousers and jackets, no other people, no symbols | — |

### Fixes, most serious first

**Needed for the floor**

1. **`scr_write_island`, `scr_write_fields`, `scr_write_desert`, `scr_mast_3` (R3; also `A4.15`):** one press of Enter in the typing box acts twice. Cause: the box answers on *keydown*; during that moment `word-card.js` (the "keyboard focus survives a redraw" part) moves the focus to **Check** or **Continue**, and the same key press then activates that button. A right answer skips its feedback, one mistake counts as two, and a second mistake ends the item unseen. In `scr_mast_3` the "Answer saved." message is skipped. Fix: stop the key’s own action when Enter is pressed in `#checkInput` (`e.preventDefault()` before `go.click()`, in the engine, or in a listener of the lesson). Tried here in the browser without changing a file: "feilds" + Enter then counts one try, and "fields" + Enter shows "Yes. Lots of them, so it ends in s." After a mistake, put the focus back in the box, not on Check.
2. **`scr_chant_along`, *desert* for *land* (R3), `h_chant_land_desert`:** "You used that word in line one." is not true on the screen. Write, for example, "You used that word three lines up. Which short word means any dry ground?" Change it in the data, `voice_lines.json` and `VOICE_SCRIPT.md` **before** recording.

**Recommended**

3. **`scr_chant_along` (R4):** say that the chant decides: "Tap the missing word of the chant." and, in `chant_along_guide`, "Tap the word from the chant for each space".
4. **`scr_write_fields`, "filed" (R3), `h_write_fields_6`:** "You have the right letters." is not quite true, because the final *s* is missing too. Drop the first sentence: "Which letter comes just after i?"
5. **`scr_chant_read` (R9, `A4.15`), shared reader:** keep the focus in the question panel after an answer. When a part is done, tapping a line plays it, but the lines take no focus (`tabIndex` −1); the Listen button covers the whole part.
6. **`scr_chant_read` (R9):** the guide says "After that, you can listen to every line." When the learner taps "Next Part →" there is no way back to hear the earlier part, because the part tabs are hidden. Show the tabs when all parts are done, or say "Listen to each part before the next one."
7. **`scr_scene_*`, `scr_word_*` (R3, `A9.6`):** the feedback written for right answers ("Right. A boat can’t stay on it.", "Yes. The sun can’t get in.") never appears, because the next step is drawn at once. The learner sees only "Well done!" and, in the scenes, the "✓" fact. Show it, or remove it from the data.
8. **`scr_draw_guess` (R3), `h_dg_9`:** with two or three extra words, "one word too many" is not exact. "Your question has too many words. Which one can go?" is true every time.
9. **`scr_mastery_gate` (R6, R7):** "Mastery Verified!" is above A2 (`E.configure` words, `masteryVerified`); and after the check the task line still says "Tap Check My Mission", a button that is gone.
10. **`scr_chant_along`, chanting step (R7, `A4.12`):** larger pictures, for example by showing one verse at a time.
11. **`scr_draw_guess` (R7):** the finished picture is cut at the top: the tip of the mountain and the ends of the palm leaves are missing.

### Round 2 fixes, checked in the files and on the screen

| Round 2 fix | Holds? | What was seen |
|---|---|---|
| 1 `scr_chant_read` parts 2 and 3 | yes | Choose questions, each wrong option with its own hint; one right answer; finished with the keyboard alone |
| 2 Picture of *land* | yes | Dry brown land beside blue sea, in the chant and the memory game |
| 3 One word too many | yes | "Is it Does a hill" and "Is it a hill mountain" get their own hint; with several extra words it is not exact (fix 8) |
| 4 Key 2 of the reteach | yes | "Say each part of the word slowly. Write one part, and then write the next one." |
| 5 Rope in the hook | yes | "The story says they have a rope. Do you need a rope in class?" The caption with *rope* stays on the screen |
| 6 Chant hints that could not appear | yes, with a new fault | Used words stay on and all four hints appear; one of them is not true (fix 2) |
| 7 Reader hints in the recording list | yes | Written only, and not in `VOICE_SCRIPT.md` |
| 8 "feelds", "feeld" | yes | Both have their own hint |
| 9 General spelling hints have clips | yes | `h_write_island_any`, `h_write_fields_any`, `h_write_desert_any` |
| 10 Map codes | yes | `ERR_DIRECTION_NORTH_SOUTH`, `ERR_DIRECTION_EAST_WEST`, `ERR_DIRECTION_FROM_ANOTHER_LINE` |
| 11 Listen buttons | yes, in the code | They call `ask_what_place`, `ask_mast_2`, `value_quote`; not heard, there are no clips |
| 12 Larger chant pictures | in part | 62 × 38 px, before 50 × 36 (fix 10) |
| 13 1024 × 768 | yes | No text panel or scene is cut |
| 14 *words*, not *tiles* | yes | "Tap the words in order…" |

## 3. Verdict

- [ ] Every item at or above its floor: ready for delivery (stage 6).
- [x] Back to stage 3, with the fixes above (round 3 of at most three, `SKILL.md` §6). Below the floor: R3 only. Fixes 1 and 2 are needed to reach it; 3 to 11 are recommended.

What still fails after three rounds, what was tried, and what is needed: only R3. The Enter fault came with the keyboard-focus fix of round 1 and was not seen in round 2; the untrue hint could not appear until round 2’s fix 6 switched the used words back on. Both are small: one `preventDefault()` and one sentence. This was the last round, so the supervisor decides who confirms these two fixes after they are made; the check is short (type a right and a wrong word with Enter on the four typing screens, and tap *desert* for *land* in the chant).
R9 must also be checked by ear when the clips exist.

**Builder's note, added after the review (2026-12-22; not the reviewer's words).** Fixes 1, 2, 3, 4, 6, 7, 8, 9 and 11 are made; 5 and 10 are open
(`PLAN.md` §11). The builder ran the short check above: on the four typing screens a wrong word with Enter counts once and a right one shows its
feedback; *desert* for *land* shows the corrected hint. `lesson_check.py --browser` after the fixes: 0 errors, 216 warnings (213 clips not
recorded, 2 guide checks that need clips, WebKit not installed here). R3 has not been scored again. On 2026-12-23 the supervisor approved the lesson for delivery with these fixes.

---

# Round 2

## Review — Places in Nature (`tg1-u5-l1-vocabulary`), round 2

> Stage 5 of the `lesson-authoring` skill. Written by a reviewer who did not build the lesson (a different model,
> or a fresh session). Every score has quoted evidence: the screen id and the words on it. A score without
> evidence counts as 1. Score with `.agents/skills/lesson-authoring/references/rubric.md` (levels, floor, caps),
> following `references/review-method.md`; `references/examples.md` shows each item done well and badly.
> Round 1 is kept below as history.

| | |
|---|---|
| Reviewer (model and session) | fresh session (independent subagent), not the builder, not the round 1 reviewer |
| Builder (model and session) | the session that built the lesson from the approved plan |
| Commit reviewed | `797400e` (draft: no voice clip recorded yet, by design) |
| Date | 2026-12-22 |

### 1. Check results

| Check | Command | Result |
|---|---|---|
| Shared files | `python scripts/sync_shared.py --check` | checked 112 lesson copies: no drift |
| Lesson check | `python scripts/lesson_check.py subjects/english/lessons/tg1-u5-l1-vocabulary` (without `--browser`) | 0 errors, 206 warnings (all are voice findings of a draft; no cap) |
| Lesson check, browser | the same with `--browser` | run separately by the builder: 0 errors, 3 warnings (WebKit not installed here; guide replay not reachable without clips) |
| Voice lines | `lesson-data.js`, `voice_lines.json` and `VOICE_SCRIPT.md` compared by script | 217 lines; the texts agree (each card's first clip adds a lead-in before its question); five written hints have no clip (fix 9) |
| Screens looked at | 1366 × 768; eight of them again at 1024 × 768 | hook (two wrong answers), 3 scenes (every wrong answer), *island* card (four beats) and first and last beat of the other four, a recording with a test microphone, memory game to the end, review, reader parts 1–3, map (both rounds), chant (both parts), 3 typing screens, draw and guess (3 rounds, 7 kinds of form error), my place, value, final check (all right, then all wrong), four keys, second check (4 items), finale (both outcomes), and keyboard use of six screens. 0 page errors. |
| Not looked at | — | The portal video, a phone, and anything heard: there are no clips |

### 2. Rubric

| Item | Score (1–4) | Floor | Cap from a check (if any) | Evidence (screen id — "words on it") | Fix needed |
|---|---|---|---|---|---|
| R1 Alignment: objectives, items and final check | 3 | 3 | none | O1 `scr_review` "What is this place?" → `scr_mast_1` "What is this place?"; O2 `scr_write_desert` "Look at the ___ in the east." → `scr_mast_3` "It is hot, and there is just sand in the ___."; O3 `scr_chant_map` → `scr_mast_4` "Go to the east and you can see a cave."; O4 `scr_draw_guess` → `scr_mast_5` "Your guess: island. Ask your friend." One try, no hints. *land* and *countryside* are now practised (`scr_memory`, `scr_chant_along` "Nothing grows on that ___."). Not 4: the second check tests typing, the map and building only by choosing ("Which spelling is right?", an engine limit) | — |
| R2 Discovery logic (ladders) | 3 | 3 | none | `scr_scene_high`, hill: "Is the green place flat?" → "Is it as high as the rocky place?" Swapped, the second question compares a place the learner has not yet seen go up. `scr_scene_earth` is now titled "A very big place", so "Where are we looking from?" is a real question. The hook asks "Where are the two friends going?" before the view. `scr_word_desert` "Is it hard to find water in a desert?" separates a desert from a field. Facts build on screen ("✓ The water goes down"). Not 4: `scr_scene_water` "Is the white water moving?" → "Is the white water fast?" is a thin second step | — |
| R3 Feedback and hints | **2** | 3 | none | Good: `scr_write_fields` "feild" (`ERR_IE_ORDER`) → "Look at the two letters after f. Which one comes first?"; `scr_chant_along` *land* for *Earth* (`ERR_EARTH_AS_LAND`) → "Land is only one part. What has all the land and all the sea?" Below the floor: `scr_draw_guess` "Is it Does a hill" and "Is it a hill mountain" both get "You have the right words. Which one comes first, second, and third?", which is not true: there is one word too many. `scr_chant_read` part 3: "There is just sand." gets "Which line has a word like grow?", which corrects a line that does answer the question and points to the wanted one | Fixes 1, 3 |
| R4 Distractors (real misconceptions) | **2** | 3 | none | Good: `scr_mast_1` "It is a hill. / It is a mountain. / It is a field." on a clearly raised hill; `scr_mast_5` tiles "Does" (`ERR_DO_FOR_BE`) and "a" (`ERR_A_BEFORE_VOWEL`); five boundary questions are now answered *Yes*, five *No*. Below the floor: `scr_chant_read` part 3, "Are there plants in the desert? Tap the line." Only "Nothing grows on that land." is accepted, but "There is just sand." answers it as well, and it turns red. `scr_memory`: the word *land* fits the pictures of *hill*, *field* and *countryside* too, and its own picture is a green slope | Fixes 1, 2 |
| R5 Fidelity to the book; Workbook isolation | **2** | 3 | none | Checked against the PDF: the reader and `scr_chant_along` match the chant on Student Book p. 59 letter for letter (`fidelity: 20 reading lines`). `scr_word_island` "a piece of land in the sea" is now true of the book's own island (p. 59, photo 5). The second check for O2, "We walked across a green ___.", is no longer close to Workbook p. 173; no Workbook item or picture was found (plan §6: "None is used"). Below the floor: `scr_mastery_remedial` key 2 "Every part has a vowel: a, e, i, o, or u." is false for a target word: the card shows *coun-try-side*, and *try* has none of these letters | Fix 4 |
| R6 Language level | **2** | 3 | none | Lesson lines are plain and warm: `scr_scene_water` "Look at this place and answer."; `scr_chant_map` "Next lines" (A1 to A2). Below the floor, `scr_chant_read` parts 2 and 3: "Tap the proving sentence directly on the page to the left." and "Evidence spotlighted in green on the left!" are far above A1–A2, and the same thing is a *line* in the question ("Tap the line.") and a *sentence* in the box under it (`A8.1`). The words come from the shared reader; the learner still has to read them | Fix 1 |
| R7 Screen clarity and load | **2** | 3 | none | Round 1's three faults are gone: `scr_word_*` "Turn the card to see the word." with no recording, "Compare your voice with the teacher." with one; `gloss_through.svg` goes in one side and out the other. Below the floor (`A4.4`): `scr_chant_along` part 2 shows "Nothing grows on that [picture]." with a picture of green grass, so the picture says the opposite of the line. Also `scr_hook_trip`: the caption covers the rope both hints ask about ("Think about the rope."). Busiest screen: `scr_chant_along`, "Tap the word that fits the glowing space.", ten lines and seven tiles: readable. Nothing scrolls; no score or counter | Fixes 2, 5 |
| R8 Variety and fit of tools | 3 | 3 | none | `scr_chant_map`: the chant describes a map, so putting "island" in the South proves understanding without translation. `scr_draw_guess`: a drawing that grows after "No, it isn’t. Guess again." gives the question a real reason. The screens are this lesson's own. Not 4: three scenes and five cards in a row make a long run of two-option questions | — |
| R9 Accessibility | **1** | 3 | none (browser: 0 errors) | `scr_chant_read` parts 2 and 3 cannot be done with the keyboard. The lines the learner must tap (`.ar-sent`) take no focus and no key (`tabIndex` −1, no role): 30 presses of Tab go round "Aa, Focus, Behind, through., Back, Continue" and never reach a line, so a keyboard learner cannot finish the screen (`A4.15`: "Nothing that reacts to a tap is out of the keyboard's reach"). Touch works. The rest is good: on `scr_chant_map` drag, tap-then-tap and Enter all work, right places carry "✓", and focus now stays on the control used or moves to the next step. Every target has a replay button and a written voice line; sound is not verified, there are no clips | Fix 1 |
| R10 Cultural fit | 4 | 3 | none | Plan §6, §8 and `CREDITS.md` list every asset and its screening. `scr_value`: an empty clean picnic place, and the value grows from the chant's own line "A place we can enjoy and share."; its third choice is now about the place, "I walk on the path." `scr_word_desert`: a real photograph of the Rub’ al Khali. Closest to the line: the two drawn friends; long trousers and jackets, no other people, no symbols | — |

#### Fixes, most serious first

**Needed for the floor**

1. **`scr_chant_read`, parts 2 and 3 (R9, R4, R6, R3):** the two *Tap the line* tasks cannot be done with the keyboard, show words far above the level, and part 3 rejects a line that is right. The shortest way is in the data alone: make `t_behind` and `t_dry` `mcq` tasks like `t_gist`, each wrong option with its own code and hint. For example "What is behind the forest?" → *A hill / A lake / An island*; "What grows in the desert?" → *Nothing / Flowers and trees / Green fields*. To keep tapping lines instead, change the shared reader: lines get focus, a role and Enter/Space; the box says "Tap the line in the chant." and "Yes, this is the line."; and `t_dry` asks for one line only, for example "Which line says that no plants grow there?"
2. **`place-art.js` `land` (R7, R4):** draw dry brown land beside blue sea, as `scr_scene_earth` teaches it ("The brown part" / "The blue part"). This repairs `scr_chant_along` part 2, where green grass stands in "Nothing grows on that ___.", and makes *land* different from *hill*, *field* and *countryside* in `scr_memory`.
3. **`scr_draw_guess`, `judge()` (R3):** when the question has *Does* after *Is*, or two place names, return a new error with its own hint and clip, for example "Your question has one word too many. Which word can you take out?" Keep "You have the right words." for wrong order only.
4. **`scr_mastery_remedial`, key 2 (R5):** replace "Every part has a vowel: a, e, i, o, or u." with something true of all twelve words, for example "Say each part of the word slowly. Then write the letters for each part."

**Recommended**

5. **`scr_hook_trip`, first picture (R7):** the caption covers the rope, and both hints depend on it. Move the rope up in the picture, or crop the picture so the rope sits above the caption, or build the hints on the map and the water.
6. **`scr_chant_along` (R3):** four hints can never appear, because a used word is switched off: *mountain* for *waterfall*, *waterfall* for *lake*, *desert* for *land*, *fields* for *countryside*. Leave used words on, or remove the four lines (`h_chant_waterfall_mountain`, `h_chant_lake_waterfall`, `h_chant_land_desert`, `h_chant_countryside_fields`) **before** recording.
7. **`scr_chant_read` hints (R3):** the shared reader plays no hint clip, so `h_chant_read_1` and `h_chant_read_2` would be recorded and never heard. Play them, or leave them out of the recording list.
8. **`scr_write_fields` (R3):** add "feelds" and "feeld", the most likely spelling of a long /iː/. Now they get "Say the word slowly. It starts with f and it has a long vowel.", which the learner has already done.
9. **`scr_write_*` (`item.hint`) and `scr_chant_read` (R3, `G.12`):** five written hints have no voice line; on the typing screens Noro says "Not quite yet. Look again and try once more." while the screen says something else. Add the lines before recording.
10. **`scr_chant_map`, `scr_mast_4` (R3):** codes such as `ERR_DIRECTION_LAKE` name the place, not the mistake. Name the mistake, for example `ERR_DIRECTION_NEAR_WORD`, which the second check already uses.
11. **`scr_value`, `scr_review`, `scr_mast_1`, `scr_mast_2` (R9):** "🔊 Listen" beside "A place we can enjoy and share." and "🔊 Hear Question" beside "What is this place?" play the guide line, not the words beside them (an engine habit). Give them their own clip or a truer label.
12. **`scr_chant_along`, chanting step (R7, `A4.12`):** the pictures in the lines are 50 × 36 px; *land*, *fields* and *countryside* look alike at that size. Make them larger, for example by showing one verse at a time.
13. **1024 × 768 (R7):** the text panel of `scr_chant_along` and the picture of `scr_scene_high` still lose their bottom edge (content 539 px in 537 px).
14. **`scr_mast_5` (R6):** the empty line says "Tap the tiles in order…", while `scr_draw_guess` says "Tap the words" and Noro says "Two of the words do not belong." Use *words* in both.

#### Round 1 fixes, checked in the files and on the screen

| Round 1 fix | Holds? | What was seen |
|---|---|---|
| 1 `scr_mast_1` picture | yes | A raised green hill fills the frame |
| 2 Yes/No balance | yes | Five boundary questions answered *Yes*, five *No*; each wrong option has its own hint |
| 3a *island* meaning · 3b card task line · 3c *through* | yes · yes · yes | "a piece of land in the sea"; one action at a time, with and without a recording; the arrow comes out at the other side |
| 4 Earth title, hook order | yes, one part returns | Title and order are right; the hints now point at a rope the caption covers, as they once pointed at covered boots (fix 5) |
| 5 Typing hints | yes | "fild", "disert", "desart", "islan" have their own hints; "feelds" is still missing (fix 8) |
| 6 Chant hints and codes | in part | Real codes and hints, but four of them can never appear (fix 6) |
| 7 *a* and *an*, glow after two errors | yes | "You used a and an. Which one does this place need?"; the next right word, or Clear, glows. An extra word still gets an untrue hint (fix 3) |
| 8 `scr_mast_2` *cave* | yes | *island / lake / cave* |
| 9 *desert* question | yes | "Is it hard to find water in a desert?" |
| 10 Second check O2 | yes | "Which spelling is right? We walked across a green ___." |
| 11 One word for one thing | yes, where round 1 looked | *lines*, *Teacher*, *picture* agree in data, script and screen; the reader's *line / sentence* was not seen then (fix 1) |
| 12 *land*, *countryside*, extra tiles | yes, with a new fault | Both are practised; the picture of *land* is wrong for its line (fix 2) |
| 13 Third value | yes | "I walk on the path." |
| 14 Cut edges | at 1366 × 768 only | Still cut by 2 px at 1024 × 768 (fix 13) |
| 15 Keyboard focus | yes | Holds on the scenes, the card, the map, the chant and the guessing game |

### 3. Verdict

- [ ] Every item at or above its floor: ready for delivery (stage 6).
- [x] Back to stage 3, with the fixes above (round 2 of at most three, `SKILL.md` §6). Below the floor: R3, R4, R5, R6, R7, R9. Fixes 1 to 4 are needed to reach it; 5 to 14 are recommended.

The four needed fixes are small, and fix 1 alone lifts R6 and R9. Make fixes 1, 3, 4, 6, 7 and 9 before the voice step, because they change which lines are recorded.
R9 must also be checked by ear when the clips exist.

What still fails after three rounds, what was tried, and what is needed: not applicable (round 2).

---

# Round 1

## Review — Places in Nature (`tg1-u5-l1-vocabulary`), round 1

> Stage 5 of the `lesson-authoring` skill. Written by a reviewer who did not build the lesson (a different model,
> or a fresh session). Every score has quoted evidence: the screen id and the words on it. A score without
> evidence counts as 1. Score with `.agents/skills/lesson-authoring/references/rubric.md` (levels, floor, caps),
> following `references/review-method.md`; `references/examples.md` shows each item done well and badly.

| | |
|---|---|
| Reviewer (model and session) | fresh session (independent subagent), not the builder |
| Builder (model and session) | the session that built the lesson from the approved plan |
| Commit reviewed | `b0bf0ac` (draft: no voice clip recorded yet, by design) |
| Date | 2026-12-22 |

### 1. Check results

| Check | Command | Result |
|---|---|---|
| Shared files | `python scripts/sync_shared.py --check` | checked 112 lesson copies: no drift |
| Lesson check | `python scripts/lesson_check.py subjects/english/lessons/tg1-u5-l1-vocabulary` (without `--browser`) | 0 errors, 178 warnings (all are voice findings of a draft; no cap) |
| Lesson check, browser | the same with `--browser` | run separately by the builder; result added below |
| Screens looked at | 1366 × 768; six of them again at 1024 × 768 | lead-in, 3 scenes, *island* card (four beats) and the first beat of the other four, memory game (one non-matching pair), review, reader part 1, map (both rounds), chant (both parts), 3 typing screens, draw and guess (3 rounds, 7 kinds of form error), my place, value, final check (all right, then failed), four keys, second check (4 items, right and wrong), finale (both outcomes). 0 page errors. |
| Not looked at | — | The portal video, reader parts 2–3 (read in the data only), a real microphone recording, and anything heard: there are no clips |

Browser result (builder):

### 2. Rubric

| Item | Score (1–4) | Floor | Cap from a check (if any) | Evidence (screen id — "words on it") | Fix needed |
|---|---|---|---|---|---|
| R1 Alignment: objectives, items and final check | 3 | 3 | none | Practice → final check in the same form: O1 `scr_review` "What is this place?" → `scr_mast_1` "What is this place?"; O2 `scr_write_desert` "Look at the ___ in the east." → `scr_mast_3` "It is hot, and there is just sand in the ___."; O3 `scr_chant_map` → `scr_mast_4` "In the west there is a big lake."; O4 `scr_draw_guess` → `scr_mast_5` "Your guess: island. Ask your friend." One try, no hints. Not 4: *land* is met on `scr_scene_earth` and never practised again; *countryside* is the last tile left in `scr_chant_along`, so it fills itself; the second check tests typing, the map and building only by choosing (an engine limit) | Fixes 12, 13 |
| R2 Discovery logic (ladders) | **2** | 3 | none | `scr_scene_earth`: the title says "Look from space" above the question "Where are we looking from?" → "From space / From a plane": the answer is printed before the question (`A4.2`). `scr_hook_trip`: "What will they see on this trip?" → "Water, trees, and rocks", asked beside a picture that already shows water, trees and rocks. The good model is `scr_scene_water`, lake: "Is the boat on quiet water?" → "What is behind the quiet water?"; swapped, the second question has no quiet water to look behind. Weak rung: `scr_word_desert` "Can you eat a desert?" does not separate a desert from a field or any other place | Fixes 3, 4, 9 |
| R3 Feedback and hints | **2** | 3 | none | Good: `scr_scene_high`, "Yes, it is quick." (`ERR_MOUNTAIN_AS_HILL`) → "Look how small the friends are. How far is the top?"; `scr_write_island`, "iland" (`ERR_SILENT_S`) → "One letter is quiet. Which letter don’t you hear?" Below the floor: `scr_write_fields` "fild" → "Not yet. Read the sentence again."; `scr_write_desert` "disert" and "desart" → the same generic line. "fild" is a coded error in this lesson's own second check. `scr_chant_along`: one hint per space for every wrong word, under codes such as `ERR_CHANT_EARTH` that name the space, not a mistake. `scr_draw_guess`: "Is it a an hill" gets "Say the two words together. Do they sound easy to say?"; four form errors in a row bring no more help (`A5.1`) | Fixes 5, 6, 7 |
| R4 Distractors (real misconceptions) | **2** | 3 | none | Good: `scr_mast_5` tiles "Does" (`ERR_DO_FOR_BE`) and "a" (`ERR_A_BEFORE_VOWEL`), both from the error bank. Below the floor: (a) all ten yes/no boundary questions on `scr_scene_*` and `scr_word_*` are answered "No": "No, it can’t." "No, it takes hours." "No, it isn’t." "No, there are too many." "No, it has all the countries." "No, you can’t." (twice) "No, it is in the rock." "No, it is open." "No, it has many places."; a learner can tap *No* without looking. (b) `scr_mast_1`: the picture is a wide flat grass field with a low mound, so "It is a field." can be defended in a graded, one-try item. (c) `scr_mast_2` "a small ___ in the sea": *forest*; `scr_hook_trip` "Desks, books, and boards": nobody would choose these | Fixes 1, 2, 4, 8 |
| R5 Fidelity to the book; Workbook isolation | **2** | 3 | none | Checked against the PDF: the reader's 20 lines and `scr_chant_along` match the chant on Student Book p. 59 letter for letter (`fidelity`: 20 lines), and "Guess what I’m drawing." / "No, it isn’t. Guess again." are p. 59 ex. 6. Below the floor: `scr_word_island` teaches "a green place in the sea" (voice: "An island is a green place in the sea."); the book's own island, p. 59 photo 5, is bare grey rock, so the meaning is not right. The second check for O2 "The cows are in the ___." is nearly Workbook p. 173 ex. 3 no. 4, "There are some cows in the ___." No other Workbook item or picture was found (plan §6: "None is used") | Fixes 3a, 10 |
| R6 Language level | **2** | 3 | none | Mostly plain and warm: `scr_scene_water` "Look at this place and answer."; `scr_value` "I take my trash with me." (A1 to A2). Below the floor: one thing has two names (`A8.1`). `scr_chant_map`: Noro says "Read or listen to the lines", the button "Next verses", the task line "Tap a verse to hear it again". `scr_my_place`: "🔊 Listen" and "🔊 Teacher" side by side play the same clip. `VOICE_SCRIPT.md` says "Look at the photo" for four screens where the data and `voice_lines.json` say "picture". Hard for A1: `scr_write_island` "Which letter says its own name at the start?"; `scr_scene_water` "No, it is still." | Fix 11 |
| R7 Screen clarity and load | **2** | 3 | none | `scr_word_*` after "I said it aloud": the task line says "Compare the two voices and turn the card." but only "🔊 Teacher" and "✓ You said it" are there; it asks for something impossible, and two actions at once (`A8`, `G.10`). `gloss_through.svg` in `scr_chant_read`: the arrow runs in front of the hill, past the opening, so the picture shows *past*, not *through* (`A4.4`). Busiest screen: `scr_chant_along`, "Tap the word that fits the glowing space.", ten lines and six tiles: readable, but the bottom edge of the text panel is cut off. Nothing scrolls; no score or counter | Fixes 3b, 3c, 14 |
| R8 Variety and fit of tools | 3 | 3 | none | `scr_chant_map`: the chant describes a map, so placing "island" under South proves understanding without translation. `scr_draw_guess`: a drawing that grows after "No, it isn’t. Guess again." gives the question a real reason. `scr_my_place`: a free choice, "I like visiting the desert." The screens are this lesson's own. Not 4: five cards in a row plus three scenes make a long run of two-option questions, and `scr_memory` covers six words and leaves out *cave, desert, countryside, waterfall, Earth, land* | None required (see fix 12) |
| R9 Accessibility | 3 (provisional) | 3 | waits for the browser result | `accessibility: 0 errors` without the browser. By hand on `scr_chant_map`: mouse drag "The mountain is in the north.", tap-then-tap, and Enter on the tile then on the zone all work; every button there is at least 44 × 44; right places carry "✓", not colour alone. Every target word and sentence has a replay button and a line in the voice script, but **no clip exists yet**, so sound is not verified. After every tap on the lesson's own screens the keyboard focus falls back to the page (`activeElement` = `BODY`), so a keyboard learner starts again from the top each time | Fix 15 |
| R10 Cultural fit | 4 | 3 | none | Plan §6 lists every asset with its screening and §8 the later changes. Seen on screen: `scr_hook_trip`, two boys in long trousers and jackets; `scr_value`, an empty clean picnic place, with the value taken from the chant's own line "A place we can enjoy and share."; `scr_word_desert`, a real photograph of the Rub’ al Khali. Closest to the line: the two generated friends; modest dress, no other people, no symbols | — |

#### Fixes, most serious first

1. **`scr_mast_1` (R4):** `hill.jpg` shows mostly flat grass, so "It is a field." is arguable in a graded item. Use a picture where a clearly raised green hill fills the frame (as in `scene_high.jpg`), or change the option *field* to *lake*.
2. **All boundary questions, `scr_scene_*` and `scr_word_*` (R4):** ten of ten yes/no items are answered *No*. Rewrite at least four or five so the right answer is *Yes*, for example `scr_word_field` "Can you play ball in a field?" → "Yes, it is flat and open."; `scr_word_cave` "Is a cave made of rock?"; hill "Can you walk to the top?". Give each new wrong option its own hint, and update `voice_lines.json` and `VOICE_SCRIPT.md`.
3. Three screens that show something untrue or impossible:
   - a. **`scr_word_island` (R5):** replace "a green place in the sea" (`phrase`, `wc_island_ask`, `wc_island_reveal`), for example with "a place in the sea you go to by boat". Do not use the Workbook's "land with water all around". Change the matching picture descriptions if they keep "green place" as the meaning.
   - b. **`scr_word_*`, shared `word-card.js` `cueOf` (R7):** when there is no recording, say "Turn the card to see the word."; when there is one, give one action at a time ("Compare the two voices.").
   - c. **`scr_chant_read`, `gloss_through.svg` (R7):** the arrow must go in at one side of the hill and come out at the other.
4. **`scr_scene_earth` and `scr_hook_trip` (R2, R4):** rename "Look from space" to a title that does not answer the first question, for example "A very big picture". In the hook, ask before the view appears (after `sc_walk`), and replace "Desks, books, and boards" with something a child might expect on a trip. The hint "Look at their boots and backpacks" points at boots the caption covers.
5. **`scr_write_island`, `scr_write_fields`, `scr_write_desert` (R3):** add the likely misspellings ("fild", "feld", "disert", "desart", "deserts", "islan") to `item.wrong` with their own hints, and set `item.hint` so any other word gets a useful line about this word, not "Not yet. Read the sentence again."
6. **`scr_chant_along` (R3):** give at least the likely confusions their own hint and a real code (*mountain/hill, lake/waterfall, fields/countryside*); rename the `ERR_CHANT_*` codes to the mistake they stand for.
7. **`scr_draw_guess` (R3):** catch "a" and "an" together before the article test and give that error its own hint; after two form errors in one round, glow the next right tile (`A5.1`).
8. **`scr_mast_2` (R4):** replace *forest* (the plan had *cave*).
9. **`scr_word_desert` (R2):** replace "Can you eat a desert?" with a question that separates a desert from other places, for example "Is it hard to find water in a desert?" → "Yes, it is very dry." Keep *desert/dessert* for the spelling screen, where it belongs.
10. **`recheckBank` O2 (R5):** replace "The cows are in the ___." with a sentence that is not close to Workbook p. 173 ex. 3 no. 4.
11. **Words (R6):** use one name, *lines* or *verse*, on `scr_chant_map` (guide, task line, button). Remove one of "Listen" / "Teacher" on `scr_my_place`. Change "photo" to "picture" in `VOICE_SCRIPT.md` for `review_guide`, `write_island_guide`, `write_desert_guide`, `mast_1_guide` **before** recording (`F12`). Simplify "Which letter says its own name at the start?" and "No, it is still."
12. **`scr_memory`, `scr_chant_along` (R1, recommended):** practise *land* and *countryside* again. Use *countryside* and *land* among the memory pairs, and add one extra word to each chant bank so the last space is a real choice.
13. **`scr_value` (R1, recommended):** "I stay near my family." is about safety, not about taking care of a shared place (A1). Replace it, for example with "I keep the water clean."
14. **`scr_chant_along` and two-option screens (R7, recommended):** the text panel's bottom edge is cut off at 1366 × 768, and a chosen or hovered option and the glowing sound square lose their right edge.
15. **The lesson's own screens and the word card (R9, recommended):** after each redraw return the focus to the control that was used, or to the next one.

### 3. Verdict

- [ ] Every item at or above its floor: ready for delivery (stage 6).
- [x] Back to stage 3, with the fixes above (round 1 of at most three, `SKILL.md` §6). Below the floor: R2, R3, R4, R5, R6, R7. Fixes 1 to 11 are needed to reach it; 12 to 15 are recommended.

Most of these are changes to words in the data. Make them before the voice step, because fixes 2 to 7, 9 and 11 change lines that would be recorded.
R9 must be scored again when the browser result is in and the clips exist.

What still fails after three rounds, what was tried, and what is needed: not applicable (round 1).
