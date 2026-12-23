# Voice script — Places in Nature (`tg1-u5-l1-vocabulary`)

224 clips and one word bank. Every line below is the same text as `voice_lines.json` and the screen (F12). Status: **recorded 2026-12-23** by the supervisor with Gemini, in 30 batches (`VOICE_REQUEST_GEMINI.md`); a person has still to listen to a sample.

## How to record (on the supervisor's computer, with Claude in Chrome)

1. Open Google AI Studio, *Generate speech*, model `gemini-3.8-flash-tts`, voice **Sulafat**, British (RP). Tone: warm primary teacher, clear and unhurried.
   The book's spelling is American; the voice stays British, as in every English lesson.
2. Record 8–12 lines per run with about 1.5 s between lines, then cut them. Save each clip as `res/audio/<id>.mp3` (24 kHz, mono, 48 kbps).
3. Loudness: sentences to −16 LUFS. Clips under 1.5 s (all of *Single words*, and *Spot on.*) by peak to −1.5 dBFS, **never** `loudnorm`.
4. Say *desert* with the stress on the first part. *Island* has no *s* sound. Read the chant with a steady beat, about 100 beats a minute.
5. Then run, from the repository root:

```
python scripts/audio_timings.py subjects/english/lessons/tg1-u5-l1-vocabulary/res
python scripts/media_check.py subjects/english/lessons/tg1-u5-l1-vocabulary
```

6. Listen to ten clips on their screens. When `media_check.py` shows 0 errors, set `meta.status` in `res/js/lesson-data.js` to `ready`.

## The word bank for the reader (`G.4`)

One file, `res/audio/read_ar_wordbank.mp3`: each word below alone, by peak to −1.5 dBFS, with 250 ms of silence between words. Its times go in
`res/js/wordbank.js` as `window.AJYAL_WORDBANK = { src: 'audio/read_ar_wordbank.mp3', words: { … } }` (see `ew5-u3-writing/res/js/wordbank.js`);
load it in `index.html` before `js/ajyal-reader.js`.

71 words: Earth, I, a, about, above, all, an, and, around, at, behind, below, big, can, cave, countryside, desert, east, enjoy, fields, find, flowers, forest, from, green, grow, grows, high, hill, in, into, is, island, it’s, just, lake, land, let’s, look, lots, mountain, no, north, nothing, of, on, or, out, over, place, runs, sand, see, share, south, take, that, the, there, through, too, tour, trees, walk, waterfall, we, west, what, where, with, you.

## Guide lines (Noro speaks these)

