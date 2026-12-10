# English — subject sheet

| | |
|---|---|
| **Language and direction** | English (`en-GB`), left to right; Arabic only in teacher notes and L1 hints |
| **Teacher voice** | `Sulafat` (`en-GB`), one generated voice for every clip and video (`.agents/rules/audio-tts-workflow.md`) |
| **Course** | English World 5 (EW5), Grade 5, A2 ceiling |
| **Strand rules** | Root `PEDAGOGY.md` Part B (grammar, vocabulary, reading, listening, speaking, writing, phonics) |
| **Speech engine** | global `speech-engine-router.js` with `lang: 'en-GB'` |

## Lessons (`lessons/`)

| Lesson | What it is |
|---|---|
| [`ew5-u3-grammar`](./lessons/ew5-u3-grammar/) | Unit 3 Grammar — Present Simple Passive. The **reference lesson** for every subject (`STATE.json` `reference_lesson`). |
| [`ew5-u3-reading`](./lessons/ew5-u3-reading/) | Unit 3 Reading — Building for Travel (AjyalReader passage and comprehension). |
| [`ew5-u3-writing`](./lessons/ew5-u3-writing/) | Unit 3 Writing — The Channel Tunnel feature, with the Writing Workshop. |

Check a lesson: `python scripts/lesson_check.py subjects/english/lessons/<lesson> --browser` (0 errors before delivery).

## Components (`components/`) — English only

| Component | Source | Copied into a lesson as |
|---|---|---|
| Writing Workshop v1.3 (Harper WASM `en-GB` + `nspell` fallback, P / SP / G badges, Real-English gate) | [`components/writing-workshop/`](./components/writing-workshop/README.md) | `res/js/writing-workshop.js`, `res/css/writing-workshop.css`, `res/js/writing-workshop-engine.js` |

The Harper files themselves ship in the lesson (`res/js/vendor/harper/`). Technical notes: `ARCHITECTURE.md` §4.17.

## Sources (`knowledge/`)

The ELT knowledge library: standards, grammar cards, the Arabic-L1 error bank for English learners, 42 game mechanics, prompts.
Search it before storyboarding: `python3 subjects/english/knowledge/build_index.py --query <topic>` (details in [`knowledge/README.md`](./knowledge/README.md)).
Many mechanics cards are not tied to English; when a second subject needs one, copy the idea into that subject's own sources rather than linking across subjects.
