# Voice script — Exploring Modern Lifestyles

Written in stage 4 (`lesson-authoring` workflow): one line per clip, its id and its exact words. The table is
`voice_lines.json` as it stands on 2026-12-22. Every clip below is in `res/audio/` and plays in the lesson.

## Production

- **Voice:** Sulafat, British RP (`en-GB`), one teacher narrator. Made in Google AI Studio (Gemini TTS) through the
  user's Chrome (Claude in Chrome), as the user asked. No `speechSynthesis`, no other voice.
- **Recording:** lines were read in batches with long pauses between them, downloaded as WAV, and cut at the pauses
  (the cut points are chosen so each piece's length fits its words). Every clip was then checked by speech recognition
  (Parakeet) against its line: all 99 held the right words at stage 4. One take repeated a phrase (`guide_boost_tfng_b`)
  and was cut after "given."; ten clips had a stray sound at an edge and were trimmed.
- **Mastering:** clips of 1.5 s or more: two-pass `loudnorm` I=-16 LUFS, TP=-1.5, LRA=11. Clips under 1.5 s:
  peak-normalised to -1.5 dBFS (never `loudnorm`). All: 24 kHz mono, 48 kbps MP3.
- **Stock clips** (from the shared set, same voice): .
- **Passages** `read_p1`, `read_p2`, `read_p3` are the Student Book text (pp. 21-22) read whole; their word timings come
  from `python scripts/audio_timings.py subjects/english/lessons/eb11-u1-l2-reading/res` (103 clips aligned, 0 failed).
- **Word bank:** `res/audio/read_ar_wordbank.mp3` with `res/js/wordbank.js`: the 261 different words of the three
  passages, each peak-normalised to -1.5 dBFS, 250 ms of digital silence between words. The words were recorded in
  shuffled batches of twelve (read in passage order, the voice ran them together). Cuts are checked by recognition so
  no cut falls inside a word.
  - **For a human ear in review:** the recogniser cannot confirm some short British words said alone. It heard
    `all` as "or", `than` as "then", `per` as "puh", `pressures` as "precious" (two takes) and `endorphins` as
    "in dolphins". These are likely recogniser limits, not wrong takes, but a person should listen to them.

## Lines (100 clips)

| # | Clip id (`res/audio/<id>.mp3`) | Screen | Kind | Length | Exact words |
|---|---|---|---|---|---|
| 1 | `guide_scr_hook` | `scr_hook` | guide | 8.9 s | Modern life moves faster than ever. Look at the three pictures and the title. Choose what the article will mainly be about. |
| 2 | `guide_scr_card_wellbeing` | `scr_card_wellbeing` | guide | 10.0 s | Look at Ali with his family by the Nile. He walks, eats well and feels calm and happy. Tap the answer that matches the picture. |
| 3 | `word_wellbeing` | `scr_card_wellbeing` | word | 1.0 s | Well-being. |
| 4 | `word_welcome` | `scr_card_wellbeing` | word | 0.8 s | Welcome. |
| 5 | `word_wedding` | `scr_card_wellbeing` | word | 0.7 s | Wedding. |
| 6 | `card_wellbeing_sound` | `scr_card_wellbeing` | card | 5.5 s | Well-being. Well-being means being healthy, comfortable and happy. |
| 7 | `hint_wellbeing_anchor` | `scr_card_wellbeing` | hint | 5.5 s | Look at the picture again. Is it about money, or about how he feels? |
| 8 | `card_wellbeing_ccq` | `scr_card_wellbeing` | ccq | 2.3 s | Is well-being only about the body? |
| 9 | `hint_wellbeing_boundary` | `scr_card_wellbeing` | hint | 6.3 s | Remember the meaning: healthy, comfortable and happy. Is happy about the body? |
| 10 | `guide_scr_card_sedentary` | `scr_card_sedentary` | guide | 9.3 s | Look at Karim on the sofa and at the clock. He sits there for six hours a day. Tap the answer that matches the picture. |
| 11 | `word_sedentary` | `scr_card_sedentary` | word | 0.9 s | Sedentary. |
| 12 | `word_secondary` | `scr_card_sedentary` | word | 0.9 s | Secondary. |
| 13 | `word_century` | `scr_card_sedentary` | word | 0.9 s | Century. |
| 14 | `card_sedentary_sound` | `scr_card_sedentary` | card | 5.3 s | Sedentary. A sedentary life has very little physical movement. |
| 15 | `hint_sedentary_anchor` | `scr_card_sedentary` | hint | 3.8 s | Look at the clock and the sofa. Is Karim moving much? |
| 16 | `card_sedentary_ccq` | `scr_card_sedentary` | ccq | 5.3 s | Sami rests for ten minutes after football. Is his lifestyle sedentary? |
| 17 | `hint_sedentary_boundary` | `scr_card_sedentary` | hint | 5.0 s | Think of Karim on the sofa all day. Is Sami’s day like Karim’s? |
| 18 | `guide_scr_card_mindfulness` | `scr_card_mindfulness` | guide | 8.8 s | Look at Youssef by the window. His phone is face down, and he notices only his breathing. Tap the answer that matches the picture. |
| 19 | `word_mindfulness` | `scr_card_mindfulness` | word | 1.2 s | Mindfulness. |
| 20 | `word_kindness` | `scr_card_mindfulness` | word | 1.3 s | Kindness. |
| 21 | `word_carefulness` | `scr_card_mindfulness` | word | 1.2 s | Carefulness. |
| 22 | `card_mindfulness_sound` | `scr_card_mindfulness` | card | 5.4 s | Mindfulness. Mindfulness means paying careful attention to the present moment. |
| 23 | `hint_mindfulness_anchor` | `scr_card_mindfulness` | hint | 4.7 s | Look at the picture. Is his mind on now, or on later? |
| 24 | `card_mindfulness_ccq` | `scr_card_mindfulness` | ccq | 3.2 s | Is scrolling on your phone while you eat mindful? |
| 25 | `hint_mindfulness_boundary` | `scr_card_mindfulness` | hint | 6.4 s | Where is your attention when you scroll? On your food, or on the screen? |
| 26 | `guide_scr_card_processed` | `scr_card_processed` | guide | 8.2 s | Look at the packets on the shelf. A factory made these foods and added sugar and salt. Tap the answer that matches the picture. |
| 27 | `word_processed_food` | `scr_card_processed` | word | 1.3 s | Processed food. |
| 28 | `word_fast_food` | `scr_card_processed` | word | 1.2 s | Fast food. |
| 29 | `word_seafood` | `scr_card_processed` | word | 1.0 s | Seafood. |
| 30 | `card_processed_sound` | `scr_card_processed` | card | 7.2 s | Processed food. Processed food has been changed, often with sugar, salt or chemicals. |
| 31 | `hint_processed_anchor` | `scr_card_processed` | hint | 4.3 s | Was the apple changed, or does it come from the tree as it is? |
| 32 | `card_processed_ccq` | `scr_card_processed` | ccq | 2.5 s | Is a fresh tomato processed food? |
| 33 | `hint_processed_boundary` | `scr_card_processed` | hint | 4.7 s | Processed food has been changed. Has anyone changed the tomato? |
| 34 | `guide_scr_gist` | `scr_gist` | guide | 7.7 s | Read each part quickly and silently. Then choose its main idea. You can listen to the part after you answer. |
| 35 | `read_p1` | `scr_gist` | passage | 61.2 s | Health experts regularly recommend that teenagers do at least 60 minutes of moderate-to-hard physical activity every day. This doesn’t necessarily mean competitive sport. Activities such as cycling to school, swimming, or even a brisk walk, all count towards the daily target. What makes exercise particularly powerful is its effect on the brain: physical activity causes the release of endorphins, chemicals that reduce feelings of stress and anxiety at the same time as boosting mood and self-confidence. Furthermore, teenagers who exercise regularly tend to sleep more deeply and report higher levels of concentration during school hours. Despite these well-documented benefits, a landmark WHO-led study found that more than 80% of teenagers worldwide fail to meet the recommended daily activity levels, largely due to sedentary screen-based habits. |
| 36 | `read_p2` | `scr_gist` | passage | 66.9 s | A balanced diet is widely seen as the foundation of physical and mental well-being. Nutritionists advise that teenagers consume a varied range of fruits, vegetables, whole grains, lean proteins, and healthy fats, while limiting their intake of processed foods, too much sugar, and high-caffeine drinks. Poor nutrition has been directly linked to fatigue, difficulty concentrating, and mood changes, all of which affect academic performance. Sleep is equally important, but it is often underestimated. Teenagers require from eight to ten hours of sleep per night to support brain development, emotional control, and physical recovery. Research published in the journal Sleep Medicine found that teenagers who slept fewer than seven hours per night were more likely to report symptoms of anxiety and depression. Setting up a regular bedtime routine, such as avoiding screens for one hour before sleeping, has been shown to improve sleep quality. |
| 37 | `read_p3` | `scr_gist` | passage | 67.6 s | In recent years, mindfulness has moved from specialist wellness programs into common education. Mindfulness involves paying deliberate attention to the present moment, and can take many forms: meditation, slow breathing exercises, yoga, or simply sitting quietly without a device. Studies suggest that even ten minutes of daily mindfulness practice leads to measurable reductions in stress hormones over a period of four to six weeks. Alongside mindfulness, social connection plays a very important role in emotional health. Spending quality time with friends and family — face to face rather than through screens — has been shown to reduce loneliness and build the emotional resilience needed to cope with life’s pressures. Finally, many psychologists advise us to be conscious not only of what we eat, but also of the media, products, and information we absorb daily. |
| 38 | `guide_scr_summary_p1` | `scr_summary_p1` | guide | 8.2 s | The book asks for one sentence that sums up part 1. Choose the sentence that covers the whole part, not one example. |
| 39 | `guide_scr_read_p1` | `scr_read_p1` | guide | 7.9 s | Read part 1 again, more slowly. Answer each question, and tap the sentence in the text when you are asked. |
| 40 | `guide_scr_read_p2` | `scr_read_p2` | guide | 7.9 s | Read part 2 again, more slowly. Answer each question, and tap the sentence in the text when you are asked. |
| 41 | `guide_scr_ladder_function` | `scr_ladder_function` | guide | 10.0 s | Why does the writer mention cycling, swimming and walking? Answer each short question. Your answers build the idea, step by step. |
| 42 | `ccq_lf1` | `scr_ladder_function` | ccq | 3.5 s | What do experts say teenagers need every day? |
| 43 | `hint_lf1` | `scr_ladder_function` | hint | 4.7 s | Read the first sentence. Does it say sport, or physical activity? |
| 44 | `ccq_lf2` | `scr_ladder_function` | ccq | 3.6 s | Does that activity have to be a competitive sport? |
| 45 | `hint_lf2` | `scr_ladder_function` | hint | 6.6 s | Read the sentence that starts with This. What does doesn’t necessarily mean tell you? |
| 46 | `ccq_lf3` | `scr_ladder_function` | ccq | 3.9 s | The words such as tell us the activities are… |
| 47 | `hint_lf3` | `scr_ladder_function` | hint | 6.4 s | Reasons answer why. Do these three activities explain why, or show what counts? |
| 48 | `ccq_lf4` | `scr_ladder_function` | ccq | 4.1 s | So the writer mentions them to show that… |
| 49 | `hint_lf4` | `scr_ladder_function` | hint | 6.7 s | Does the text tell us what teenagers like? Why would the writer choose ordinary activities? |
| 50 | `rule_lf` | `scr_ladder_function` | rule | 9.0 s | Sixty minutes a day, then not only sport, then such as brings examples, then everyday activity counts. |
| 51 | `guide_scr_who_purpose` | `scr_who_purpose` | guide | 9.5 s | Part 1 gives the benefits of exercise, then a big study. Choose why the writer mentions the study straight after the benefits. |
| 52 | `guide_scr_review` | `scr_review` | guide | 7.4 s | Welcome back. Here is a quick look back at part 2 before we go on. Choose what the sleep study found. |
| 53 | `guide_scr_ladder_tfng` | `scr_ladder_tfng` | guide | 7.9 s | True, false or not given? Answer each short question about the text. Your answers build the rule, step by step. |
| 54 | `stmt_lt1` | `scr_ladder_tfng` | statement | 4.2 s | Teenagers need eight to ten hours of sleep a night. |
| 55 | `ccq_lt1` | `scr_ladder_tfng` | ccq | 3.1 s | Does the text say the same thing, in other words? |
| 56 | `hint_lt1` | `scr_ladder_tfng` | hint | 5.0 s | Need and require are different words. Do they mean the same here? |
| 57 | `stmt_lt2` | `scr_ladder_tfng` | statement | 4.9 s | Most teenagers worldwide do enough exercise every day. |
| 58 | `ccq_lt2` | `scr_ladder_tfng` | ccq | 2.7 s | Does the text agree, or say the opposite? |
| 59 | `hint_lt2` | `scr_ladder_tfng` | hint | 7.4 s | The words teenagers and worldwide match. Read on: do they meet the levels, or fail to? |
| 60 | `stmt_lt3` | `scr_ladder_tfng` | statement | 2.8 s | Boys exercise more than girls. |
| 61 | `ccq_lt3` | `scr_ladder_tfng` | ccq | 3.9 s | Find the sentence about boys and girls. Is there one? |
| 62 | `hint_lt3` | `scr_ladder_tfng` | hint | 6.8 s | Is that in the article, or something you have heard? Search the text for boys or girls. |
| 63 | `ccq_lt4` | `scr_ladder_tfng` | ccq | 3.9 s | When the text says nothing about it, the answer is… |
| 64 | `hint_lt4` | `scr_ladder_tfng` | hint | 4.4 s | What did you find when you searched the text for boys or girls? |
| 65 | `rule_lt` | `scr_ladder_tfng` | rule | 7.8 s | True: the text says it. False: the text says the opposite. Not Given: the text says nothing. |
| 66 | `guide_scr_tfng` | `scr_tfng` | guide | 8.3 s | Read each statement from the book. Choose True, False or Not Given, then tap the sentence that decides it. |
| 67 | `guide_scr_context_words` | `scr_context_words` | guide | 6.7 s | Three more words are in bold in your book. Read the sentence around each one and choose what it means. |
| 68 | `guide_scr_type_sedentary` | `scr_type_sedentary` | guide | 6.9 s | Karim spends six hours a day on the sofa. Type the missing word that describes his lifestyle. |
| 69 | `model_sedentary` | `scr_type_sedentary` | model | 6.2 s | Karim spends six hours a day on the sofa. His doctor says his lifestyle is too sedentary. |
| 70 | `guide_scr_infer` | `scr_infer` | guide | 10.3 s | The last sentence asks us to be conscious of what we absorb. Choose why psychologists might call mindful consumption an important skill. |
| 71 | `guide_scr_jre_build` | `scr_jre_build` | guide | 9.2 s | Which habit matters most? Build a strong answer in three parts: your claim, your reason, then evidence from the text. |
| 72 | `model_jre_sleep` | `scr_jre_build` | model | 10.6 s | I believe sleep is the most important habit. This is because it supports the brain and emotions. The text shows that teenagers who sleep less report more anxiety. |
| 73 | `guide_scr_speak_jre` | `scr_speak_jre` | guide | 9.5 s | Listen to the teacher three times, then record each sentence. Stress the key words: believe, because and shows. |
| 74 | `speak_jre_1` | `scr_speak_jre` | speak | 3.3 s | I believe sleep is the most important habit. |
| 75 | `speak_jre_2` | `scr_speak_jre` | speak | 2.8 s | This is because it supports the brain and emotions. |
| 76 | `speak_jre_3` | `scr_speak_jre` | speak | 4.5 s | The text shows that teenagers who sleep less report more anxiety. |
| 77 | `guide_scr_jre_talk` | `scr_jre_talk` | guide | 12.5 s | Which habit is most important for teenagers today? Choose a habit, a reason and a sentence from the text. Then give your view aloud to a classmate who disagrees. |
| 78 | `guide_scr_value` | `scr_value` | guide | 8.2 s | It is one o’clock at night, and you have a test tomorrow. Your friend messages you: one more episode? Choose what you would do. |
| 79 | `guide_scr_fc1` | `scr_fc1` | guide | 8.1 s | This is the final check: one try for each question, and no hints. Choose the sentence that best sums up part 3. |
| 80 | `guide_scr_fc2` | `scr_fc2` | guide | 9.7 s | Part 3 says: mindfulness involves paying deliberate attention to the present moment, and can take many forms. Choose what can take many forms. |
| 81 | `guide_scr_fc3` | `scr_fc3` | guide | 7.1 s | Here is a sentence from part 2 with one word missing. Read part 2 and choose the missing word. |
| 82 | `guide_scr_fc4` | `scr_fc4` | guide | 5.3 s | Read the statement and think about part 3. Choose True, False or Not Given. |
| 83 | `guide_scr_fc4e` | `scr_fc4e` | guide | 4.7 s | Now show the evidence. Choose the sentence from part 3 that decides it. |
| 84 | `guide_scr_fc5` | `scr_fc5` | guide | 5.8 s | Read the next statement and think about the whole article. Choose True, False or Not Given. |
| 85 | `guide_scr_fc6` | `scr_fc6` | guide | 8.8 s | Part 3 lists meditation, slow breathing exercises, yoga and sitting quietly. Choose why the writer gives this list. |
| 86 | `guide_scr_fc7` | `scr_fc7` | guide | 5.5 s | A health expert gave the swimming team some advice about food. Type the missing word. |
| 87 | `guide_scr_fc8` | `scr_fc8` | guide | 5.0 s | Read the sentence about a regular bedtime. Choose what the sentence means. |
| 88 | `guide_scr_fc9` | `scr_fc9` | guide | 8.7 s | Last one. Build a three-part answer about time with others: your claim, your reason, then evidence from the text. |
| 89 | `gate_intro` | `scr_mastery_gate` | guide | 4.9 s | You finished the final check. Tap Check My Mission to see your next step. |
| 90 | `gate_pass` | `scr_mastery_gate` | stock | 4.0 s | Well done. You showed every reading skill. Tap Continue. |
| 91 | `gate_remedial` | `scr_mastery_gate` | stock | 4.8 s | Let's look at the six reading keys together, then try one more check. |
| 92 | `guide_scr_mastery_remedial` | `scr_mastery_remedial` | guide | 6.3 s | Let’s look at the keys again. Read the key for each skill, then tap Check again for one more check. |
| 93 | `recheck_guide` | `scr_mastery_recheck` | guide | 3.9 s | One more check for each skill you missed. Choose the right answer. |
| 94 | `recheck_pass` | `scr_mastery_recheck` | stock | 4.6 s | Well done. You used the reading keys. Tap Continue. |
| 95 | `recheck_not_yet` | `scr_mastery_recheck` | stock | 7.2 s | Good try. You worked hard today. Your teacher will help you practise the reading keys. Tap Continue. |
| 96 | `finale_celebrate` | `scr_finale` | guide | 9.7 s | Well done. You read for the main ideas, found evidence and gave your view. Open Performance Tasks and Assessments, Lesson 2, next. |
| 97 | `finale_keep_going` | `scr_finale` | stock | 8.9 s | Good work today. You read a real article and gave your view. Your teacher will help you practise the parts that need more time. |
| 98 | `guide_boost_tfng_a` | `boost_tfng_a` | guide | 7.2 s | Here is one more pair to practise. Think about part 2. Choose True, False or Not Given. |
| 99 | `guide_boost_tfng_b` | `boost_tfng_b` | guide | 7.5 s | Now the second statement of the pair. Think about part 2 again. Choose True, False or Not Given. |
| 100 | `guide_challenge_despite` | `challenge_despite` | guide | 8.8 s | A challenge for you. Read the sentence from part 1 again. Choose the word that shows the result is surprising after the benefits. |

## Review round 1 re-recording (2026-12-22)

Fifteen lines changed after the independent review (round 1) and one is new (`guide_scr_fc4e`). They were
recorded the same way: Sulafat (en-GB), the same style prompt, Google AI Studio in Chrome, two batches of eight
(b15, b16) cut at their pauses, then the same loudness and encoding. Speech recognition matched every clip's words;
on `guide_scr_jre_talk` it did not hear "today" in two takes, but the second take has a separate 0.4 s word after
"teenagers" where "today" falls, so the take was kept. A person should listen to that clip once.

## Pictures (`res/assets/`)

Made in Google AI Studio (Nano Banana 2, `gemini-3.1-flash-image`) through the user's Chrome, in one flat illustration
style with an Egyptian setting. Every picture was looked at before use (`media-generation-workflow.md` G.8): only men
and boys, in modest clothes; no pigs, no alcohol, no brand names; no words except the label "TEST" and weekday names on
the timetable in `value_1am.jpg` (the first take had made-up letters on the book spines; it was redrawn with plain spines).

| File | Size | Shows |
|---|---|---|
| `hook_strip.jpg` | 1280x714 | Three moments of a teenager's day (hook) |
| `card_wellbeing.jpg` | 960x717 | Ali with his family by the Nile, calm and happy |
| `card_sedentary.jpg` | 960x717 | A boy on a sofa with a games controller in front of the TV; the wall clock shows hours have passed |
| `card_mindfulness.jpg` | 960x717 | A boy sitting quietly by a window, eyes closed, phone face down |
| `card_processed.jpg` | 960x717 | A shop shelf of crisps, sweets, biscuits and fizzy drinks; blank labels |
| `banner_p1.jpg` | 1280x714 | Two boys cycling and one walking briskly to school |
| `banner_p2.jpg` | 1280x714 | A healthy dinner tray beside a bed at night, phone far from the bed |
| `banner_p3.jpg` | 1280x714 | Two friends talking at a cafe table, phones face down |
| `gloss_brisk.jpg` | 1280x714 | A boy walking fast, with motion lines |
| `gloss_endorphins.jpg` | 1280x714 | A boy after a run, and a simple brain cutaway with golden sparkles |
| `gloss_fatigue.jpg` | 1280x714 | A boy yawning at his desk |
| `gloss_lean_proteins.jpg` | 1280x714 | Chicken, fish, lentils, beans, eggs, yoghurt |
| `gloss_resilience.jpg` | 1280x714 | A boy getting up after a fall on the pitch, a friend's hand |
| `gloss_face_to_face.jpg` | 1280x714 | A boy and his grandfather talking on a bench |
| `value_1am.jpg` | 1280x714 | A dark bedroom at 1:00, a phone glowing on the bed, books for tomorrow's test |

**Fact pictures** (A4.7), drawn as SVG from the figures in the text, not generated:
`fact_sleep_clock.svg` (8-10 hours of sleep a night; fewer than 7 linked to more anxiety and depression, Part 2) and
`fact_timeline.svg` (10 minutes a day for 4-6 weeks lowers stress hormones, Part 3).

**Change from the plan (§6):** the plan named a real Wikimedia photo for *processed food*. The two open-licence shelf
photos found both failed: one showed crisp packets printed with photos of people, including women not in hijab (G.8),
and the other showed only bottled drinks. The card is drawn instead, with blank labels.
