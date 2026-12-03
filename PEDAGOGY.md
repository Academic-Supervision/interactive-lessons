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
- Instructions follow A8: the guide speaks them, and one short written task line sits under the screen title. Captions show the English being spoken in dialogues and texts.

### A5. Feedback and adaptation
- **Practice feedback:** a wrong answer first gets a guiding hint that pushes the learner to self-correct; it never gives the answer. After 2 misses, the correct option is highlighted.
- **Branching:** guided practice aims at about 80% success. Below that → short remedial booster; consistently high → challenge mission.
- **Mastery check:** no hints, one attempt, at least one item for every objective, in mixed formats (choose, type, build). Below threshold → remedial mini-lesson on the missed parts, then a second check on those parts only.
- **Recycling:** earlier items return later in the lesson and in the mastery check. Include one quick fluency round using only familiar language.

### A6. Motivation and results
- **No scores, stars, counters or percentages on screen during the lesson.** Encouragement is spoken and written praise only.
- **At the end only:** celebration stars when the learner completes the final check with mastery (first try or after the remedial loop). Not reaching mastery → warm encouragement only, no stars. Reaching the last screen alone never earns stars.
- Detailed results (per-objective mastery, first-try / after-remedial / needs teacher support) go to the teacher report, not the student screen.
- **Teacher report in the LMS**, sent once when the lesson ends:
  - **Overall score:** the final check at the first try, 0–100.
  - **Overall status:** *passed* when the learner reaches mastery (first try or after the remedial loop), otherwise *completed* — never *failed*. A passed score of 100 means mastered first try; a passed score under 100 means mastered after extra practice.
  - **Each objective:** a score from all the learner's work on it in the lesson, in one colour band — **green** 85 or above (achieved), **amber** 45–84 (developing), **red** under 45 (needs support), **grey** skipped. The values objective (A1) shows done or skipped, without a score.
  - Objectives that are not green come first. Every band carries a word label as well as a colour, so colour is never the only signal.

### A7. Teacher voice and tone
- One high-quality, native-sounding teacher voice, generated with the approved voice tools (`.agents/rules/audio-tts-workflow.md`), gives instructions, CCQs, hints and praise, and narrates every lesson video. Staff do not record lesson audio themselves. No browser TTS, no buzzer sounds.
- **The guide on screen is the Guide Spark** (a folded aqua sheet with simple eyes, not a living thing), the same in every subject. It lives in the screen header as the *Hear the guide again* button: still and quiet at rest, it comes alive only while the guide's voice speaks (never for story characters or model sentences), then sends a paper dart to what the learner taps next. If the learner does nothing for about 8 seconds, the pointer pulses once more (at most twice per screen). One form, one job: speaking, question (CCQs), insight ("notice this"), encourage (after a miss, with the guiding hint — never the answer), praise (turns once), and the star **only** on the final screen after mastery (A6). It never covers text or a control and carries no extra message: the voice and the screen text do.
- Every target word and sentence has clear model audio and a replay button.
- On-screen text sounds like a warm, experienced teacher — no technical or camera jargon.
- **One language per lesson:** an English lesson is in English and an Arabic lesson in Arabic, including the teacher report. The one exception: brief Arabic support in an English lesson's remedial hints, when the teacher approves.

### A8. Instructions and words on screen
Every screen where the learner acts gives one instruction, in two forms that agree: a short written **task line** and the guide's spoken **guide line**.

| Piece | Where | Rules |
|---|---|---|
| **Task line** (written) | One line directly under the screen title, and nowhere else on the screen | Starts with an action verb (*Tap, Drag, Type, Choose, Build, Match, Listen, Watch, Read, Say, Record…*). 10 words or fewer, one sentence, ends with a full stop. Names a button exactly as it appears, without quotation marks. Says *tap*, never *click* or *press*. No *please, just, simply, easy*, no ALL CAPS, "&" or emoji. |
| **Guide line** (spoken, A7) | Plays when the screen opens; the Guide Spark replays it | Uses the task line's verb and object, then may add one reason or one thing to notice. 30 words or fewer (about 10 seconds), natural speech with contractions (*Let's, you'll*). Never reads out the rest of the screen and never gives the answer. Every screen with a task line has a recorded guide line; a screen without one says why in its data (for example, a story dialogue). |
| **Feedback** | By the learner's answer | *Right:* says what was right and why. *Not yet:* a hint aimed at that exact mistake (A5). Never *wrong* or *incorrect*. 20 words or fewer. |
| **Title** | Top of the card | Names the topic as a short phrase in sentence case (*How a tunnel is built*). 6 words or fewer, no "!" or "&". |
| **Buttons** | Controls | Verb first, 1–3 words, sentence case, no full stop (*Check, Next step, Hear it again*). |

- One word for one thing across the lesson: the same name for a part of the sentence, a button or an action every time.
- Emphasis comes from colour or weight, never from ALL CAPS or quotation marks.
- Progress inside a task shows as slots that fill, never as numbers (A6).
- Instructions stay short so the English being taught stays the largest thing on the screen (A4).

### A9. Questions and answer options
- **Stem:** one problem, with the main idea in the stem. A direct question or a sentence with one blank (`___`). No double negatives, no ALL CAPS.
- **How many options:** 2–4. Three is the default for choose items (one right answer, two real learner errors). A pair is fine when the choice really is binary (*is / are*).
- **All options look alike:** similar length and form. The right answer is not usually the longest or the most detailed. All options end with a full stop, or none do. Never *all of the above* or *none of the above*.
- **Distractors** are real learner errors, each tagged with its misconception (B1).
- **Order:** the player shuffles the options for every learner. The right answer never sits in the same place more than twice in a row, and over the lesson each place holds it about equally often. Keep a fixed order only when the order itself means something (numbers, a sequence), and mark it in the data.
- **Practice items:** every wrong option has its own hint, aimed at its mistake, which never contains the answer. The right option has feedback that confirms the reasoning, not just the result.
- **Final check and second check:** no hints (A5).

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
CEFR Companion Volume (2020) · Nation, *Four Strands* · Scrivener, *Learning Teaching* · Harmer, *The Practice of ELT* · Willis, *A Framework for Task-Based Learning* · Lightbown & Spada, *How Languages Are Learned* · Lyster & Ranta (1997) · Mayer, *Multimedia Learning* · Rosenshine, *Principles of Instruction* · Rodriguez (2005) on three-option items · *Instructional Design Skills for Claude* (CC BY 4.0: writing for e-learning, assessment design, QA) · *UX Writing* skill (instruction length, verb-first labels, feedback patterns).

Where sources differ, this file settles it as follows:
1. **Present-first (Scrivener/Harmer) vs task-first (Willis):** grammar and vocabulary use guided discovery; speaking and writing use the task cycle.
2. **Input alone vs explicit teaching:** rich meaningful input plus a brief explicit focus on form (A3, stage 2).
3. **Give the answer vs prompt self-repair (Lyster & Ranta):** prompt first; highlight the answer only after 2 misses (A5).
4. **Mayer's redundancy principle vs captions for language learners:** the guide speaks the instruction and one short written task line stays on screen (A8); the two agree but the spoken line is not a word-for-word copy. Captions only for the English being taught (A4).
5. **Nation's fluency strand:** covered by the fluency round in A5.
6. **UX-writing reading levels (US school grades) vs EFL learners:** not used; the book's level ceiling (A2) and the word limits in A8 decide.
