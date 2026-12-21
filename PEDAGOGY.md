# Pedagogy — Ajyal Al-Mawaheb Interactive Lessons

> Single source of truth for **how lessons teach**. Every model and author reads it before planning or editing a lesson.
> All technical conventions (timings, colours, assets, SCORM, telemetry, QA) live in `ARCHITECTURE.md` §4 and `.agents/rules/`.
> **Part A** applies to every lesson. **Part B** adds the rules for the lesson's strand.
> **Subjects:** this file is global. Part A holds for every subject; where a Part A line names an English detail (CEFR level, the `Sulafat` `en-GB` voice, Harper), the subject sheet `subjects/<subject>/README.md` gives that subject's equivalent. Part B and the knowledge library below are the **English** strands; another subject keeps its own strand rules in `subjects/<subject>/PEDAGOGY.md` and never changes Part A for itself alone.

---

## Part A — General Rules (all strands)

### A1. Before building
1. `A1.1` **Intake:** grade, CEFR level, Student Book + Workbook pages, teacher guide, official objectives (`O1..On`, `A1`), delivery target.
2. `A1.2` **Plan first:** send the flow, objective map and question plan for approval. Build only after approval or «نفّذ». Preview builds stay separate from live modules.
3. `A1.3` **Objectives:** write each as a *can-do* statement. Map every graded item to one objective ID. Flag any objective the lesson does not really teach; never test it blindly.

### A2. Content fidelity
- `A2.1` Use the book's language, examples, names and level ceiling. New language sits only a small step above what learners already know.
- `A2.2` **Workbook isolation:** no Workbook item copied, no Workbook answer pre-taught. End with an invitation to the Workbook.
- `A2.3` **Supervisor check:** every form, phrase, distractor, image and objective tag is verified before delivery.

### A3. Lesson spine
`A3.1` The spine below is the teaching reference every plan is reviewed against (`PLAN.md`, rubric). It is not a fixed screen order or count: the lesson composes its own screens. The machine check asks only that the lesson ends with a mastery check (`A5.3`). Part B says what fills stages 2–5.

| # | Stage | Purpose |
|---|---|---|
| 1 | **Hook** | Story or scene from the unit; meaning and context before form |
| 2 | **Input / Discovery** | Rich, meaningful input; the learner notices the target before a brief, explicit focus on it |
| 3 | **Check** | A CCQ after each new point; an ICQ before each task |
| 4 | **Guided practice** | Controlled → freer, with adaptive branching |
| 5 | **Use & HOTS** | A meaningful task with a real purpose; genuine reasoning, not drills |
| 6 | **Values (A1)** | One short real-life link to integrity, teamwork, safety or responsibility |
| 7 | **Mastery** | Independent check → result → remedial loop → celebration |

`A3.2` **Length:** a lesson longer than about 20 screens is split into missions with a save point; each later mission opens with a short review of the earlier one.

