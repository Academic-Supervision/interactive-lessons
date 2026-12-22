# Plan — Exploring Modern Lifestyles (`eb11-u1-l2-reading`)

| | |
|---|---|
| Lesson code | `EB11.U1.READ.P21` |
| Brief | `subjects/english/knowledge/curriculum/briefs/eb11-u1-l2-reading.md` |
| Status | sent 2026-12-22 · approved on 2026-12-22 |

## 1. Intake and scope

| Field | Value | Checked against |
|---|---|---|
| Course and grade | English, Egyptian Baccalaureate, 2nd Year (grade 11), term 1; Bayan `3-eg_eng`; teens 16–17 | Student Book cover and title page (PDF pp. 1–2) |
| Level | **B1+ assumed** (texts about B2). The book prints no CEFR level: **to confirm with this plan.** | Text read in full; no level stated in the book's introduction (pp. 4–9) |
| Unit and lesson | Unit 1 *Living Well in a Complex World*, Section A, **1.2 Exploring Modern Lifestyles**; Bayan lesson 2 `U1.LIFESTYLES` *Reading: Exploring Modern Lifestyles* | Contents (p. 10), section opener (p. 21), `3-eg_eng_lesson map.json` order 2 |
| Student Book pages | **21–25**: opening paragraph, inquiry and discussion questions, JRE side prompts (21–22); the article *Habits for a Healthy Lifestyle* in three parts (21–22); Comprehension Check A and B (23); Vocabulary 1 (24); Speaking (25) | Pages read one by one at 130 dpi. `lesson-plan-2nd-sec.md` gives "SB pp. 16–19" for this lesson: **that is wrong for this PDF**; the printed pages are 21–25. |
| Not in this lesson | *Grammar Focus* and *Grammar in Context* (24–25) → Bayan lesson 3 `U1.PARTREL`. *Presentation Task*, *Writing*, *Writing Task* (26–27) → lesson 7 `U1.ANALYTICAL` (the course map's note: taught in 1.2, practised in 1.3, tested in 1.5). The inquiry question (collectivist vs. individualistic cultures) has no answer in the text; it stays a class discussion. | Course map notes; p. 21 |
| Workbook pages (isolation only) | No Workbook. The practice book *Performance Tasks and Assessments* **pp. 4–7** (*Lesson 2*) was read only to keep its items out (`A2.2`); see §6. The finale invites learners to it. | `Eng-L1-EB-Assessments-1.pdf` pp. 3–7 |
| Text | The book's words, letter by letter, into `source/book.md` at build (`A2.1`, `fidelity_check`). The Bayan text differs in three places (brief); the book wins. | p. 21–22 against `3-eg_eng_texts.json` |
| Missions | About 31 screens the learner sees, so **two missions and the final check** (`A3.2`): Mission 1 *Read for meaning* (screens 1–11, save point after 11); Mission 2 *Think with the text* (12–21, opens with a short review); then the final check. All built in one pass. | — |

## 2. Objectives

| Code | Type | Can-do statement | Bayan codes | Final-check item(s) |
|---|---|---|---|---|
| O1 | cognitive | I can say what a part of an article is mainly about and choose the sentence that sums it up. | R.MAIN | FC1 |
| O2 | cognitive | I can find details in the text and say what words like *this* and *which* refer to. | R.DETAIL, R.REF | FC2, FC3 |
| O3 | cognitive | I can decide whether a statement is true, false or not given, and show the line that decides it. | R.TFNG, R.EVIDENCE | FC4, FC5 |
| O4 | cognitive | I can explain why the writer mentions an example or a fact, and infer what the text means but does not say. | R.FUNCTION, R.INFER | FC6 |
| O5 | cognitive | I can understand and use the section's seven words: *well-being, sedentary, mindfulness, nutritionist, underestimated, measurable, processed food*. | V.DEFINE, V.CONTEXT, R.VOCINFER | FC7, FC8 |
| O6 | skill | I can give my view on a healthy habit with a claim, a reason and evidence from the text (JRE). | R.EVIDENCE (speaking, p. 25) | FC9 |
| A1 | affective | I take responsibility for my own sleep and screen habits, and help a friend do the same. | — | — |

## 3. Vocabulary triage

The book's word list is seven words (p. 24). Four block the reading tasks and are taught before reading; the other three are bold in the text with clear context clues, so they are worked out after reading (R.VOCINFER), as the book does (`B2.2` cap of 3–5).

| Word | Tier | Why (blocks which task) | Picture or context |
|---|---|---|---|
| well-being | 1, taught before reading | In the title of the unit, part 2 and the speaking; every main-idea option uses it | Generated: an Egyptian teen walking with his family on the Nile corniche at sunset, relaxed and smiling |
| sedentary | 1, taught before reading | The WHO sentence (part 1) and the writer's-purpose item depend on it | Generated: a teen boy on a sofa with a phone, the clock showing many hours gone |
| mindfulness | 1, taught before reading | Part 3's main idea and the T/F/NG items on it | Generated: a teen boy sitting quietly by a window, eyes closed, phone face down (no yoga or meditation poses, `G.8`) |
| processed food | 1, taught before reading | Part 2's main idea; *mindful consumption* item | Real photograph (open licence): packets of crisps, sweets and fizzy drinks on a shelf, labels checked (`G.8`) |
| nutritionist | 1, worked out after reading | Context: *Nutritionists advise that teenagers consume…* | In the text (bold); picture on the context screen |
| underestimated | 1, worked out after reading | Context: *Sleep is equally important, but it is often underestimated.* | In the text (bold) |
| measurable | 1, worked out after reading | Context: *…leads to measurable reductions in stress hormones…* | In the text (bold) |
| brisk | 2, gloss | Part 1 | Gloss: *quick and full of energy* + picture |
| endorphins | 2, gloss | Part 1 | Gloss: *body chemicals that make you feel good* + cutaway |
| fatigue | 2, gloss | Part 2 | Gloss: *a feeling of being very tired* + picture |
| lean proteins | 2, gloss | Part 2 | Gloss: *meat, fish or beans with little fat* + picture |
| resilience | 2, gloss | Part 3 | Gloss: *the strength to recover from problems* + picture |
| face to face | 2, gloss | Part 3 | Gloss: *together in the same place* + picture |

Arabic-L1 sound notes for the cards (pronunciation profile): *processed* /ˈprəʊsest/ said with /b/; extra vowels in *mindfulness*; stress moved to the end of *SEDentary* and *well-BEING*. Each card's sound squares and stress bar target these.

## 4. Discovery ladders

Misconception codes: the error bank has no reading-skill codes, so these are new, named from the evidence and remedy notes of the Bayan objectives (`R.TFNG`, `R.EVIDENCE`, `R.FUNCTION`) and the teacher lens §2.4 root causes.

### Ladder 1 — True, False or Not Given (screen 13, `ccq_ladder`)

Statements are the lesson's own, not the book's (the book's statements are practised on screen 14).

| Target sentence or word | Rung and ordered CCQ | Wrong option and its misconception | Exact written and spoken hint |
|---|---|---|---|
| Statement: *Teenagers need eight to ten hours of sleep a night.* Text: *Teenagers require from eight to ten hours of sleep per night…* | **anchor:** Does the text say the same thing, in other words? (Yes · No) | No — `ERR_PARAPHRASE_MISS` | Need and require are different words. Do they mean the same here? |
| Statement: *Most teenagers worldwide do enough exercise every day.* Text: *…more than 80% of teenagers worldwide fail to meet the recommended daily activity levels…* | **contrast:** Does the text agree, or say the opposite? (It agrees · It says the opposite) | It agrees — `ERR_KEYWORD_MATCH` | The words teenagers and worldwide match. Read on: do they meet the levels, or fail to? |
| Statement: *Boys exercise more than girls.* | **bridge:** Find the line about boys and girls. (There is one · There is none) | There is one — `ERR_WORLD_KNOWLEDGE` | Is that in the article, or something you have heard? Search the text for boys or girls. |
| The three cases on the breadcrumb: ✓ same idea → True · ✓ opposite idea → False · ✓ no line → ? | **lock:** When the text says nothing about it, the answer is… (Not Given · False) | False — `ERR_NG_AS_FALSE` | False needs a line that says the opposite. Did you find any line at all? |

Breadcrumb after the lock: *True: the text says it · False: the text says the opposite · Not Given: the text says nothing.*

### Ladder 2 — Why the writer mentions a detail (screen 10, `ccq_ladder`)

| Target sentence or word | Rung and ordered CCQ | Wrong option and its misconception | Exact written and spoken hint |
|---|---|---|---|
| *Activities such as cycling to school, swimming, or even a brisk walk, all count towards the daily target.* | **anchor:** Is cycling to school a competitive sport? (Yes · No) | Yes — `ERR_FUNCTION_SPORT` | Do you race anyone when you cycle to school? Think of a normal school morning. |
| The sentence before: *This doesn't necessarily mean competitive sport.* | **contrast:** The sentence before says exercise does not have to be… (competitive sport · every day) | every day — `ERR_MISREAD_NEGATION` | Read the words after doesn't necessarily mean. What does exercise not have to be? |
| *such as* | **bridge:** The words such as tell us the activities are… (examples · reasons) | reasons — `ERR_FUNCTION_EVIDENCE` | Reasons answer why. Do these three activities explain why, or show what counts? |
| — | **lock:** So the writer mentions them to show that… (everyday activity counts too · teenagers like swimming) | teenagers like swimming — `ERR_FUNCTION_TOPIC` | Does the text tell us what teenagers like? Why would the writer choose ordinary activities? |

Breadcrumb after the lock: *Not sport → after "doesn't have to be sport" → such as = examples → they show that everyday activity counts.*

### Ladder 3 — The four key words (cards 2–5, `vocab_flip`, Beat 1 and Beat 4)

| Target sentence or word | Rung and ordered CCQ | Wrong option and its misconception | Exact written and spoken hint |
|---|---|---|---|
| **well-being** (*a state of being comfortable, healthy, and happy*) | **meaning_anchor:** Ali walks, eats well and feels calm and happy. How is he? (He feels good in body and mind · He is very rich) | He is very rich — `ERR_VOCAB_WEALTH` | Look at the picture again. Is it about money, or about how he feels? |
| | **boundary:** Is well-being only about the body? (No · Yes) | Yes — `ERR_VOCAB_BODY_ONLY` | Remember the meaning: healthy, comfortable and happy. Is happy about the body? |
| **sedentary** (*involving little physical movement*) | **meaning_anchor:** Karim sits on the sofa for six hours a day. His day has… (little movement · a lot of movement) | a lot of movement — `ERR_VOCAB_OPPOSITE` | Look at the clock and the sofa. Is Karim moving much? |
| | **boundary:** Sami rests for ten minutes after football. Is his lifestyle sedentary? (No · Yes) | Yes — `ERR_VOCAB_ONE_REST` | Sedentary describes a habit of sitting, not one short rest. What does Sami do before he rests? |
| **mindfulness** (*paying careful attention to the present moment*) | **meaning_anchor:** Youssef sits quietly and notices only his breathing. He is thinking about… (this moment · tomorrow's test) | tomorrow's test — `ERR_VOCAB_FUTURE` | Look at the picture. Is his mind on now, or on later? |
| | **boundary:** Is scrolling on your phone while you eat mindful? (No · Yes) | Yes — `ERR_VOCAB_BUSY_MIND` | Where is your attention when you scroll? On your food, or on the screen? |
| **processed food** (*food changed from its natural state, often with sugar, salt or chemicals added*) | **meaning_anchor:** Which food has been changed in a factory? (a packet of crisps · a fresh apple) | a fresh apple — `ERR_VOCAB_OPPOSITE` | Was the apple changed, or does it come from the tree as it is? |
| | **boundary:** Is a fresh tomato processed food? (No · Yes) | Yes — `ERR_VOCAB_ANY_FOOD` | Processed food has been changed. Has anyone changed the tomato? |

**Tests**
- **Swap test:** Ladder 1: the lock needs both earlier cases to name the third, and the contrast needs the anchor's "same idea" first, so any swap leaves a rung unanswerable. Ladder 2: the bridge (*examples*) only makes sense once the contrast has said what exercise need not be; the lock needs the bridge. Ladder 3: the boundary tests the edge of a meaning the anchor has just fixed; swapped, the learner would judge an edge before knowing the centre.
- **Inevitability test:** Ladder 1: after *same → True* and *opposite → False*, a statement with no line can only be the third answer, so *Not Given* follows before it is stated. Ladder 2: *not sport* + *doesn't have to be sport* + *such as = examples* leaves one function: showing that ordinary activity counts. Ladder 3: each anchor picture forces the meaning; the boundary only trims it.
- **Zero-contradiction test:** every hint points back to the text or the picture and names its own mistake (paraphrase, keyword match, outside knowledge, false vs silence; sport, negation, reason vs example, topic; wealth, body only, opposite, one rest, future, busy mind, any food). No hint states the answer, and none says something the text does not.

## 5. Screen plan

Task lines follow `A8` (verb first, ≤ 10 words); every screen where the learner acts has a guide line in Sulafat. Practice options are shuffled with the anti-streak rule except True / False / Not Given, which keep a fixed order (`A9.5`). Every wrong option below carries its misconception code and its own hint (practice) or none (final check).

### Mission 1 — Read for meaning

| # | Stage (A3) | Tool or screen type | Objective | What the learner does |
|---|---|---|---|---|
| 1 | Hook (B3.2) | `mcq` with a picture | O1 | Sees the book's opening line *Modern life moves faster than ever* and a three-picture strip (cycling to school, a balanced plate, a teen asleep). Task: *Choose what the article will mainly be about.* ✔ Everyday habits that keep teenagers healthy. ✘ How social media changes how we see ourselves — `ERR_PREVIOUS_TOPIC`, hint: *That was the last section. Which word in the title names this topic?* ✘ How to train for a sports competition — `ERR_PICTURE_ONLY`, hint: *Look at all three pictures. Do they all show sport?* |
| 2 | Pre-teach (B2.3) | `vocab_flip` (own) | O5 | Key Word 1 *well-being*: meaning first with Noro pointing at the picture → three sound squares (*well-being · welcome · wedding*) → listen 3×, record 5 s, compare → flip: written form, stress *well-BE-ing*, boundary CCQ (Ladder 3). |
| 3 | Pre-teach | `vocab_flip` | O5 | Key Word 2 *sedentary* (squares *sedentary · secondary · century*; stress *SED-en-tary*). |
| 4 | Pre-teach | `vocab_flip` | O5 | Key Word 3 *mindfulness* (squares *mindfulness · kindness · carefulness*). |
| 5 | Pre-teach | `vocab_flip` | O5 | Key Word 4 *processed food* (squares *processed food · fast food · seafood*; /p/ not /b/). |
| 6 | Gist read (B3.3) | `ajyal_reader`, whole article, silent first | O1 | Task before text: *Read quickly. Choose the main idea of each part.* One task per part (below). Listening unlocks after the tasks. |
| 7 | Gist | `mcq` | O1 | The book's task *give a sentence that summarizes the main idea* of part 1, as a choice. ✔ Daily exercise helps teenagers' bodies and minds, but most do not get enough. ✘ Teenagers should cycle to school instead of taking the bus — `ERR_SUMMARY_DETAIL`, hint: *Cycling is one example. Does your choice cover the WHO study too?* ✘ Most teenagers now exercise for sixty minutes a day — `ERR_SUMMARY_DISTORT`, hint: *Check the last sentence. Do most teenagers meet the target, or fail to?* |
| 8 | Detail (B3.3, B3.5) | `ajyal_reader`, part 1 | O2 | (a) The book's task as *Tap the Evidence*: *Tap the three activities that count towards the target.* (b) *This* in *This doesn't necessarily mean competitive sport* refers to… ✔ doing at least 60 minutes of activity a day ✘ the release of endorphins — `ERR_REF_FORWARD`, hint: *This points back, not forward. Read the sentence just before it.* ✘ health experts — `ERR_REF_NEAREST_NOUN`, hint: *Can experts mean a sport? Look for an activity, not people.* (c) What does exercise do to the brain? ✔ It releases chemicals that lower stress and lift mood. ✘ It makes the brain need more sleep — `ERR_WRONG_LINK`, hint: *Sleep comes later, for the body. Which sentence names the brain?* ✘ It makes teenagers more competitive — `ERR_WORLD_KNOWLEDGE`, hint: *Is that in the text? Find the sentence with the word brain.* Each right answer lights its line (Evidence Spotlight). |
| 9 | Detail | `ajyal_reader`, part 2 | O2 | (a) In *…mood changes, all of which affect academic performance*, *which* refers to… ✔ fatigue, difficulty concentrating and mood changes ✘ fruits, vegetables and whole grains — `ERR_REF_FAR`, hint: *Which points to the nearest list. What does poor nutrition cause?* ✘ processed foods and sugar — `ERR_REF_WRONG_LIST`, hint: *Those foods are in the sentence before. Which list comes just before all of which?* (b) *Tap the sentence that says how long teenagers should sleep.* (c) Which habit improves sleep? ✔ no screens for an hour before bed ✘ going to bed after midnight at weekends — `ERR_INVENTED_DETAIL`, hint: *Find the words bedtime routine. What does the text say to avoid?* ✘ a big meal before sleeping — `ERR_WORLD_KNOWLEDGE`, hint: *Is food in the sleep sentences? Read the last sentence of part 2.* |
| 10 | Discovery (G.12) | `ccq_ladder` (own) | O4 | Ladder 2: four rungs with a breadcrumb; the text stays beside the rungs. |
| 11 | Guided practice | `mcq` | O4 | Why does the writer mention the WHO-led study straight after the benefits? ✔ to show a gap between what helps teenagers and what they do ✘ to add one more benefit of exercise — `ERR_FUNCTION_ADD`, hint: *Look at the word Despite. Does it add more of the same, or turn the idea?* ✘ to prove that teenagers dislike sport — `ERR_OVER_INFERENCE`, hint: *The text gives a reason for the low numbers. Is it dislike, or something else?* The 80 % fact is drawn as a bar (§6). **Save point.** |

### Mission 2 — Think with the text

| # | Stage (A3) | Tool or screen type | Objective | What the learner does |
|---|---|---|---|---|
| 12 | Review and fluency (A3.2, A5.4) | `mcq`, familiar language | O2 | *Quick look back.* Teenagers who slept fewer than seven hours were more likely to report… ✔ anxiety and depression ✘ better concentration — `ERR_DETAIL_SWAP`, hint: *Concentration was about exercise. What did the sleep study find?* ✘ more energy at school — `ERR_WORLD_KNOWLEDGE`, hint: *Is that in part 2? Find the journal Sleep Medicine.* |
| 13 | Discovery (G.12) | `ccq_ladder` | O3 | Ladder 1 (True / False / Not Given), breadcrumb builds the three cases. |
| 14 | Guided practice (A5.1) | `ajyal_reader`, whole article, T/F/NG fixed order | O3 | The book's table (p. 23): item 1 shown done as the book shows it (F + its justification). Items 2–5 as the book prints them, each a T/F/NG choice then *Tap the line that decides it*: 2 *exercise regularly… concentrate better* (T); 3 *According to the WHO, most teenagers… meet* (F); 4 *Sleep has little connection to emotional wellbeing* (F); 5 *Mindful consumption only refers to food choices* (F). One Not Given of the lesson's own (the book has none): *Teenagers in Egypt sleep fewer hours than teenagers in the USA* (NG), then the book's note as a choice: *What would the text need to say?* ✔ a comparison of sleep hours in the two countries ✘ the hours teenagers need — `ERR_NG_REASON_GIVEN`, hint: *The text gives that already. What is missing to compare Egypt and the USA?* Wrong T/F/NG choices: `ERR_NG_AS_FALSE`, `ERR_KEYWORD_MATCH`, `ERR_PARAPHRASE_MISS`, `ERR_WORLD_KNOWLEDGE`, each with a hint naming the line to check. **Booster** (A5.2, under 80 % on 13–14): one more False-or-Not-Given pair (`mcq`, 14b). |
| 15 | Vocabulary from context (R.VOCINFER) | `ajyal_reader`, the three bold words lit | O5 | *nutritionist*: ✔ a health expert who advises on what to eat ✘ a cook in a restaurant — `ERR_VOCAB_WRONG_FIELD`, hint: *In the sentence, do nutritionists cook, or advise?* ✘ a shop that sells healthy food — `ERR_VOCAB_PERSON_THING`, hint: *-ist names a person. Who advises in the sentence?* *underestimated*: ✔ not valued enough ✘ measured very carefully — `ERR_FALSE_FRIEND_ESTIMATE`, hint: *Read but before it: important, but… Is sleep given enough value?* ✘ talked about too much — `ERR_PREFIX_UNDER`, hint: *Under- means too little. Too little of what?* *measurable*: ✔ able to be noticed and counted ✘ very large — `ERR_VOCAB_SIZE`, hint: *Studies counted the hormones. Is the point size, or that it can be counted?* ✘ too small to notice — `ERR_VOCAB_OPPOSITE`, hint: *-able means it can be done. Can these changes be measured?* |
| 16 | Practice in context (B2.5) | `check`, type | O5 | *Type the missing word.* "Karim spends six hours a day on the sofa. His doctor says his lifestyle is too ___." → sedentary. Wrong answers with hints: *processed* — `ERR_VOCAB_COLLOCATION` (*Processed describes food. Which word describes a life with little movement?*); *mindful* — `ERR_VOCAB_MEANING` (*Mindful is about attention. Is Karim's problem attention, or movement?*). Then the model sentence plays (A7.3). |
| 17 | Inference (B3.4) | `mcq` | O4 | Why might psychologists call *mindful consumption* an important skill? ✔ What we read, watch and buy each day affects our well-being too. ✘ Eating less food makes everyone healthier. — `ERR_KEYWORD_MATCH`, hint: *Consume makes us think of food. What else does the last sentence say we take in?* ✘ Psychologists want people to buy fewer products. — `ERR_OVER_INFERENCE`, hint: *Does the text say what psychologists want people to buy? Stay with the last sentence.* **Challenge** (A5.2, all first tries right on 12–17): 17c *Despite these benefits…* — which word shows the writer is surprised? (Despite · Furthermore · largely). |
| 18 | Speaking: model and language bank (B5.1) | `check`, build | O6 | *Build the answer: claim, reason, evidence.* Tiles: *I believe sleep is the most important habit.* · *This is because it supports the brain and emotions.* · *The text shows that teenagers who sleep less report more anxiety.* · trap *Many teenagers enjoy staying up late.* — `ERR_EVIDENCE_NOT_IN_TEXT`, hint: *Is that line in the article? Evidence must come from the text.* Order error hint: *Start with your opinion. What does the reason explain?* The JRE frames (*I believe… · This is because… · The text shows that…*) stay on screen as the language bank. |
| 19 | Speaking: controlled (B5.1, B5.3) | `speak`, listen 3×, record, compare | O6 | Says the three model sentences after the teacher, with stress shown; on-device match on the key words (*believe, because, shows*); nothing stored (B5.4). |
| 20 | Speaking: purposeful task (B5.1, B5.2) | `jre_talk` (own) | O6 | The book's speaking question (p. 25): *Which habit is most important for teenagers today?* Chooses a habit (exercise · food · sleep · mindfulness · time with others), picks a reason and one evidence line by tapping it in the text, then records a free answer for a classmate who disagrees (G.2), and checks it against the three-part checklist. Self-check only; nothing scored, stored or sent. |
| 21 | Values (A1) | `value` | A1 | It's 1 a.m. before a test; a friend messages *One more episode?* Three choices with a response each: suggest you both stop and sleep (responsible and kind), watch and drink coffee in the morning (response recalls the high-caffeine line), say nothing and keep scrolling (response: the friend still needs you). |

### Final check, remedial loop and finale (A5.3, A6)

| # | Stage | Tool | Objective | Item (one try, no hints; 4 options exam-style) |
|---|---|---|---|---|
| 22 | Mastery | `mastery_gate` | — | Opens the final check (pass mark 80 % and every objective at least half right). |
| FC1 | Mastery | `mcq` | O1 | Which sentence best sums up part 3? ✔ Caring for the mind, our friendships and what we take in protects emotional health. ✘ Yoga is the best way to reduce stress. (`ERR_EXAMPLE_AS_MAIN`) ✘ Every school should teach mindfulness. (`ERR_OVER_INFERENCE`) ✘ Talking online is as good as meeting face to face. (`ERR_SUMMARY_DISTORT`) |
| FC2 | Mastery | `mcq` | O2 | In *…and can take many forms*, what can take many forms? ✔ mindfulness ✘ the present moment (`ERR_REF_NEAREST_NOUN`) ✘ specialist wellness programs (`ERR_REF_FAR`) ✘ common education (`ERR_REF_FAR`) |
| FC3 | Mastery | `check`, type | O2 | Teenagers who slept fewer than ___ hours per night were more likely to report anxiety. → *seven* (accept *7*); *eight* `ERR_DETAIL_SWAP`, *ten* `ERR_DETAIL_SWAP` |
| FC4 | Mastery | `mcq`, fixed order | O3 | *Ten minutes of mindfulness a day lowers stress hormones within one week.* ✔ False (four to six weeks) ✘ True (`ERR_KEYWORD_MATCH`) ✘ Not Given (`ERR_FALSE_AS_NG`) |
| FC5 | Mastery | `mcq`, fixed order | O3 | *Teenagers who eat processed foods sleep fewer hours.* ✔ Not Given ✘ True (`ERR_KEYWORD_MATCH`) ✘ False (`ERR_NG_AS_FALSE`) |
| FC6 | Mastery | `mcq` | O4 | Why does the writer list meditation, slow breathing exercises, yoga and sitting quietly? ✔ to show the different forms mindfulness can take ✘ to rank the best ways to relax (`ERR_FUNCTION_RANK`) ✘ to prove that mindfulness lowers stress (`ERR_FUNCTION_EVIDENCE`) ✘ to show mindfulness is only for specialists (`ERR_SUMMARY_DISTORT`) |
| FC7 | Mastery | `check`, type | O5 | A ___ told the swimming team to eat more vegetables and lean proteins. → *nutritionist*; *nutrition* `ERR_WORD_FORM`, *mindfulness* `ERR_VOCAB_MEANING` |
| FC8 | Mastery | `mcq` | O5 | *The value of a regular bedtime is often underestimated.* This means people… ✔ do not see how much it helps ✘ think it is too hard to keep (`ERR_VOCAB_GUESS`) ✘ measure it very carefully (`ERR_FALSE_FRIEND_ESTIMATE`) ✘ talk about it too often (`ERR_PREFIX_UNDER`) |
| FC9 | Mastery | `check`, build | O6 | Build a JRE answer on social connection: *I believe time with others matters most.* · *This is because it builds strength to cope.* · *The text shows that face-to-face time reduces loneliness.* · trap *Many people prefer to chat online.* (`ERR_EVIDENCE_NOT_IN_TEXT`) |
| 23 | Remedial (A5.3) | `mastery_remedial` | missed only | One short reteach step per missed objective, from a new angle, ending in one micro-question (teacher lens §6): O1 main idea vs. one example; O2 *this / which* point back to the nearest idea; O3 opposite line vs. no line; O4 signal words *such as, despite*; O5 context clues (*but*, *-ist*, *-able*, *under-*); O6 claim → reason → evidence. |
| 24 | Second check | `mastery_recheck` | missed only | One new item per missed objective (recheck bank), no hints. |
| 25 | Finale | `finale` | — | Celebration only with mastery (A6.3); the teacher report (A6.5); an invitation to *Performance Tasks and Assessments* pp. 4–5 (A2.2). |

**Screen types of the lesson's own** (each needs your approval; after it they go into `ownTypes` and `lesson-player.js`):
- `vocab_flip` — `B2.3` asks for one 3D card with four gated beats (meaning → three sound squares → listen 3× and record → flip to the written form with a syllable sweep and a CCQ); no core type draws this. *(The same card is an own type in `ew5-u3-reading` (`vocab_mpf_card`) and `eg10-u1-l1-reading` (`vocab_flip`); see the note below.)*
- `ccq_ladder` — `G.12` asks for four rungs on one screen with a breadcrumb that keeps each answer; the core `concept` type holds one CCQ only.
- `jre_talk` — the speaking task needs the learner's own claim, a reason and an evidence line tapped in the text, then a free recording checked against the JRE list; the core `speak` repeats a fixed sentence only.

**Note for the supervisor:** the flip card is now needed by a third lesson. `subjects/README.md` rule 4 says to promote such a component rather than repeat it. Making it a core engine type is a contract change (its own pull request, `SKILL.md` §4). Until you decide, this lesson builds its own from the frame tokens and does not copy the other lessons' code (`G.1`).

## 6. Media and screening

| Asset | Screen | Source (generated / photo / book) | Screening (`G.8`) |
|---|---|---|---|
| Hook strip: teen cycling to school, a balanced plate, a teen asleep at night | 1 | Generated (Gemini in AI Studio), one flat-illustration style for the whole lesson, Egyptian setting | Boys only, or girls in hijab and loose dress; checked before use |
| Card pictures: *well-being* (family walk on the corniche), *sedentary* (boy on a sofa, clock), *mindfulness* (boy by a window, phone face down) | 2–4 | Generated, same style | Women only in hijab and modest dress; no yoga or meditation poses, no religious symbols of other faiths |
| *processed food*: packets of crisps, sweets, fizzy drinks | 5 | Real photograph, open licence (Wikimedia Commons), credited | Labels checked: no pork products, no alcohol |
| Part banners: cycling to school; a plate of fruit, vegetables, grains and fish beside a bed; two friends talking at a table, phones away | 6, 8, 9, 14, 15 | Generated, same style | As above |
| Six gloss pictures (brisk, endorphins, fatigue, lean proteins, resilience, face to face), 16:9 | reader | Generated; *endorphins* as a simple brain cutaway | As above |
| Fact visuals (`A4.7`): *more than 80 % fail to meet the daily level* (bar); *8–10 hours a night* (clock); *10 minutes a day, 4–6 weeks* (timeline) | 9, 11, 14 | Drawn in SVG by the lesson from the book's own figures; no outside data | No people |
| Values scene: a phone glowing in a dark bedroom at 1 a.m. | 21 | Generated | No people's faces needed |
| Voice | every screen | `Sulafat` `en-GB` (`A7.1`), AI Studio through **Claude in Chrome** (supervisor, 2026-12-22): guide lines, a clip per hint, card beats, three part readings synced word by word, the word-bank sprite, the three model sentences | Processed per `.agents/rules/audio-tts-workflow.md`; word clips peak-normalised (`B2.4`) |
| Video | — | None: the text and pictures carry the meaning (`A4.6`) | — |

**Workbook isolation (`A2.2`).** *Performance Tasks and Assessments* pp. 4–7 were read only to avoid them. None of their sentences, names or situations is used: not the *sedentary routine* or *balanced lifestyle* gap sentences, the *mindful consumption includes…* item, the *well-being* context item, the participle and relative-clause items, or the Mona, Omar and Salma situations (this lesson uses Ali, Karim, Sami and Youssef). No item answers one of theirs in advance.

---

Approve with «نفّذ» / *Approve*, or reply with the changes you want.

## 7. Review round 1 changes (2026-12-22, after approval)

The independent review (`REVIEW.md`, round 1) sent the lesson back to stage 3. What changed against this plan:

- **Final check: 10 items, not 9.** New `scr_fc4e` (O3, mastery): after the True/False/Not Given item on part 3, the learner chooses the sentence that decides it. Its options are the first words of three sentences of part 3, the same length each. O3 now has three items (fc4, fc4e, fc5).
- **Pass rule:** 9 of 10, and every objective at least half of its own items (`objectiveMin: 0.5`, LessonEngine 1.8.0). Before, 8 of 9 could pass with an objective's only item wrong.
- **The text beside the question:** every final-check item about a part of the article shows that part beside it (`passage`, LessonEngine 1.8.0); fc5 shows the whole article. The learner reads; the check no longer tests memory.
- **`scr_fc3` is a choice, not typing:** "fewer than ___ hours" with seven / eight / ten, part 2 beside it. Typing tested spelling more than reading.
- **`scr_fc2`:** the far distractor *common education* became *deliberate attention* (`ERR_REF_OBJECT`), so each wrong answer stands for a different mistake. Its prompt now points to the sentence ("Look at the second sentence of part 3. What can take many forms?"): the sentence is beside it and its clip reads it aloud, so the question column fits the card.
- **Wording:** "sentence", not "line", in everything the learner reads or hears; option lengths evened out so the longest is not always right; the gate, remedial and recheck screens say what their clips say.
- **Ladders:** after the rule, a "See the example" button shows the worked example, so the rule is read first.
- **Charts:** the two fact charts open full size on tap or Enter.
- **Type beside a passage:** the passage and the question are set at the lesson's reading size (`--fs-en`), and the panel takes the height of the question column, so the card does not scroll (LessonEngine 1.8.0 CSS).
- **Sources:** Student Book p. 24 (the vocabulary table) is added to `source/book.md`; the card definitions are the book's own.
- **Voice:** fifteen clips re-recorded, one new (`guide_scr_fc4e`); 100 clips in all (`VOICE_SCRIPT.md`).
- **Still as planned:** the WHO 80% bar (`fact_80.svg`) stays out; the fact is in the reading and the timeline chart.

## 8. Review round 2 changes (2026-12-22)

- **Reader feedback in view:** after an answer the task panel scrolls to its hint, or to the Next button after a right answer (AjyalReader 1.5.2, shared).
- **Gate:** its first line now says what its clip says: "You finished the final check. Tap Check My Mission to see your next step."
- **Second check:** the last item asks "Which sentence is good evidence…", not "line".
- **Ladders:** once the rule shows, the breadcrumb goes (the rule sums it up) and "See the example" sits beside Listen, so the rule state fits.
- **Charts:** a "Tap to enlarge" label on each fact chart.

## 9. After review round 3 (2026-12-22)

Round 3 left R7 at 2 for three states that scrolled 5–12 px. Spacing fixes only (F18, F19): no space for an empty breadcrumb, tighter breadcrumb items and rule and example boxes, "🔊 Listen" and "See the example" in the rule box's heading row, and a shorter hint on `scr_hook` (*That was the last section. What topic does the title name?*; it has no clip). Every ladder and hook state now measures 1 px or less at 1366 and 1024 (`REVIEW.md`, builder's note). The verdict is the supervisor's.