| Clip | Screen | Say |
|---|---|---|
| `hook_trip_guide` | `scr_hook_trip` | Watch two friends get ready for a trip. Then answer one question: where are they going? |
| `scene_water_guide` | `scr_scene_water` | Here is their first stop. Tap a glowing ring, and look closely at that place. |
| `scene_high_guide` | `scr_scene_high` | The two friends walk on. Tap a ring, and see how high each place is. |
| `scene_earth_guide` | `scr_scene_earth` | Now look from very far away. Tap a ring, and tell me what you see. |
| `memory_guide` | `scr_memory` | Turn two cards. Match each word to its picture, and take all the time you need. |
| `review_guide` | `scr_review` | Welcome back! Look at the picture, and choose the name of this place. |
| `chant_read_guide` | `scr_chant_read` | Read the chant quietly and answer the questions. After each part, you can listen to it. |
| `chant_map_guide` | `scr_chant_map` | Read or listen to the lines. Then drag each place to its part of the map: north, south, east, or west. |
| `chant_along_guide` | `scr_chant_along` | Some words from the chant are missing. Tap the right word for each space, and then we’ll chant it together. |
| `write_island_guide` | `scr_write_island` | Look at the picture, then type the missing word. One letter in it is quiet. |
| `write_fields_guide` | `scr_write_fields` | Read the line and type the missing word. Look at the words just before it. |
| `write_desert_guide` | `scr_write_desert` | Look at the picture and type the missing word. Think about how many times you write s. |
| `draw_guess_guide` | `scr_draw_guess` | Your friend is drawing a place. Build a question, tap Ask, and guess what it is. |
| `my_place_guide` | `scr_my_place` | Which places in nature do you like visiting? Choose one, listen to your sentence, and say it. |
| `value_guide` | `scr_value` | Nature is a place we can enjoy and share. Choose one thing you do to take care of it. |
| `mast_1_guide` | `scr_mast_1` | Now show what you know. Look at the picture and choose its name. You have one try. |
| `mast_2_guide` | `scr_mast_2` | Read both sentences and choose the word that fits. |
| `mast_3_guide` | `scr_mast_3` | Read the sentence and type the missing word. Check your spelling before you finish. |
| `mast_4_guide` | `scr_mast_4` | Here is a new text and a new map. Drag each place to its part of the map, and then save your map. |
| `mast_5_guide` | `scr_mast_5` | Look at your guess, and build your question. Two of the words do not belong. |
| `gate_pass` | `scr_mastery_gate` | Fantastic! You know your places in nature. Tap Continue. |
| `gate_review` | `scr_mastery_gate` | You’re almost there. Let’s look at the key ideas together. |
| `mastery_gate_guide` | `scr_mastery_gate` | You finished the final check. Tap Check My Mission to see your next step. |
| `mastery_remedial_guide` | `scr_mastery_remedial` | Read the four keys slowly. Each key helps you with one thing. Then tap the button. |
| `recheck_pass` | `scr_mastery_recheck` | Well done! The keys helped you. Tap Continue. |
| `recheck_not_yet` | `scr_mastery_recheck` | Good try. You worked hard today. Tap Continue. |
| `mastery_recheck_guide` | `scr_mastery_recheck` | Here is one more check. Think of the keys, and choose the right answer. |
| `finale_keep_going` | `scr_finale` | Good work today! Your teacher will help you with the parts that need more time. |
| `finale_guide` | `scr_finale` | You finished the tour! You can name places in nature, write them, find them on a map, and ask about them. Now open your Workbook. |

## The opening story

| Clip | Screen | Say |
|---|---|---|
| `hook_1` | `scr_hook_trip` | Two friends are going on a trip today. They have water, a rope, and a map. |
| `hook_2` | `scr_hook_trip` | They walk and walk. There is no city here. |
| `hook_3` | `scr_hook_trip` | Then they stop and look. Wow! What a view! |

## Questions about the pictures

| Clip | Screen | Say |
|---|---|---|
| `q_waterfall_1` | `scr_scene_water` | Is the white water moving? |
| `q_waterfall_2` | `scr_scene_water` | Is the white water fast? |
| `q_lake_1` | `scr_scene_water` | Is the boat on quiet water? |
| `q_lake_2` | `scr_scene_water` | What is behind the quiet water? |
| `q_mountain_1` | `scr_scene_high` | Which place is near the clouds? |
| `q_mountain_2` | `scr_scene_high` | Does it take hours to get to the top? |
| `q_hill_1` | `scr_scene_high` | Is the green place flat? |
| `q_hill_2` | `scr_scene_high` | Is it as high as the rocky place? |
| `q_forest_1` | `scr_scene_high` | What do you see the most here? |
| `q_forest_2` | `scr_scene_high` | Are there too many to count? |
| `q_earth_1` | `scr_scene_earth` | Where are we looking from? |
| `q_earth_2` | `scr_scene_earth` | Does everyone live here? |
| `q_land_1` | `scr_scene_earth` | What is the blue part? |
| `q_land_2` | `scr_scene_earth` | Which part can you walk on? |
| `ask_what_place` | all | What is this place? |
| `ask_mast_2` | `scr_mast_2` | The boat stopped. We got off on a small … in the sea. |

## Word cards