### A4. Screens and interaction
- `A4.1` One idea per screen; picture before text; short sentences; no scrolling.
- `A4.2` Predict or try before the reveal; never show an answer before its question.
- `A4.3` The learner makes decisions — not just presses *Next*.
- `A4.4` Every video, image and sound matches the screen's topic exactly.
- `A4.5` **Video screens** have four places only: the hook story; real-world or documentary input in context, paused at checkpoints the learner answers; the short review that opens a later mission; and a remedial replay of a step the learner has already met. Keep standalone hooks, reviews, and remedial clips concise (~60 s or less); multi-beat factual or documentary input videos with embedded learner checkpoints may run longer (up to ~2 minutes) when needed to present real-world facts clearly without rushing. A video never replaces the learner's own discovery of a rule (B1), and every video pauses for, or ends with, a learner decision. Provide a **`↺ Replay this part`** control at each checkpoint, never play overlapping spoken praise while the video resumes, and show captions only for the English being taught, at the type floor.
- `A4.6` Motion and media are used only when they carry the meaning; nothing decorative competes for attention.
- `A4.7` **Visual-backed general and scientific facts (Global Rule):** Never present a general, geographic, or scientific fact as plain text alone. Always attach the exact text from the lesson resource alongside an accurate, high-resolution image: fetch a verified real photograph for real-world landmarks, world records, geography, and wildlife (e.g., Norway's Lærdal Tunnel, the Channel Tunnel, Iran's Bridge of 33 Arches), or generate a crisp, physically accurate cutaway/3D illustration for processes and mechanisms a camera cannot capture.
- `A4.8` **Physical & conceptual realism in simulations and visuals (Global Rule):** Every interactive simulation and visual must obey real-world physical and conceptual logic so learners build accurate mental models—roads wind around high peaks through realistic passes rather than climbing impossible spikes; vehicles begin visibly at the true origin (e.g., inside the town before a tunnel entrance) and complete the full route; structures match real engineering constraints (e.g., beam bridges supported by end piers only, tunnel portals aligned outside rock faces); vehicle motion speed and elapsed timers stay strictly proportional to real simulated durations (slow routes move noticeably slower and tick longer, fast routes move briskly so learners physically feel the time difference); and interactive option pickers open cleanly to the side without overlapping the visual stage.
- `A4.9` Animations that teach a rule move one step at a time, at the learner's tap, with everything else dimmed.
- `A4.10` The English being taught is the largest text on the screen, always in the same colours for the same sentence parts, and its words light up as they are spoken.
- `A4.11` **Type floor** (measured on a 1366 × 768 screen): the key sentence 32–40 px (≥ 30 px if it must wrap); any other English the learner reads, chooses, builds or types ≥ 24 px (≥ 22 px on a 1024-wide screen); prompts, grammar labels and feedback ≥ 18 px; badges, buttons and other navigation ≥ 14 px. If the text does not fit, show less at a time (one step, or a few items per part); never shrink the type.
- `A4.12` Pictures that carry meaning are large enough to read their details; never a thumbnail beside the key sentence.
- `A4.13` Every slide shows a small fixed number so teachers can point to it.
- `A4.14` Instructions follow A8: the guide speaks them, and one short written task line sits under the screen title. Captions show the English being spoken in dialogues and texts.
- `A4.15` **Access for every learner:** text stands out from what is behind it by at least 4.5 : 1 (3 : 1 for text of 24 px and over, or bold text of 18.7 px and over); every control the learner taps is at least 44 × 44 px; every control can be reached with Tab and used with Enter or Space, and shows where the keyboard focus is; every control has a name a screen reader can read (its words, or an `aria-label` for an icon). Nothing that reacts to a tap is out of the keyboard's reach.

### A5. Feedback and adaptation
- `A5.1` **Practice feedback:** a wrong answer first gets a guiding hint that pushes the learner to self-correct; it never gives the answer. After 2 misses, the correct option is highlighted.
- `A5.2` **Branching:** guided practice aims at about 80% success. Below that → short remedial booster; consistently high → challenge mission.
- `A5.3` **Mastery check:** no hints, one attempt, at least one item for every objective, in mixed formats (choose, type, build). Below threshold → remedial mini-lesson on the missed parts, then a second check on those parts only.
- `A5.4` **Recycling:** earlier items return later in the lesson and in the mastery check. Include one quick fluency round using only familiar language.

