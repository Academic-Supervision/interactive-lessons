# English — subject sheet

| | |
|---|---|
| **Language and direction** | English (`en-GB`), left to right; Arabic only in teacher notes and L1 hints |
| **Teacher voice** | `Sulafat` (`en-GB`), one generated voice for every clip and video (`.agents/rules/audio-tts-workflow.md`) |
| **Courses** | English World 5 (`ew5`), Grade 5, A2 ceiling · Egyptian first secondary (`eg10`), New Thanawya Amma, term 1, about B1 (section below) · Top Goal 1 (`tg1`), Saudi Grade 4, A1 to A2: [`knowledge/curriculum/tg1-unit5.md`](./knowledge/curriculum/tg1-unit5.md) |
| **Strand rules** | Root `PEDAGOGY.md` Part B (grammar, vocabulary, reading, listening, speaking, writing, phonics) |
| **Speech engine** | global `speech-engine-router.js` with `lang: 'en-GB'` |

## Lessons (`lessons/`)

| Lesson | What it is |
|---|---|
| [`ew5-u3-grammar`](./lessons/ew5-u3-grammar/) | Unit 3 Grammar — Present Simple Passive. The **reference lesson** for every subject (`STATE.json` `reference_lesson`). |
| [`ew5-u3-reading`](./lessons/ew5-u3-reading/) | Unit 3 Reading — Building for Travel (AjyalReader passage and comprehension). |
| [`ew5-u3-writing`](./lessons/ew5-u3-writing/) | Unit 3 Writing — The Channel Tunnel feature, with the Writing Workshop. |
| [`eg10-u1-l1-reading`](./lessons/eg10-u1-l1-reading/) | EG10 Unit 1 Lesson 1 Reading — Taking Pride in Our Beloved Egypt (19 screens, built from the Gemini brief). **Not ready for delivery:** see *Open items* in the EG10 section. |
| [`tg1-u5-l1-vocabulary`](./lessons/tg1-u5-l1-vocabulary/) | TG1 Unit 5 Vocabulary — Places in Nature (29 screens, two missions). **Draft:** the voice clips are not recorded yet (`VOICE_SCRIPT.md`). |

Check a lesson: `python scripts/lesson_check.py subjects/english/lessons/<lesson> --browser` (0 errors before delivery).

## Components (`components/`) — English only

| Component | Source | Copied into a lesson as |
|---|---|---|
| Writing Workshop v1.3 (Harper WASM `en-GB` + `nspell` fallback, P / SP / G badges, Real-English gate) | [`components/writing-workshop/`](./components/writing-workshop/README.md) | `res/js/writing-workshop.js`, `res/css/writing-workshop.css`, `res/js/writing-workshop-engine.js` |
| Word Card v1.0 (the four-beat vocabulary card, `PEDAGOGY.md` B2.3) | [`components/word-card/`](./components/word-card/README.md) | `res/js/word-card.js`, `res/css/word-card.css` |

The Harper files themselves ship in the lesson (`res/js/vendor/harper/`). Technical notes: `ARCHITECTURE.md` §4.17.

## Sources (`knowledge/`)

The ELT knowledge library: standards, grammar cards, the Arabic-L1 error bank for English learners, 42 game mechanics, prompts.
Search it before storyboarding: `python3 subjects/english/knowledge/build_index.py --query <topic>` (details in [`knowledge/README.md`](./knowledge/README.md)).
Many mechanics cards are not tied to English; when a second subject needs one, copy the idea into that subject's own sources rather than linking across subjects.

## Course EG10 — Egyptian first secondary

- **Course sheet:** [`knowledge/curriculum/eg10-term1.md`](./knowledge/curriculum/eg10-term1.md) (units, lessons, language, exam specification 2026–27, where each lesson's text lives).
- **Teacher lens:** [`knowledge/standards/egyptian-secondary-english-expert.md`](./knowledge/standards/egyptian-secondary-english-expert.md), the school's English teacher persona for Thanawya Amma, reconciled with `PEDAGOGY.md`. Read it before planning any `eg10` lesson.
- **Lesson ids:** `eg10-u<unit>-l<lesson>-<strand>`, for example `eg10-u1-l1-reading`.
- **Spelling:** the book's American spelling in texts (*center, traveled*); the teacher voice stays `Sulafat` (`en-GB`).
- **Build requests:** [`knowledge/curriculum/briefs/`](./knowledge/curriculum/briefs/) (first: Unit 1 Lesson 1, reading, built 2026-12-13).
- **Open items, `eg10-u1-l1-reading`:** it runs its own player (`res/js/lesson-player.js`), not the shared LessonEngine; moving it is in the plan after the writing lesson. After an audio change, pass the passage text to `audio_timings.py` with `--scripts` (one token per word on screen, no dash on its own).
