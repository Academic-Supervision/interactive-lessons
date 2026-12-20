# Build request for Gemini — EG10 Unit 1, Lesson 1: Taking Pride in Our Beloved Egypt

> Prepared by Claude as the link between the school's **English teacher** (its persona, now in this repository) and the **interactive-lessons** rules. Paste everything below the line into Gemini (Antigravity) opened on this repository. Status: **approved by the supervisor on 2026-12-12** for Gemini (step 1: plan only).

---

You are building one interactive English lesson in the `interactive-lessons` repository. Work in two steps, and stop after step 1.

## Step 0 — Read first (in this order)

1. `GEMINI.md`, `AGENTS.md` (startup routine), `STATE.json`, the top of `CHANGELOG.md`, `ROADMAP.md`.
2. `PEDAGOGY.md`: all of Part A, then **B3 Reading** and **B2 Vocabulary** (single-card gated M → P → Oral → F).
3. `subjects/README.md` and `subjects/english/README.md` (subject sheet; the course section **EG10**).
4. The teacher lens for this course: `subjects/english/knowledge/standards/egyptian-secondary-english-expert.md`. Read §6: it reconciles the teacher's habits with `PEDAGOGY.md`.
5. The course sheet: `subjects/english/knowledge/curriculum/eg10-term1.md`.
6. Knowledge library, as the `lesson-authoring` skill says (§1, step 4): `python3 subjects/english/knowledge/build_index.py --query reading`, then `standards/reading-methodology.md`, `standards/vocabulary-mpf-methodology.md`, `standards/lesson-staging-esa-and-ttt.md`, `l1-arabic/arabic-l1-error-bank.md`, `standards/arabic-pronunciation-and-spelling-profile.md`, `grammar/past-simple.md`, and 2–3 blueprints from `mechanics/` that the existing EW5 lessons have not used.
7. Build references: the Lesson Frame (`.agents/skills/lab-module-skill/assets/lesson-frame/README.md`, ARCHITECTURE §4.19), the reading stage `AjyalReader` (`.agents/skills/lab-module-skill/assets/reading-stage/`), Noro (`.agents/skills/lab-module-skill/assets/guide-spark/`), `lab-module-skill/INSTRUCTIONS.md` for SCORM 1.2 and audio. The reference lesson for player, frame and report is `subjects/english/lessons/ew5-u3-grammar`; `ew5-u3-reading` shows AjyalReader in use (it is not on the Lesson Frame yet, so do not copy its player).
8. Rules in `.agents/rules/`, above all `audio-tts-workflow.md` (Sulafat, `gemini-3.8-flash-tts`) and `media-generation-workflow.md` (verified real photographs for real landmarks; Islamic cultural screening).

## The lesson

| | |
|---|---|
| **Course** | EG10 — Egyptian first secondary (New Thanawya Amma), term 1. Teen learners (15–16), about B1 |
| **Unit / lesson** | Unit 1 *Egypt's Heritage*, Part One, **Lesson 1 — Taking Pride in Our Beloved Egypt** (Reading, Student Book p. 12) |
| **Lesson id and folder** | `eg10-u1-l1-reading` → `subjects/english/lessons/eg10-u1-l1-reading/` |
| **Strand** | Reading (B3), with its vocabulary (B2) and a short speaking response, kept together as the book designs them |
| **Voice** | `Sulafat` (`en-GB`); the passage keeps the book's American spelling |
| **Delivery** | SCORM 1.2 package that passes `lesson_check.py --browser` with 0 errors |

### The passage (Bayan text `U1.PRIDE`, from `LMS/Bayan-media/English/4-eg_eng_texts.json`)

Check every word against Student Book p. 12 before building (A2 supervisor check). Show it on screen in AjyalReader, chunked by paragraph:

