# Review — Places in Nature (`tg1-u5-l1-vocabulary`), round 1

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

## 1. Check results

| Check | Command | Result |
|---|---|---|
| Shared files | `python scripts/sync_shared.py --check` | checked 112 lesson copies: no drift |
| Lesson check | `python scripts/lesson_check.py subjects/english/lessons/tg1-u5-l1-vocabulary` (without `--browser`) | 0 errors, 178 warnings (all are voice findings of a draft; no cap) |
| Lesson check, browser | the same with `--browser` | run separately by the builder; result added below |
| Screens looked at | 1366 × 768; six of them again at 1024 × 768 | lead-in, 3 scenes, *island* card (four beats) and the first beat of the other four, memory game (one non-matching pair), review, reader part 1, map (both rounds), chant (both parts), 3 typing screens, draw and guess (3 rounds, 7 kinds of form error), my place, value, final check (all right, then failed), four keys, second check (4 items, right and wrong), finale (both outcomes). 0 page errors. |
| Not looked at | — | The portal video, reader parts 2–3 (read in the data only), a real microphone recording, and anything heard: there are no clips |

Browser result (builder):

## 2. Rubric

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

### Fixes, most serious first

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

## 3. Verdict

- [ ] Every item at or above its floor: ready for delivery (stage 6).
- [x] Back to stage 3, with the fixes above (round 1 of at most three, `SKILL.md` §6). Below the floor: R2, R3, R4, R5, R6, R7. Fixes 1 to 11 are needed to reach it; 12 to 15 are recommended.

Most of these are changes to words in the data. Make them before the voice step, because fixes 2 to 7, 9 and 11 change lines that would be recorded.
R9 must be scored again when the browser result is in and the clips exist.

What still fails after three rounds, what was tried, and what is needed: not applicable (round 1).