| Clip | Screen | Say |
|---|---|---|
| `wc_island_look` | `scr_word_island` | Look at this place. Now look at the water on each side. How do people get here? |
| `wc_island_ask` | `scr_word_island` | Which word means a piece of land in the sea? Listen. |
| `wc_island_reveal` | `scr_word_island` | Island. An island is a piece of land in the sea. You go there by boat. Island. |
| `wc_island_ccq` | `scr_word_island` | Can you walk from an island to a city and stay dry? |
| `wc_cave_look` | `scr_word_cave` | Look into the black part. Now look at the rock around it. Is it dark inside? |
| `wc_cave_ask` | `scr_word_cave` | Which word means a dark, open place in the rock? Listen. |
| `wc_cave_reveal` | `scr_word_cave` | Cave. A cave is a dark, open place in the rock. You can walk into it. Cave. |
| `wc_cave_ccq` | `scr_word_cave` | Do people build a cave? |
| `wc_desert_look` | `scr_word_desert` | Look at the ground. Look at the sky. There are no clouds. What is on the ground? |
| `wc_desert_ask` | `scr_word_desert` | Which word means a hot place with a lot of sand? Listen. |
| `wc_desert_reveal` | `scr_word_desert` | Desert. A desert is a hot place with a lot of sand. It has very little water. Desert. |
| `wc_desert_ccq` | `scr_word_desert` | Is it hard to find water in a desert? |
| `wc_field_look` | `scr_word_field` | Look at the cows. Now look at the ground under them. What are the cows eating? |
| `wc_field_ask` | `scr_word_field` | Which word means open, flat ground with grass? Listen. |
| `wc_field_reveal` | `scr_word_field` | Field. A field is open, flat ground with grass. Farm animals eat there. Field. |
| `wc_field_ccq` | `scr_word_field` | Is a field full of tall trees? |
| `wc_countryside_look` | `scr_word_countryside` | Look from left to right. It is green and very wide. Can you see tall buildings? |
| `wc_countryside_ask` | `scr_word_countryside` | Which word means wide green land far from the city? Listen. |
| `wc_countryside_reveal` | `scr_word_countryside` | Countryside. The countryside is wide green land far from the city. It has farms, trees, and hills. Countryside. |
| `wc_countryside_ccq` | `scr_word_countryside` | Is the countryside only one field? |

## Single words

| Clip | Screen | Say |
|---|---|---|
| `w_earth` | word | Earth |
| `w_land` | word | land |
| `w_mountain` | word | mountain |
| `w_hill` | word | hill |
| `w_forest` | word | forest |
| `w_waterfall` | word | waterfall |
| `w_lake` | word | lake |
| `w_island` | word | island |
| `w_cave` | word | cave |
| `w_desert` | word | desert |
| `w_field` | word | field |
| `w_countryside` | word | countryside |
| `w_fields` | word | fields |
| `w_orange` | word | orange |
| `w_pencil` | word | pencil |
| `w_apple` | word | apple |
| `w_table` | word | table |
| `w_teacher` | word | teacher |
| `w_window` | word | window |
| `w_house` | word | house |
| `w_chair` | word | chair |
| `w_basketball` | word | basketball |
| `w_computer` | word | computer |
| `g_tour` | `scr_chant_read` | tour |
| `g_above` | `scr_chant_read` | above |
| `g_below` | `scr_chant_read` | below |
| `g_behind` | `scr_chant_read` | behind |
| `g_through` | `scr_chant_read` | through |

## Hints, one for each mistake

