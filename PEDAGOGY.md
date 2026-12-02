# Pedagogy — Ajyal Al-Mawaheb Interactive English Lessons

> Single source of truth for **how lessons teach**. Every model and author reads it before planning or editing a lesson.
> All technical conventions (timings, colours, assets, SCORM, telemetry, QA) live in `ARCHITECTURE.md` §4 and `.agents/rules/`.
> **Part A** applies to every lesson. **Part B** adds the rules for the lesson's strand.

---

## Part A — General Rules (all strands)

### A1. Before building
1. **Intake:** grade, CEFR level, Student Book + Workbook pages, teacher guide, official objectives (`O1..On`, `A1`), delivery target.
2. **Plan first:** send the flow, objective map and question plan for approval. Build only after approval or «نفّذ». Preview builds stay separate from live modules.
3. **Objectives:** write each as a *can-do* statement. Map every graded item to one objective ID. Flag any objective the lesson does not really teach; never test it blindly.

### A2. Content fidelity
- Use the book's language, examples, names and level ceiling. New language sits only a small step above what learners already know.
- **Workbook isolation:** no Workbook item copied, no Workbook answer pre-taught. End with an invitation to the Workbook.
- **Supervisor check:** every form, phrase, distractor, image and objective tag is verified before delivery.

### A3. Lesson spine
Every lesson follows this order; Part B says what fills stages 2–5.

| # | Stage | Purpose |
|---|---|---|
| 1 | **Hook** | Story or scene from the unit; meaning and context before form |
| 2 | **Input / Discovery** | Rich, meaningful input; the learner notices the target before a brief, explicit focus on it |
| 3 | **Check** | A CCQ after each new point; an ICQ before each task |
| 4 | **Guided practice** | Controlled → freer, with adaptive branching |
| 5 | **Use & HOTS** | A meaningful task with a real purpose; genuine reasoning, not drills |
| 6 | **Values (A1)** | One short real-life link to integrity, teamwork, safety or responsibility |
| 7 | **Mastery** | Independent check → result → remedial loop → celebration |

**Length:** a lesson longer than about 20 screens is split into missions with a save point; each later mission opens with a short review of the earlier one.

### A4. Screens and interaction
- One idea per screen; picture before text; short sentences; no scrolling.
- Predict or try before the reveal; never show an answer before its question.
- The learner makes decisions — not just presses *Next*.
- Every video, image and sound matches the screen's topic exactly.
- **Video screens** (60 s or less each) have four places only: the hook story; real-world input in context, paused at checkpoints the learner answers; the short review that opens a later mission; and a remedial replay of a step the learner has already met. A video never replaces the learner's own discovery of a rule (B1), and every video pauses for, or ends with, a learner decision. Captions show only the English being taught, at the type floor.
- Motion and media are used only when they carry the meaning; nothing decorative competes for attention.
- Animations that teach a rule move one step at a time, at the learner's tap, with everything else dimmed.
- The English being taught is the largest text on the screen, always in the same colours for the same sentence parts, and its words light up as they are spoken.
- **Type floor** (measured on a 1366 × 768 screen): the key sentence 32–40 px (≥ 30 px if it must wrap); any other English the learner reads, chooses, builds or types ≥ 24 px (≥ 22 px on a 1024-wide screen); prompts, grammar labels and feedback ≥ 18 px; badges, buttons and other navigation ≥ 14 px. If the text does not fit, show less at a time (one step, or a few items per part); never shrink the type.
- Pictures that carry meaning are large enough to read their details; never a thumbnail beside the key sentence.
- Every slide shows a small fixed number so teachers can point to it.
- Instructions are spoken, with only a short key-word label on screen. Captions show the English being spoken in dialogues and texts.

### A5. Feedback and adaptation
- **Practice feedback:** a wrong answer first gets a guiding hint that pushes the learner to self-correct; it never gives the answer. After 2 misses, the correct option is highlighted.
- **Branching:** guided practice aims at about 80% success. Below that → short remedial booster; consistently high → challenge mission.
- **Mastery check:** no hints, one attempt, at least one item for every objective, in mixed formats (choose, type, build). Below threshold → remedial mini-lesson on the missed parts, then a second check on those parts only.
- **Recycling:** earlier items return later in the lesson and in the mastery check. Include one quick fluency round using only familiar language.

### A6. Motivation and results
- **No scores, stars, counters or percentages on screen during the lesson.** Encouragement is spoken and written praise only.
- **At the end only:** celebration stars when the learner completes the final check with mastery (first try or after the remedial loop). Not reaching mastery → warm encouragement only, no stars. Reaching the last screen alone never earns stars.
- Detailed results (per-objective mastery, first-try / after-remedial / needs teacher support) go to the teacher report, not the student screen.