### A6. Motivation and results
- `A6.1` **No scores, star counts, counters or percentages on screen during the lesson.** Encouragement is spoken and written praise, plus Noro's short praise gesture after a right answer (A7).
- `A6.2` **Noro's praise gestures (2026-12-09):** after a right answer Noro shows one of several gestures — giving a star, a like, thumbs up, applause, a high five — and never the same gesture twice in a row. A gesture is a moment, not a reward that adds up: nothing is counted, totalled, collected or kept on screen.
- `A6.3` **At the end only:** the mastery celebration (celebration stars and Noro's mastery form) when the learner completes the final check with mastery (first try or after the remedial loop). Not reaching mastery → warm encouragement only, no celebration. Reaching the last screen alone never earns it.
- `A6.4` Detailed results (per-objective mastery, first-try / after-remedial / needs teacher support) go to the teacher report, not the student screen.
- `A6.5` **Teacher report in the LMS**, sent once when the lesson ends:
  - **Overall score:** the final check at the first try, 0–100.
  - **Overall status:** *passed* when the learner reaches mastery (first try or after the remedial loop), otherwise *completed* — never *failed*. A passed score of 100 means mastered first try; a passed score under 100 means mastered after extra practice.
  - **Each objective:** a score from all the learner's work on it in the lesson, in one colour band — **green** 85 or above (achieved), **amber** 45–84 (developing), **red** under 45 (needs support), **grey** skipped. The values objective (A1) shows done or skipped, without a score.
  - Objectives that are not green come first. Every band carries a word label as well as a colour, so colour is never the only signal.

### A7. Teacher voice and tone
- `A7.1` One high-quality, native-sounding teacher voice, generated with the approved voice tools (`.agents/rules/audio-tts-workflow.md`), gives instructions, CCQs, hints and praise, and narrates every lesson video. **For all English lessons, the teacher voice is locked to `Sulafat` (`en-GB`, warm British RP teacher tone).** Staff do not record lesson audio themselves. No browser TTS, no buzzer sounds.
- `A7.2` **The guide on screen is Guide Spark v3.3 — Noro ("The Luminous Sprite")**, a ceramic teardrop companion wearing the BAYAN dual-leaf silhouette (turquoise `#40B4B4` + gold `#D4B46C`), identical across every subject. It lives in the screen header as the *Hear Noro again* button, **borderless** — no medallion, ring or frame around it: calm at rest, it animates with `AUDIO_ENV` speech modulation only while the guide's voice speaks (never for story characters or model sentences), then sends a dual-leaf luminous pointer/dart toward what the learner taps next. If the learner does nothing for about 8 seconds, the pointer pulses once more (at most twice per screen). Motion tunes to age band (Young 6–11 vs. Teen 12–18). One form, one job: resting, speaking, directing, thinking/question (CCQs), insight ("notice this"), gentle nudge/encourage (after a miss, with a targeted diagnostic hint — never the answer), listening, praise after a right answer (a varied gesture, never the same one twice in a row — A6), and the mastery form **only** on the final screen after mastery (A6). It never covers text or a control and carries no extra message: the voice and the screen text do.
- `A7.3` Every target word and sentence has clear model audio and a replay button.
- `A7.4` On-screen text sounds like a warm, experienced teacher — no technical or camera jargon.
- `A7.5` **One language per lesson:** an English lesson is in English and an Arabic lesson in Arabic, including the teacher report. The one exception: brief Arabic support in an English lesson's remedial hints, when the teacher approves.

### A8. Instructions and words on screen
`A8.T` Every screen where the learner acts gives one instruction, in two forms that agree: a short written **task line** and the guide's spoken **guide line**.

| Piece | Where | Rules |
|---|---|---|
| **Task line** (written) | One line directly under the screen title, and nowhere else on the screen | Starts with an action verb (*Tap, Drag, Type, Choose, Build, Match, Listen, Watch, Read, Say, Record…*). 10 words or fewer, one sentence, ends with a full stop. Names a button exactly as it appears, without quotation marks. Says *tap*, never *click* or *press*. No *please, just, simply, easy*, no ALL CAPS, "&" or emoji. |
| **Guide line** (spoken, A7) | Plays when the screen opens; the Guide Spark replays it | Uses the task line's verb and object, then may add one reason or one thing to notice. 30 words or fewer (about 10 seconds), natural speech with contractions (*Let's, you'll*). Never reads out the rest of the screen and never gives the answer. Every screen with a task line has a recorded guide line; a screen without one says why in its data (for example, a story dialogue). |
| **Feedback** | By the learner's answer | *Right:* says what was right and why. *Not yet:* a hint aimed at that exact mistake (A5). Never *wrong* or *incorrect*. 20 words or fewer. |
| **Title** | Top of the card | Names the topic as a short phrase in sentence case (*How a tunnel is built*). 6 words or fewer, no "!" or "&". |
| **Buttons** | Controls | Verb first, 1–3 words, sentence case, no full stop (*Check, Next step, Hear it again*). |

- `A8.1` One word for one thing across the lesson: the same name for a part of the sentence, a button or an action every time.
- `A8.2` Emphasis comes from colour or weight, never from ALL CAPS or quotation marks.
- `A8.3` Progress inside a task shows as slots that fill, never as numbers (A6).
- `A8.4` Instructions stay short so the English being taught stays the largest thing on the screen (A4).

### A9. Questions and answer options
- `A9.1` **Stem:** one problem, with the main idea in the stem. A direct question or a sentence with one blank (`___`). No double negatives, no ALL CAPS.
- `A9.2` **How many options:** 2–4. Three is the default for choose items (one right answer, two real learner errors). A pair is fine when the choice really is binary (*is / are*).
- `A9.3` **All options look alike:** similar length and form. The right answer is not usually the longest or the most detailed. All options end with a full stop, or none do. Never *all of the above* or *none of the above*.
- `A9.4` **Distractors** are real learner errors, each tagged with its misconception (B1).
- `A9.5` **Order:** the player shuffles the options for every learner. The right answer never sits in the same place more than twice in a row, and over the lesson each place holds it about equally often. Keep a fixed order only when the order itself means something (numbers, a sequence), and mark it in the data.
- `A9.6` **Practice items:** every wrong option has its own hint, aimed at its mistake, which never contains the answer. The right option has feedback that confirms the reasoning, not just the result.
- `A9.7` **Final check and second check:** no hints (A5).

---

## Part B — Strand-Specific Rules

### B1. Grammar  *(guided discovery)*
- `B1.1` **Meaning → pronunciation → form → use.** The target first appears in a sentence from the story.
- `B1.2` **Discovery:** 2–3 contrasting cases; words visibly move, attach or change; a CCQ after each case.
- `B1.3` **Say the marker sentence(s)** — after the meaning CCQs and before the rule: the learner listens to the teacher's model **three times** (weak forms and endings shown on a stress bar), then records it. The lesson matches the recording on the device (ARCHITECTURE §4.15): word chips show what was clear, and the target form (*be* + V3) must be said clearly to pass. Two tries without a pass still let the learner move on; with no microphone the learner taps *I said it aloud*. Nothing is stored or sent (B5).
- `B1.4` **Rule:** the learner builds the formula; if wrong, a demo shows the correct order, then the reference table unlocks.
- `B1.5` **Practice order:** recognise → choose → order → produce → freer use.
- `B1.6` **HOTS:** find and fix errors, choose the form that fits the purpose. Distractors are real learner errors (e.g. V2 for V3).

### B2. Vocabulary  *(guided discovery)*

- `B2.1` **Full Author Spec:** `subjects/english/knowledge/standards/vocabulary-mpf-methodology.md` (pedagogical steps & checklist) and `ARCHITECTURE.md` §4.15 & §4.17 (speech router, Noro pointing, recording bar, short-clip peak gain). Every AI lesson author MUST follow this exact sequence without skipping or collapsing beats.
- `B2.2` **Placement, Load Cap & Two-Tier Triage:**
  - Always place **Stage 2: Pre-Teach Blocking Vocabulary** *after* **Stage 1: Context Lead-In & Prediction** (never open a reading/listening lesson cold with a word list).
  - Cap pre-teaching at **3–5 blocking/target words** per lesson. Non-target comprehension blockers in Reading/Writing are **not** pre-taught — support them inline via `AjyalReader` v1.5 `tier: 'blocker'` (Global Guardrails below); in Listening, give genuine blockers a brief pre-listen gloss (meaning + sound + picture only).
- `B2.3` **Global Vocabulary Introduction Pattern (Single-Card 4-Beat Gated M → P → Oral → F):** Present **one clean 3D flip-card per slide** (never 3–5 cards on one slide, never word lists or tile grids), with neutral badges (`Key Word 1`–`5`), **one single dynamic `.task-line`** under the title that updates bit by bit (never repeating instructions inside the card or announcing hidden beats), and an unobstructed, culturally screened real photo or cutaway:
  1. **Beat 1 — Meaning First + Flying Noro (Card Front; Zero Target Word, Zero Spelling):** Sulafat (`en-GB`) speaks a short concept prompt *without saying or displaying the target word* while borderless `<luminous-sprite>` Noro flies from the header dock to spotlight visual anchors in sync, then returns home. Learner locks in Meaning via a **1-tap meaning check** (+ an inline contrast cline in the side panel for gradable words such as *enormous*). Unlocks Beat 2.
  2. **Beat 2 — Pronunciation Before Print via 3 Color-Coded Sound Squares (Card Front; Zero Letters):** `.task-line` updates for listening discovery. Sulafat asks *"Which word means **[highlighted meaning]**?"* and pulses 3 color-and-shape sound squares (`●` Blue, `▲` Teal, `◆` Coral) holding **1 target word + 2 familiar distractors**, with `🔊 Hear all 3 again` below. **First tap triggers immediate reveal:** distractors dim, the winning square glows with animated stress dots, and Sulafat plays the full confirmation/explanation while the highlighted meaning phrase glows (replayable via `🔊 Meaning` or tapping the phrase; winning square `🔊 Tap` replays the isolated word + stress dots). Unlocks Beat 3.
  3. **Beat 3 — Mandatory Oral Practice: Listen 3× → 5-Second Record & Compare (Card Front; Before Spelling):** Learner completes **3 listens** on the winning square (tracked by a **3-pip listen tracker** — slots that fill, no numeric counters) → taps Record to swap `#mpfVoiceZone` in place with a full-width **5-second countdown bar** (`⏹ Recording… 5s`, tap early to finish; never reload mid-recording) → compares `🔊 Teacher` vs. `🎙️ You` (plus `↻` re-record). Runs strictly on-device via `speech-engine-router.js` (Web Speech API → optional consent-gated local Whisper → listen/self-assess fallback; nothing stored or sent) with automatic **`🗣️ I said it aloud!`** LMS fallback if microphone access is blocked. Unlocks Flip.
  4. **Beat 4 — Written Form + Syllable Sweep + Highlighted-Word CCQ (Card Back):** Flipping reveals the written word for the first time with the **stressed syllable highlighted**, auto-plays Sulafat while sweeping a highlight across each syllable (replayable anytime via the word bar or `🔊 Replay`), and verifies understanding with a lightweight **1-tap binary CCQ** (target word highlighted in warm amber inside the question; never *"Do you understand?"*). Pure Vocabulary lessons also show concise word grammar (part of speech, collocation/preposition partner, spelling cue) on the back. In Reading/Listening lessons, place Hadfield recycling (*Memorising → Personalising → Communicating*, calm pace) in Stage 5 (Post-Reading / Post-Listening).
- `B2.4` **Companion, Recording & Short-Clip Guardrails (All Lessons):**
  - *One Noro, never a substitute:* only the official shared borderless `<luminous-sprite>` Noro, never a custom SVG, and never two Noros on screen at once. Empty the header dock (`.is-noro-out`) while Noro flies out to point, then return home (`state="idle"`); tapping Noro at home always replays the active beat.
  - *Short word clips (`< 1.5 s`):* never use single-pass `ffmpeg loudnorm`; peak-normalise isolated word clips to exactly `-1.5 dBFS` so they match teacher prompts (`-16 LUFS`). Rebuild `audio-timings.js` after any clip change.
- `B2.5` Teach the book's word list only, in small sets; CCQs separate the word from its confusables; **practice order:** picture ↔ word → listen and choose → gap-fill in context → own sentence; recycle each target word several times and return to it in the mastery check.

### B3. Reading  *(before → while → after)*

- `B3.1` **Global Reading Stage (`AjyalReader` v1.5 — `.agents/skills/lab-module-skill/assets/reading-stage/`):** Always open Reading/Listening lessons with **Stage 1: Context Lead-In** *before* **Stage 2: Pre-Teach Blocking Vocabulary**. Display reading passages **on screen** (chunked cleanly by section with a `📖 PB pp.` bridge badge; keep the printed Workbook isolated per A2) using the shared `AjyalReader` component: warm-paper (`#fffdf8`) movable split stage (38%–72% draggable splitter, double-click reset), `Aa` text toggle, `Focus` sentence-tracking toggle, tap-to-recall blocking-word popovers, live green Evidence Spotlight + *Tap the Evidence* tasks, and silent-first comprehension unlocking post-read Sulafat word-and-sentence synced audio driven by `audio.currentTime` + `AUDIO_WORDS` (`scripts/audio_timings.py`).

- `B3.2` **Before:** activate what learners know; predict from title and pictures; pre-teach only words that block understanding (≤ 5).
- `B3.3` **While:** give the task before the text. Gist first, then detail; the text stays visible while answering.
- `B3.4` **After:** inference, opinion or personal response; reuse words from the text.
- `B3.5` Detail questions follow the text order. Read-along audio is available for younger grades.

### B4. Listening  *(before → while → after)*
- `B4.1` **Before:** context, prediction and key words.
- `B4.2` **While:** the task comes before the audio. First play for gist, second for detail; short segments; the learner controls replays.
- `B4.3` **After:** a transcript with key parts highlighted; notice sound features (stress, linking).
- `B4.4` Test understanding, not memory; answers follow the audio order.

### B5. Speaking  *(task cycle)*
- `B5.1` Model dialogue (audio) → a language bank of useful phrases → controlled practice (listen, repeat, record and compare) → purposeful task (role-play with a character, information gap).
- `B5.2` Fluency during the task; accuracy feedback after it.
- `B5.3` Stress and intonation shown visually: the learner records, compares their sound shape with the teacher's, and self-checks.
- `B5.4` Recordings stay on the device and are never stored or sent; any automatic word check must run on the device.

### B6. Writing  *(model → guided → independent)*
- `B6.1` Model text → notice its features (organisation, linkers, punctuation) → guided writing (build, order, complete sentences) → independent writing.
- `B6.2` A short success-criteria checklist before writing; self-check against it after.
- `B6.3` Younger grades work at sentence level before paragraph level.
- `B6.4` Auto-check closed items only; the teacher marks open writing.

### B7. Phonics and Pronunciation  *(systematic, early grades)*
- `B7.1` Systematic order: sound → letter → blend → segment → decodable words and sentences.
- `B7.2` Model audio for every sound, with a mouth-shape visual.
- `B7.3` Minimal pairs for common Arabic-speaker confusions (/p/–/b/, /f/–/v/, short /e/–/ɪ/).
- `B7.4` Tricky (sight) words are taught separately.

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

### ELT Pedagogy Knowledge Library (`subjects/english/knowledge/`)
Before storyboarding or auditing any unit, consult the structured ELT knowledge base in `subjects/english/knowledge/` (indexed via `python3 subjects/english/knowledge/build_index.py --query <topic>`):
- **Core Standards (`subjects/english/knowledge/standards/`):** `grammar-teaching-principles.md` (Thornbury's 6 Rules + Swan's 6 Criteria), `ccq-and-timeline-design.md` (Workman CCQ rules & SVG timelines), `cassial-lesson-planning.md` (Aitken CASSIAL & contraction guardrails), `arabic-learner-pedagogy-notes.md` (vocabulary load & affix scaffolding), `vocabulary-3-stage-progression.md` (Hadfield Memorising → Personalising → Communicating; calm-pace over speed stress), `pronunciation-and-sulafat-audio-standards.md`, and `arabic-pronunciation-and-spelling-profile.md` (Kenworthy intelligibility, syllable/sentence stress, weak forms, sound-to-spelling cues).
- **Arabic-L1 Diagnostics (`subjects/english/knowledge/l1-arabic/arabic-l1-error-bank.md`):** Primary source for realistic distractors and Noro's targeted error hints (zero-`be` passive, `by` vs. `with`, missing `do`, vowel/stress transfer).
- **Target Grammar & Mechanics (`subjects/english/knowledge/grammar/`, `subjects/english/knowledge/mechanics/`, `subjects/english/knowledge/prompts/`):** Pull exact CCQs, receptive interpretation tasks, and 2–3 rotating digital game mechanics per unit so consecutive lessons stay varied.

- **Post-Silent-Reading Tap-Any-Word Pronunciation (`AjyalReader` v1.5):** Once silent reading is complete, learners can **tap any individual word** in the passage to hear its clean, isolated British RP pronunciation in the teacher voice, with no sound from the neighbouring words — for **all reading texts**, never browser text-to-speech. Full-passage `🔊 Listen` uses the natural teacher recording of each section, with words lighting up as they are spoken. Both stay locked during silent comprehension so learners focus without distraction. Implementation (word-bank sprite, timings): ARCHITECTURE §4.17.


### Global Production & Quality Guardrails (Mandatory for Every Lesson — 2026-12-08)
- `G.1` **Composed from the shared toolbox, never a stripped or cloned shell:** every lesson is built from the shared toolbox (`.agents/skills/lesson-authoring/`): the shared portal (`res/intro/intro.html` with the lesson's own `intro-config.js`), the official borderless `<luminous-sprite>` Noro mounted via `GuideSpark.attachHome()`, `LessonKit`, the SCORM bridge v2, and a recorded guide line in the subject's teacher voice on every interactive screen. Its own styles take every colour, type size and type face from the Lesson Frame tokens (`ARCHITECTURE.md` §4.19), so all lessons share one look. The number, order and layout of screens are the lesson's own; it never copies another lesson's screens and swaps the words.
- `G.2` **Noro Assistant-Only Role & Authentic Audience:** Noro is strictly the learner's guide/coach — never make Noro the fictional recipient of a student writing or speaking task. Give learners logical, personalized real-world audiences (e.g., school science magazine, classmates, parents, exhibition visitors).
- `G.3` **Grounded 360° 3D Environments (`SimBoard 3D` v2.8+):** Never float a 3D diorama slab in empty sky. Always ground 3D scenes with a horizon ocean/ground plane fading into atmospheric fog, procedural surface textures (no flat untextured boxes), and an active learner decision task (never passive click-only pins).
- `G.4` **Mandatory `AjyalReader` v1.5 on Every Reading & Writing Model Text:** Never render a reading passage or writing model text as a plain static HTML box — always mount `AjyalReader` v1.5 with Silent-First `🔒 Read First` → `🔊 Listen` and an isolated Sulafat word-bank sprite.
- `G.5` **Arabic writing feedback (`ArabicWritingLadder` v1.0):** Arabic subject rule — see `subjects/arabic/PEDAGOGY.md` (same hint-first ladder as English writing).
- `G.6` **Global Writing Workshop Standard (`WritingWorkshop` v1.3):** Every writing task gives feedback in three labelled kinds — **`P` (Capitals/Punctuation)**, **`SP` (Spelling)**, **`G` (Grammar)** — and highlights only what helps at that moment. **Hint first, answer last (decision 2026-12-10):** each highlight shows its code only, so the learner tries first; tapping it gives a short clue that names what to check and never the fix (indirect feedback); the fix can be revealed only after two tries on that highlight, and every reveal is logged for the teacher. A **Nonsense / Real-English Gate** stops keyboard mash and random words (*"Keep my word"* is offered only for plausible capitalized proper nouns). After writing, the learner compares their text with the model on five measures: word count, sentence count and paragraph balance, sentence complexity and target grammar, topic coverage, and real-English share. Engine, thresholds and loading: ARCHITECTURE §4.17.
- `G.7` **Flexible Factual, Documentary & Conceptual Lesson Video Standard (2026-12-09):** For factual, documentary, and conceptual lesson videos (hooks, real-world input, or concept explainers), use a flexible hybrid workflow combining **verified open-license real video clips** (at whatever duration naturally serves the scene—never artificially capped at 3–6 s) with **2.5D programmatic animations** (layered depth, extruded cutaways, timelines, maps, storyboards, or conceptual models across *any* subject—science, geography, history, language, storytelling, or engineering—not restricted to technical topics). Avoid generative AI video for accuracy-critical diagrams or labeled facts. Build audio-first per scene in the locked teacher voice (`Sulafat` `en-GB` for English), append a **`1.5–1.6 s` silent visual hold** at every checkpoint scene end (pausing cleanly inside the hold), include `↺ Replay this part`, and never overlap spoken positive praise with resuming video narration (technical pipeline in `ARCHITECTURE.md` §4.11b and `.agents/rules/media-generation-workflow.md` §4).
- `G.8` **Mandatory Islamic Cultural Visual Screening (All Media — 2026-12-09):** Visually inspect every video clip (across its full trimmed range), photograph, cutaway, illustration, and generated asset before embedding it in any lesson or video. **Never** include immodestly/improperly dressed women, pigs, or any other people, animals, symbols, or items inconsistent with Islamic culture and school values. **Women appear only in hijab and modest, loose dress; if a picture or clip cannot meet this, choose a scene without women** (decision 2026-12-09). Prefer clean, person-free architectural, landscape, object, or vetted footage for open-license clips, and immediately replace any clip with non-compliant background frames.
- `G.9` **Two-Tier Text Vocabulary Standard (`AjyalReader` v1.5 — 2026-12-09):** Distinguish **target vocabulary** from **non-target comprehension blockers** in every reading passage and writing model text:
  1. *Target vocabulary (syllabus-mandated):* Pre-teach via the full `M → P → Oral → F` flow (B2), recycle in practice, and assess in mastery. Style in `AjyalReader` with the **warm amber highlight + dotted underline** (`.ar-kw`, default `tier: 'target'`).
  2. *Non-target comprehension blockers (Reading & Writing texts):* **Do not pre-teach** and never test in mastery. Support inline inside `AjyalReader` with `tier: 'blocker'` — styled with a **quiet dotted underline only** (`.ar-kw-blocker`, no heavy background fill so it never competes with Evidence Spotlight or target words). Tapping opens a lean popover with **1 dedicated, culturally vetted 16:9 illustration** (never a recycled passage banner), **1 crisp child-friendly English explanation** (≤ 8 words at learner level), and **1 `🔊` Sulafat pronunciation button**. Cap to genuine comprehension blockers (≤ 5–6 per short passage) so learners still practise inferring easy words from context.
  3. *Non-target blockers in Listening texts:* Because learners cannot pause mid-stream to tap a gloss, give genuine listening blockers a brief pre-listen gloss (meaning + sound + picture only — no spelling drill or mastery test).
- `G.10` **Multi-Step Custom Screen Instruction & No-Shorthand Rule (2026-12-09):** On any two-step interactive screen, **never** bundle Step 2's action (`"…, then …"`) into Step 1's `.task-line` while Step 2's controls are hidden. Update `.task-line` dynamically for the active step only, keep sub-panel headers purely structural (never hide extra instructions like `"(Tap in Order)"` inside column headers or slot placeholders), and **ban developer shorthand** (`P1.1`, `Blueprint`, `Slot`) from student-facing text—use plain-English semantic groupings (e.g., `Paragraph 1 — Overview`, `1. Where the tunnel is`).
- `G.11` **Drag-First, Tap-Fallback & Lock-Correct-on-Retry Standard (2026-12-09):** For matching and ordering tasks, make **drag-and-drop** the primary interaction (clear grab affordance, hover glow, magnetic snap) while keeping **tap-to-place / tap-to-undo** working silently underneath for trackpad and keyboard/touch accessibility. On retry after checking, **lock correct matches in green (`✓`)** and return only mismatched items so learners never redo work they already got right.
- `G.12` **Directed CCQ Discovery Ladder & Misconception-Locked Feedback Standard (2026-12-15):** Concept Checking Questions (CCQs) must never be random comprehension prompts or abstract philosophical questions (e.g., *"What matters most here?"* for Young/A2 learners). Every grammar/concept discovery sequence MUST follow the **4-Rung Directed CCQ Ladder** in `subjects/english/knowledge/standards/ccq-and-timeline-design.md`: (1) `anchor` (verify the real-world event in plain language), (2) `contrast` (expose the gap or break the L1/active-voice misconception), (3) `bridge` (direct the eye to the form carrying that meaning), and (4) `lock` (one short concept conclusion before the rule). Vocabulary CCQs use a 2-rung mini-ladder (`meaning_anchor` → `boundary`). Every discovery sequence must pass the **Chain-Dependency Test** (swapping two rungs breaks the logic; answers 1–3 make the rule obvious without a leap) and display a compact cumulative **Discovery Breadcrumb** (`✓` facts accumulated on screen) so learners see their own answers building the rule. In the pre-build question plan (§A1.2), list every discovery CCQ chain in a 4-column table (`Target Sentence | Rung & CCQ | Wrong Option & Misconception | Exact Written + Spoken Hint`). **Single Source of Truth for Feedback (Zero Text–Audio Drift):** every wrong-option hint is written once in `lesson-data.js`, tied to its exact `misconception` tag and target sentence (never contradicting the target grammar — e.g., never asking *"who does the action?"* on a passive-voice subject), and used verbatim to generate a dedicated `hintAudio` clip in `VOICE_SCRIPT.md` — never reuse generic fallback hint clips across slides.