> **Taking Pride in Our Beloved Egypt**
>
> ¶1 Egypt is a land with a heart that has been beating for thousands of years. We are proud to call it our home. It is a place where the past and the present meet in harmony.
>
> ¶2 Egypt has always played an important role in the world. Our ancestors built one of the greatest civilizations in history. They gave the world knowledge in writing, mathematics, and medicine. The hieroglyphs carved into temple walls were not just beautiful art; they were a way to record history. The Library of Alexandria once gathered knowledge from all over the world, making Egypt a center of learning.
>
> ¶3 Egypt was also a crossroads for trade. Merchants traveled along the Nile and across the deserts, carrying goods such as gold, spices, papyrus, and grain. Our land was a bridge where people met and exchanged ideas, making Egypt a source of inspiration for many civilizations.
>
> ¶4 Today, Egypt continues to grow. Our cities rise with modern buildings, while our historical monuments still stand with pride. We are building new roads, bridges, and neighborhoods that show the world our determination to progress. From the Pyramids of Giza to the Grand Egyptian Museum, we continue to honor our history while shaping our future. We take pride in our country, not only for its beauty, but also because we understand the sacrifices of our ancestors.
>
> ¶5 We work hard to make it greater for generations to come. Every citizen has a role to play — protecting our heritage, contributing to our economy, and sharing our culture with the world.

Images the Bayan text already plans: merchants sailing feluccas on the Nile past temple columns with hieroglyphs (after ¶2); the Grand Egyptian Museum with the Pyramids of Giza behind it (after ¶4). Real places (Library of Alexandria, Pyramids, Grand Egyptian Museum, hieroglyphs) need **verified real photographs**, not generated ones (A4).

### Objectives to propose (can-do; adjust in the plan)