| Clip | Screen | Say |
|---|---|---|
| `h_hook_trip_1` | `scr_hook_trip` | The story says they have a rope. Do you need a rope in class? |
| `h_hook_trip_2` | `scr_hook_trip` | The story says they have a rope. Do you need a rope in a shop? |
| `h_scene_water_1` | `scr_scene_water` | Look at the water on the rocks. Which way does it go? |
| `h_scene_water_2` | `scr_scene_water` | Look at the bottom of the rocks. Is the water calm there? |
| `h_scene_water_3` | `scr_scene_water` | Find the yellow boat. Is it going down the rocks? |
| `h_scene_water_4` | `scr_scene_water` | Look past the boat. Can you see the other side? |
| `h_scene_high_1` | `scr_scene_high` | Put your finger on a cloud. Which top is close to it? |
| `h_scene_high_2` | `scr_scene_high` | Look how small the friends are. How far is the top? |
| `h_scene_high_3` | `scr_scene_high` | Look at its two sides. Where do they go? |
| `h_scene_high_4` | `scr_scene_high` | Look at the sky above each top. Which has more sky? |
| `h_scene_high_5` | `scr_scene_high` | Look up, not down. What do you see again and again? |
| `h_scene_high_6` | `scr_scene_high` | Start counting from the left. Can you finish? |
| `h_scene_earth_1` | `scr_scene_earth` | Look at the black sky. Can a plane go that far? |
| `h_scene_earth_2` | `scr_scene_earth` | Find Saudi Arabia. What else can you see? |
| `h_scene_earth_3` | `scr_scene_earth` | Boats go on the blue part. What do boats go on? |
| `h_scene_earth_4` | `scr_scene_earth` | Think about your feet. Where do they stay dry? |
| `h_word_island_1` | `scr_word_island` | Look for a road on the water. Can you find one? |
| `h_word_island_2` | `scr_word_island` | Look at each side of the picture. What do you see there? |
| `h_word_cave_1` | `scr_word_cave` | Look at the black part. Can you see the back? |
| `h_word_cave_2` | `scr_word_cave` | Look at the walls. What are they made of? |
| `h_word_desert_1` | `scr_word_desert` | Look at the color of the ground. What has that color? |
| `h_word_desert_2` | `scr_word_desert` | Look for trees, grass, or a lake. What do you find? |
| `h_word_field_1` | `scr_word_field` | Look at their heads. Are they up or down? |
| `h_word_field_2` | `scr_word_field` | Look around the cows. How far can you see? |
| `h_word_countryside_1` | `scr_word_countryside` | Look from left to right. What is there between the trees? |
| `h_word_countryside_2` | `scr_word_countryside` | Look near, then look far. How many places can you name? |
| `h_review_1` | `scr_review` | Look at the top. Is it a short walk or a long climb? |
| `h_review_2` | `scr_review` | Look at the ground. Is it flat? |
| `h_map_mountain` | `scr_chant_map` | Find the word high. Which direction is in the same line? |
| `h_map_waterfall` | `scr_chant_map` | This water runs from the mountain. Where is the mountain? |
| `h_map_lake` | `scr_chant_map` | The waterfall runs into it. Where is the waterfall? |
| `h_map_island` | `scr_chant_map` | Find the word an. Which direction is in that line? |
| `h_map_forest` | `scr_chant_map` | The line ends with too. Which place is in the line before it? |
| `h_map_hill` | `scr_chant_map` | It is behind the forest. Where is the forest on your map? |
| `h_map_cave` | `scr_chant_map` | It is in the hill. Where is the hill? |
| `h_map_desert` | `scr_chant_map` | Read its line to the end. Which direction do you find? |
| `h_map_fields` | `scr_chant_map` | Find the words lots of. Which direction is in the line before? |
| `h_chant_earth` | `scr_chant_along` | We go all around it. What is round and very, very big? |
| `h_chant_earth_land` | `scr_chant_along` | Land is only one part. What has all the land and all the sea? |
| `h_chant_mountain` | `scr_chant_along` | The line says high. Which place goes up to the clouds? |
| `h_chant_mountain_waterfall` | `scr_chant_along` | That one is water, and it goes down. Which place is high and rocky? |
| `h_chant_waterfall` | `scr_chant_along` | It runs from above. What can run down the rocks? |
| `h_chant_waterfall_lake` | `scr_chant_along` | A lake is quiet. What comes down fast from above? |
| `h_chant_waterfall_mountain` | `scr_chant_along` | A mountain can’t run. What can run down the rocks? |
| `h_chant_lake` | `scr_chant_along` | It is below, and it is quiet. Where does the water stop? |
| `h_chant_lake_waterfall` | `scr_chant_along` | This water is below, and it is quiet. Which place is it? |
| `h_chant_lake_land` | `scr_chant_along` | Water runs into this place. Is it wet or dry? |
| `h_chant_island` | `scr_chant_along` | Look at the small word an. Which sound comes after an? |
| `h_chant_island_land` | `scr_chant_along` | Say an land. Does it sound right? Look for a longer word. |
| `h_chant_forest` | `scr_chant_along` | It is big and green. Which place has trees you can’t count? |
| `h_chant_forest_land` | `scr_chant_along` | Land is a big idea. Which word tells you about the trees? |
| `h_chant_hill` | `scr_chant_along` | It goes up, but not to the clouds. Which place is it? |
| `h_chant_hill_mountain` | `scr_chant_along` | A mountain is very high. Which place goes up only a little? |
| `h_chant_cave` | `scr_chant_along` | You can walk through it. Which place is dark inside? |
| `h_chant_cave_desert` | `scr_chant_along` | This place is in the hill. Can a hill have a desert in it? |
| `h_chant_desert` | `scr_chant_along` | Read the next line. Which place has just sand? |
| `h_chant_desert_fields` | `scr_chant_along` | Grass grows in fields. Which place has just sand? |
| `h_chant_desert_land` | `scr_chant_along` | Land can be green. Which word tells you about sand? |
| `h_chant_land` | `scr_chant_along` | It is the ground, not the sea. Which short word is it? |
| `h_chant_land_desert` | `scr_chant_along` | You used that word three lines up. Which short word means any dry ground? |
| `h_chant_fields` | `scr_chant_along` | The line says lots of. Is it one place or many? |
| `h_chant_fields_countryside` | `scr_chant_along` | The line says lots of. Which word ends in s? |
| `h_chant_countryside` | `scr_chant_along` | It is wide and far from the city. Which word is it? |
| `h_chant_countryside_fields` | `scr_chant_along` | The line says it’s. Is that one place or many? |
| `h_chant_countryside_land` | `scr_chant_along` | It is green and far from the city. Which longer word says that? |
| `h_write_island_any` | `scr_write_island` | Say the word in two parts. The second part is land. What is before it? |
| `h_write_island_1` | `scr_write_island` | One letter is quiet. Which letter don’t you hear? |
| `h_write_island_2` | `scr_write_island` | You wrote what you hear. The word starts with only one vowel. Which one? |
| `h_write_island_3` | `scr_write_island` | Look at the start. It has only one vowel. Which one? |
| `h_write_island_4` | `scr_write_island` | Say the second part slowly. Which vowel is missing? |
| `h_write_island_5` | `scr_write_island` | Say the end of the word. Which letter is missing? |
| `h_write_island_6` | `scr_write_island` | Look at the second part. Can you see another place word in it? |
| `h_write_fields_any` | `scr_write_fields` | Say the word slowly. It starts with f and it has a long vowel. |
| `h_write_fields_1` | `scr_write_fields` | Read lots of again. Is it one place or many? |
| `h_write_fields_2` | `scr_write_fields` | Look at the two letters after f. Which one comes first? |
| `h_write_fields_3` | `scr_write_fields` | The sound is long. Which letter is missing after i? |
| `h_write_fields_4` | `scr_write_fields` | Look at the two letters after f. Which one comes first? |
| `h_write_fields_5` | `scr_write_fields` | The sound is long, and there are lots of them. Which two letters are missing? |
| `h_write_fields_6` | `scr_write_fields` | Two letters changed places. Which letter comes just after i? |
| `h_write_fields_7` | `scr_write_fields` | Two letters changed places. Which letter comes just after i? |
| `h_write_fields_8` | `scr_write_fields` | You wrote what you hear. This word has two different vowels. Which ones? |
| `h_write_fields_9` | `scr_write_fields` | You wrote what you hear. This word has two different vowels. Which ones? |
| `h_write_fields_10` | `scr_write_fields` | The sound is long. Which letter is missing before e? |
| `h_write_desert_any` | `scr_write_desert` | Say the word in two parts. Write one part, then the other. |
| `h_write_desert_1` | `scr_write_desert` | You can eat this word! How many times did you write s? |
| `h_write_desert_2` | `scr_write_desert` | Say it slowly. Which vowel is missing before r? |
| `h_write_desert_3` | `scr_write_desert` | You hear z, but we write another letter. Which one? |
| `h_write_desert_4` | `scr_write_desert` | Listen to the first part. Is the vowel like bed or like big? |
| `h_write_desert_5` | `scr_write_desert` | Look at the second part. The vowel is the same as in the first part. |
| `h_write_desert_6` | `scr_write_desert` | Look at the second part. The vowel is the same as in the first part. |
| `h_dg_1` | `scr_draw_guess` | Think of the answer: Yes, it is. Which word do you hear in it? |
| `h_dg_2` | `scr_draw_guess` | You are asking, not telling. Which word starts your question? |
| `h_dg_3` | `scr_draw_guess` | It is one place. Which small word comes before it? |
| `h_dg_4` | `scr_draw_guess` | Listen to the first sound of the place. Is it a vowel sound? |
| `h_dg_5` | `scr_draw_guess` | Say the two words together. Do they sound easy to say? |
| `h_dg_8` | `scr_draw_guess` | You used a and an. Which one does this place need? |
| `h_dg_9` | `scr_draw_guess` | Your question has too many words. Which one can go? |
| `h_dg_6` | `scr_draw_guess` | Your question needs one more word. What is missing? |
| `h_dg_7` | `scr_draw_guess` | You have the right words. Which one comes first, second, and third? |