### A7. Teacher voice and tone
- One high-quality, native-sounding teacher voice, generated with the approved voice tools (`.agents/rules/audio-tts-workflow.md`), gives instructions, CCQs, hints and praise, and narrates every lesson video. Staff do not record lesson audio themselves. No browser TTS, no buzzer sounds.
- Every target word and sentence has clear model audio and a replay button.
- On-screen text sounds like a warm, experienced teacher — no technical or camera jargon.
- English is the language of the lesson; brief Arabic support only in remedial hints, when the teacher approves.

---

## Part B — Strand-Specific Rules

### B1. Grammar  *(guided discovery)*
- **Meaning → form → use.** The target first appears in a sentence from the story.
- **Discovery:** 2–3 contrasting cases; words visibly move, attach or change; a CCQ after each case.
- **Rule:** the learner builds the formula; if wrong, a demo shows the correct order, then the reference table unlocks.
- **Practice order:** recognise → choose → order → produce → freer use.
- **HOTS:** find and fix errors, choose the form that fits the purpose. Distractors are real learner errors (e.g. V2 for V3).

### B2. Vocabulary  *(guided discovery)*
- Teach the book's word list only, in small sets.
- **Meaning first** (picture, action or context sentence) → **form** (spelling, model audio, stress) → **use** (collocations, a book sentence).
- CCQs separate the word from its confusables.
- **Practice order:** picture ↔ word → listen and choose → gap-fill in context → own sentence.
- Each word is met several times across the lesson and returns in the mastery check.

### B3. Reading  *(before → while → after)*
- **Before:** activate what learners know; predict from title and pictures; pre-teach only words that block understanding (≤ 5).
- **While:** give the task before the text. Gist first, then detail; the text stays visible while answering.
- **After:** inference, opinion or personal response; reuse words from the text.
- Detail questions follow the text order. Read-along audio is available for younger grades.

### B4. Listening  *(before → while → after)*
- **Before:** context, prediction and key words.
- **While:** the task comes before the audio. First play for gist, second for detail; short segments; the learner controls replays.
- **After:** a transcript with key parts highlighted; notice sound features (stress, linking).
- Test understanding, not memory; answers follow the audio order.

### B5. Speaking  *(task cycle)*
- Model dialogue (audio) → a language bank of useful phrases → controlled practice (listen, repeat, record and compare) → purposeful task (role-play with a character, information gap).
- Fluency during the task; accuracy feedback after it.
- Stress and intonation shown visually: the learner records, compares their sound shape with the teacher's, and self-checks.
- Recordings stay on the device and are never stored or sent; any automatic word check must run on the device.

### B6. Writing  *(model → guided → independent)*
- Model text → notice its features (organisation, linkers, punctuation) → guided writing (build, order, complete sentences) → independent writing.
- A short success-criteria checklist before writing; self-check against it after.
- Younger grades work at sentence level before paragraph level.
- Auto-check closed items only; the teacher marks open writing.

### B7. Phonics and Pronunciation  *(systematic, early grades)*
- Systematic order: sound → letter → blend → segment → decodable words and sentences.
- Model audio for every sound, with a mouth-shape visual.
- Minimal pairs for common Arabic-speaker confusions (/p/–/b/, /f/–/v/, short /e/–/ɪ/).
- Tricky (sight) words are taught separately.

---

## References and how they are reconciled
CEFR Companion Volume (2020) · Nation, *Four Strands* · Scrivener, *Learning Teaching* · Harmer, *The Practice of ELT* · Willis, *A Framework for Task-Based Learning* · Lightbown & Spada, *How Languages Are Learned* · Lyster & Ranta (1997) · Mayer, *Multimedia Learning* · Rosenshine, *Principles of Instruction*.

Where sources differ, this file settles it as follows:
1. **Present-first (Scrivener/Harmer) vs task-first (Willis):** grammar and vocabulary use guided discovery; speaking and writing use the task cycle.
2. **Input alone vs explicit teaching:** rich meaningful input plus a brief explicit focus on form (A3, stage 2).
3. **Give the answer vs prompt self-repair (Lyster & Ranta):** prompt first; highlight the answer only after 2 misses (A5).
4. **Mayer's redundancy principle vs captions for language learners:** spoken instructions with short labels; captions only for the English being taught (A4).
5. **Nation's fluency strand:** covered by the fluency round in A5.