- **O1 Main idea:** I can say what the whole text is about and match each paragraph to its main idea (past greatness · trade and exchange · modern Egypt · every citizen's role).
- **O2 Specific detail:** I can scan the text for facts: what the ancestors gave the world; what merchants carried; what Egypt is building today.
- **O3 Meaning from context:** I can work out the meaning of new words from the sentence around them (for example *harmony, determination, sacrifices, exchanged*).
- **O4 Inference and the writer's purpose:** I can explain why the writer calls Egypt "a bridge" and "a source of inspiration", and identify the writer's attitude (pride) with evidence from the text.
- **A1 Values:** I can name one thing a young citizen can do to protect Egypt's heritage (¶5).

The book's own outcome for this lesson is reading for gist and specific detail in a text about Egypt's heritage; O3 and O4 come from the exam's named reading skills (main idea, scanning, inferring vocabulary meaning from context, explaining).

### Vocabulary — how the blocking words were chosen

The blocking words come from what this lesson's vocabulary questions focus on, across the sources available: the Student Book's key vocabulary for Lessons 1–2 (SB 12–16), the Bayan cards for this lesson (`lesson_1_U1.PRIDE_cards.json`), the school's Unit 1 Lesson 1 vocabulary study (`NotebookLM_Source_Unit1_Lesson1_Vocabulary.md`) and the Unit 1 guide's vocabulary exercise (33 multiple-choice items). A word is a blocker when it is in the book's key list, in **this** passage, and among the most tested words:

| Blocker | In the passage | Why it blocks |
|---|---|---|
| **crossroads (for trade)** | ¶3 | Idiom tested twice in the guide and in the school study; singular despite the *-s*; needed for the gist of ¶3 |
| **merchant** | ¶3 | Key word, tested; needed to scan what merchants carried; trap *merchant / merchandise* |
| **monument** | ¶4 | Key word, tested twice; needed for the past-and-present idea of ¶4 |
| **civilization** | ¶2, ¶3 | Key word, tested; needed for the main idea of ¶2; trap *civilization / civilian* |
| **heritage** | ¶5 | Unit title word, key word, tested twice; needed for the values task; trap *heritage / inheritance / legacy* |

- **Their meaning is made clear during reading, not only before it.** Pre-teach the five on flip-cards (stage 2, B2 gated M → P → Oral → F). Then, in AjyalReader, mark **every occurrence** of each blocker in the passage and give it a tap-to-recall popover: the meaning in a short English phrase, the picture from its flip-card, and its model audio. Use one look for all blockers so learners recognise them while reading, and a popover never covers the line being read.
- **Also clarified during reading (popover only, not pre-taught):** the other key words that are in this passage, *pride / proud (take pride in), trade, neighborhood*, and *ancestors* (needed for the detail question on ¶2).
- **Deduce after reading (stage 5):** *harmony, determination, sacrifices, exchanged, honor* from their sentences; then the collocations the questions test: *be proud to + verb / be proud of + noun / take pride in*, *a crossroads for trade*, *along* the Nile vs *across* the deserts.
- **Not in this lesson:** *identity, preserve, restore* are on the same key list but do not occur in this passage; they occur in the Lesson 2 listening (the interview about Philae), so they wait for that lesson.
- **Mastery check:** its vocabulary items follow the same focus (meaning in context, the collocations above, the traps in the table), in exam style.
- Teacher lens: one interactive word-family map (*proud / pride / take pride in*, *civilization / civilized / civilian*, *history / historic / historical*) and one short mnemonic, for example *Ancestors come before, Descendants go down*.
- The Student Book's own vocabulary exercise for p. 12 was not in the sources read; if it names other words, follow the book.

### Flow to propose (PEDAGOGY A3 + B3; ≤ 20 screens per mission, or split into missions with a save point)

1. **Hook / context lead-in:** a real photograph from the text (the Grand Egyptian Museum with the Pyramids) and a prediction question from the title: *What makes people proud of a country?*
2. **Pre-teach blocking words** (the 5 in the table, flip-cards, gated M → P → Oral → F), then recall them during reading through the popovers.
3. **First read — gist (task before text):** match the title's idea or choose the best summary; then match paragraphs to headings.
4. **Second read — detail and inference:** true / false **with the evidence highlighted** in AjyalReader; scanning for listed facts; one *why* item on "a bridge" and "a source of inspiration"; the writer's attitude. Detail items follow the text order.
5. **After reading:** deduce non-blocking words from context; a personal response (*Which part of Egypt's heritage would you show a visitor, and why?*) as a short spoken answer (record and compare, nothing stored); a light noticing of the past simple verbs in ¶2–3 (*built, gave, gathered, traveled*) as a bridge to the unit grammar in Lesson 3 — noticing only, not tested.
6. **Values (A1):** ¶5 — one real-life action a learner can take to protect heritage.
7. **Mastery check** (no hints, one attempt, every objective, mixed formats) → remedial mini-lesson on missed objectives, ending with one micro-question → second check on those parts → celebration only on mastery.

### Questions — the English teacher's standard

- **Guided practice:** 3 options by default (A9); every wrong option has its own hint aimed at a named root cause (misread context, similar words, literal translation, missed keyword or negation) and never contains the answer; the right option gets claim → evidence → reasoning feedback.
- **Mastery check:** exam-style, **4 options**, one defensible key, three plausible distractors a surface reader would choose; no recall-only items; labelled original exam-style practice, never "official". Include at least one item in each format: choose, type, build.
- Mark each distractor with its root-cause tag in the data, so the remedial loop and the teacher report can use it.
- Language: one language per lesson (A7). English everywhere; brief Arabic only inside remedial hints, and only if the supervisor approves it in the plan.

### Audio and multimedia — part of this request (follow `.agents/rules/audio-tts-workflow.md` and `media-generation-workflow.md`)

**Audio — one generated teacher voice**
- Every spoken line is **`Sulafat` (`en-GB`, British RP)**, generated in Google AI Studio on `gemini-3.8-flash-tts` (open `generate-speech?model=gemini-3.8-flash-tts`); if AI Studio hits its daily limit, use the `elevenlabs` MCP. Check Sulafat by ear on 3.8 before the full batch. No staff recordings, no browser speech, no buzzer sounds (A7).
- Lines to generate, each with an id, written first in `VOICE_SCRIPT.md` and `voice_lines.json` as the EW5 lessons do:
  - a guide line for every screen that has a task line (≤ 30 words, A8), plus CCQs, every practice hint and the right-answer feedback;
  - for each of the 5 blockers: the meaning line, the 3-square sound discovery (the target and two familiar words), the isolated word for *Listen 3×* and the syllable sweep, and the 1-tap CCQ;
  - a short meaning clip for every popover word (the 5 blockers plus *pride / proud, trade, neighborhood, ancestors*), reusing the isolated word clips;
  - the full passage, one clip per paragraph, for read-along **after** the silent first read (B3);
  - the AjyalReader **word bank**: every unique word of the passage as one sprite (`res/audio/…_wordbank.mp3` + `res/js/wordbank.js`, `window.AJYAL_WORDBANK`), each word peak-normalised to −1.5 dBFS with 250 ms of silence between words;
  - the mastery and remedial lines, and Noro's varied praise lines (never the same twice in a row).
- Batch 8–12 lines per AI Studio *Run* with ~1.5 s pauses, then slice. Normalise sentences and passages to −16 LUFS; clips under 1.5 s by peak gain to −1.5 dBFS (never single-pass loudnorm on them); 24 kHz mono, 48 kbps MP3.
- After audio: `python scripts/audio_timings.py subjects/english/lessons/eg10-u1-l1-reading/res` **with Parakeet words** (no `--no-words` for the passage), so the words light up as Sulafat reads.

**Images — real where the place is real**
- **Verified real photographs** (Wikimedia Commons or another clear licence, credited; `media.py image wikimedia:<query>`): the Pyramids of Giza, the Grand Egyptian Museum, hieroglyphs carved into a temple wall, feluccas on the Nile, a modern Egyptian city or new bridge. The ancient Library of Alexandria has no photograph: use a clearly marked reconstruction illustration, never a photo of another building passed off as it (A4 visual facts rule).
- **Generated pictures** (Canva MCP, or AI Studio / Gemini through `custom-browser`): flip-card meaning pictures where no photo fits (*merchant* with a caravan of goods; *crossroads for trade* as a clear map of routes meeting in Egypt), and the hook scene. One consistent style across the lesson.
- The two image slots the Bayan text already plans (merchants on the Nile after ¶2; the Grand Egyptian Museum with the Pyramids after ¶4) are kept.

**Video — only where A4 allows, proposed in the plan**
- Propose one of: a hook clip (≤ ~60 s), or an in-context documentary clip on *Egypt as a crossroads for trade* (≤ ~2 min, paused at checkpoints the learner answers, *↺ Replay this part* at each).
- Route: the **hybrid real footage + 2.5D** pipeline (ARCHITECTURE §4.11b) is the default for this factual content: licensed real shots of the Nile, desert and monuments, plus a 2.5D animated map of trade routes. Narration in Sulafat at −16 LUFS, a 1.5 s silent hold at each checkpoint, exact `.vtt` captions for the English taught. `video-explainer` (`Mode: motion`) only for a short pure motion-graphics beat.

**Screening and tools**
- Islamic cultural screening on **every** image and clip: women only in hijab and modest, loose dress (say so in every image prompt and check the result); no unsuitable people, animals or symbols; inspect real clips frame by frame (start, middle, end, every cut); prefer person-free shots of places.
- Use `custom-browser` for AI Studio, Gemini and Flow; if it is disconnected, stop and ask rather than switching tools silently.
- In step 1, the media list gives for each item: screen, real or generated, source and licence, and the prompt for generated ones. Run `scripts/media_check.py` (it is part of `lesson_check.py --browser`) for clips, timings, package size and outside hosts.

## Step 1 — the plan only (then stop)

Send back, for the supervisor's approval, and build nothing yet (A1):
1. The screen-by-screen flow (stage, template from the Lesson Frame, task line, guide line, interaction).
2. The objective map (every graded item → one objective).
3. The question plan: each item's stem, options, key, distractor root-cause tags and hints.
4. The audio script (every Sulafat line with its id) and the media list (screen, real or generated, source and licence, prompt), as the section above asks.
5. Anything you could not verify, above all the passage against Student Book p. 12.

## Step 2 — only after the supervisor writes «نفّذ»

Build in `subjects/english/lessons/eg10-u1-l1-reading/` on its own branch; never edit shared files inside the lesson (run `python scripts/sync_shared.py`, keep `--check` clean); run `python scripts/lesson_check.py subjects/english/lessons/eg10-u1-l1-reading --browser` to 0 errors; add the lesson to `subjects/english/README.md` and `STATE.json`; prepend a `CHANGELOG.md` entry; commit `[Gemini] eg10-u1-l1-reading: <summary>`.