## The chant

| Clip | Screen | Say |
|---|---|---|
| `chant_v1` | chant | All around the Earth. In the east, north, west, and south. Let’s take a tour, and find out what it’s about. |
| `chant_v2` | chant | In the north we see a high mountain where a waterfall runs from above, into the lake below where flowers and trees grow. |
| `chant_v3` | chant | In the south there is an island. There is a big forest, too. |
| `chant_v4` | chant | Behind the forest, there is a hill with a cave you can walk through. |
| `chant_v5` | chant | Look at the desert in the east. There is just sand. No forest or lake, no hill or cave. Nothing grows on that land. |
| `chant_v6` | chant | Over in the west, I can see lots of fields there. It’s the green countryside, a place we can enjoy and share. |
| `chant_s1` | `scr_chant_read` | All around the Earth. In the east, north, west, and south. Let’s take a tour, and find out what it’s about. In the north we see a high mountain where a waterfall runs from above, into the lake below where flowers and trees grow. |
| `chant_s2` | `scr_chant_read` | In the south there is an island. There is a big forest, too. Behind the forest, there is a hill with a cave you can walk through. |
| `chant_s3` | `scr_chant_read` | Look at the desert in the east. There is just sand. No forest or lake, no hill or cave. Nothing grows on that land. Over in the west, I can see lots of fields there. It’s the green countryside, a place we can enjoy and share. |
| `map_v2` | `scr_chant_map` | In the north we see a high mountain where a waterfall runs from above, into the lake below |
| `map_v5` | `scr_chant_map` | Look at the desert in the east. |
| `map_v6` | `scr_chant_map` | Over in the west, I can see lots of fields there. |

## Model sentences

| Clip | Screen | Say |
|---|---|---|
| `m_island` | `scr_write_island` | In the south there is an island. |
| `m_field` | `scr_write_fields` | I can see lots of fields there. |
| `m_desert` | `scr_write_desert` | Look at the desert in the east. |
| `like_mountain` | `scr_my_place` | I like visiting the mountain. |
| `like_desert` | `scr_my_place` | I like visiting the desert. |
| `like_forest` | `scr_my_place` | I like visiting the forest. |
| `like_lake` | `scr_my_place` | I like visiting the lake. |
| `like_island` | `scr_my_place` | I like visiting the island. |
| `like_countryside` | `scr_my_place` | I like visiting the countryside. |
| `value_quote` | `scr_value` | A place we can enjoy and share. |
| `mast_map` | `scr_mast_4` | In the west there is a big lake. There is a green hill in the south. Go to the east and you can see a cave. |

## The classmate in Draw and guess

| Clip | Screen | Say |
|---|---|---|
| `dg_guess` | `scr_draw_guess` | Guess what I’m drawing. |
| `dg_no` | `scr_draw_guess` | No, it isn’t. Guess again. |
| `dg_yes` | `scr_draw_guess` | Yes, it is! |

## Praise and saved answers

| Clip | Screen | Say |
|---|---|---|
| `praise_spot_on` | all | Spot on. |
| `praise_great_job` | all | Thank you. Your answer is saved. |
| `try_again_clue` | all | Not quite yet. Look again and try once more. |
