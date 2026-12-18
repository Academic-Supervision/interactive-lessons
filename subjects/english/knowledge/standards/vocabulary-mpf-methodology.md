---
id: standard-vocabulary-mpf-methodology
title: Vocabulary Pre-Teach & MPF Flip-Card Methodology (4-Beat Gated M → P → Oral → F)
category: standards
topics: [vocabulary, pre-teaching-vocabulary, mpf, flip-card, meaning-pronunciation-form, oral-practice, syllable-sweep, ccq, lexical-chunks, collocation, active-passive-vocab, two-tier-vocabulary]
cefr: [A1, A2, B1, B2]
age_bands: ["Young (6-11)", "Teen (12-18)"]
skills: [vocabulary, pronunciation, spelling, reading, listening]
l1_arabic_relevance: core
sources:
  - "Teach English as a Foreign Language, David Riddell — Unit 7: Teaching Vocabulary & Unit 11: Reading"
  - "Practical Techniques for Language Teaching, Michael Lewis & Jimmie Hill — Chapter 9: Techniques — Vocabulary"
  - "The Practice of English Language Teaching (3rd ed.), Jeremy Harmer — Chapter 2: Describing Language (Vocabulary, pp. 16-22)"
  - "Elementary Vocabulary Games, Jill Hadfield (Introduction pp. 4-5)"
  - "Ajyal Al-Mawaheb Interactive Lessons PEDAGOGY.md (B2, B3, Global Guardrails) & ARCHITECTURE.md (§4.15, §4.17)"
summary: "Canonical step-by-step author specification for Ajyal Al-Mawaheb vocabulary pre-teaching and introduction: Stage 2 context-first placement, 3-5 blocking-word cap, Two-Tier target vs. blocker triage, Single-Card 4-Beat Gated M → P → Oral → F progression, Pure Vocabulary Lesson arc, and audio/QA guardrails."
---

# Vocabulary Pre-Teach & MPF Flip-Card Methodology

This document is the **canonical, step-by-step specification** for every AI lesson author (Gemini, Claude Code, Cursor, Codex) building vocabulary pre-teaching or vocabulary introduction slides in Ajyal Al-Mawaheb interactive lessons. It implements `PEDAGOGY.md` §B2 and complements `standard-vocabulary-3-stage-progression` (Hadfield's game progression) and `ARCHITECTURE.md` §4.15 & §4.17.

---

## 1. Placement, Load Cap & Two-Tier Triage

Before creating any vocabulary pre-teach slide, apply these four non-negotiable rules:

1. **Context-First Placement (Stage 2, Never Stage 1):** In Reading and Listening lessons, always place **Stage 2: Pre-Teach Blocking Vocabulary** *after* **Stage 1: Context Lead-In & Prediction**. Never open a lesson cold with a vocabulary list or word cards before activating the topic and schema (`PEDAGOGY.md` B3–B4).
2. **Strict Blocking-Word Cap (3–5 Words Max):** Pre-teach **only** the **3–5 words** that are syllabus-mandated targets or strictly block comprehension of the main text/recording. Never pre-teach easy or non-blocking words that learners can deduce from context.
3. **Two-Tier Text Vocabulary Triage (`AjyalReader` v1.5):**
   - **Tier 1 — Target Vocabulary (`tier: 'target'`):** Pre-teach using the full **4-Beat Gated M → P → Oral → F** flip-card sequence below, recycle in post-reading/practice stages, and assess in the mastery check. Highlight in `AjyalReader` with warm amber background + dotted underline (`.ar-kw`).
   - **Tier 2 — Non-Target Comprehension Blockers (`tier: 'blocker'`):**
     - *Reading & Writing texts:* **Do not pre-teach** and never test in mastery. Support inline inside `AjyalReader` with a quiet dotted underline only (`.ar-kw-blocker`), opening a lean popover with 1 dedicated, culturally screened 16:9 illustration (never a recycled banner), 1 child-friendly English gloss (≤ 8 words), and 1 `🔊` isolated Sulafat pronunciation button (cap at ≤ 5–6 per short passage).
     - *Listening texts:* Because learners cannot pause mid-stream to tap a gloss, give genuine listening blockers a brief pre-listen gloss (meaning + sound + picture only — no spelling drill or mastery test).
4. **One Clean 3D Flip-Card Per Slide:** Present **exactly one 3D flip-card per slide** (never 3–5 cards crammed on one slide, never word lists, and never tile grids).

---

## 2. Slide Shell & Visual Contract (Every Pre-Teach Slide)

Every vocabulary pre-teach slide must follow this exact layout and UI contract:

- **Neutral Slide Badge:** Label slides neutrally as `Key Word 1`, `Key Word 2`, … `Key Word 5`. Never print the target word in the screen title, badge, or image caption during Beats 1–3.
- **Single Dynamic Instruction Line (`.task-line`):** Place **one** short written task line directly under the screen title (`PEDAGOGY.md` A8: verb-first, ≤ 10 words, full stop). Update `.task-line` dynamically as each beat unlocks — **never** bundle future beats into Step 1 (`"…, then …"`) and **never** repeat instructions inside the card.
- **Unobstructed, Culturally Vetted Visual:** Use one large, crisp real photograph or physically accurate cutaway illustration with zero text labels showing the target word. Every image must pass the **Islamic Cultural Visual Screening Rule** (`PEDAGOGY.md` Global Guardrails).
- **Single-Noro Continuity (Borderless `<luminous-sprite>`):** Mount only the official shared Noro via `GuideSpark.attachHome()` (never a custom SVG, never two Noros on screen, never a circular medallion/ring). When Noro flies out to point at visual anchors in Beat 1, empty the header dock (`.is-noro-out`) and return Noro home (`state="idle"`) when done; tapping Noro at home always replays the current beat's prompt (`ARCHITECTURE.md` §4.17).
- **Zero-Scroll Fit:** All 4 beats must fit cleanly inside `1366×768` and `1024×768` (and tablet profiles) with zero vertical or horizontal scrolling (`gate_audit.py` + `type_audit.py`).

---

## 3. The 4-Beat Gated M → P → Oral → F Sequence (Exact Steps)

Each target word card **must** execute these four gated beats in strict order. A learner cannot skip ahead to written spelling before completing Meaning, Sound Discovery, and Oral Practice.

### Beat 1 — Meaning First + Flying Noro *(Card Front · Zero Target Word · Zero Spelling)*
1. **Spoken Concept Prompt (No Target Word):** When the slide opens, **Sulafat (`en-GB`)** speaks a short, level-appropriate concept prompt directing attention to the visual scene *without saying or displaying the target word*.
2. **Flying Noro Visual Pointing:** In sync with Sulafat's audio, borderless Noro flies from the header dock to key visual anchor point(s) on the image (`state="speaking"`), then returns home (`state="idle"`).
3. **1-Tap Meaning Lock:** The learner completes a lightweight **1-tap meaning check** (e.g., 2 short meaning choices or visual concept lock) to confirm they understand the concept *before* hearing the word. Never flash an isolated word and ask *"What does X mean?"* or display an ungraded dictionary definition.
4. **Inline Contrast Cline (Gradable Words Only):** For gradable adjectives/adverbs (e.g., *enormous*, *freezing*, *tiny*), display a compact inline contrast cline in the side panel (e.g., *tiny → small → big → [ ? ]*) so learners anchor degree visually without seeing the target word yet.
5. **Gate:** Completing Beat 1 locks in the confirmed meaning phrase and unlocks Beat 2.

### Beat 2 — Pronunciation Before Print *(Card Front · 3 Color-Coded Sound Squares · Zero Letters)*
1. **Dynamic Prompt:** `.task-line` updates for listening discovery. Sulafat asks: *"Which word means **[highlighted meaning phrase]**?"* while the confirmed meaning phrase glows on the card.
2. **3 Color-and-Shape Sound Squares (Zero Letters):** Display three accessible, color-and-shape-coded sound squares with **no written letters**:
   - `●` **Blue**
   - `▲` **Teal**
   - `◆` **Coral**
   One square holds the **isolated target word**; the other two hold **familiar distractor words** already known to the learner (avoid easily confused near-synonyms at A1–A2). Shuffle positions per card so the target is not always in the same square.
3. **Auto-Sequence & Replay Control:** Pulse each square as its isolated Sulafat clip plays, and place a **`🔊 Hear all 3 again`** button directly below the squares.
4. **Immediate Reveal on First Tap:** Because the learner has not heard the word before, tapping any square triggers an immediate, low-stress reveal (never a frustrating guess loop):
   - Distractor squares dim softly.
   - The **winning square glows** and displays **animated stress/syllable dots** (larger dot for primary stress).
   - Sulafat plays the full spoken confirmation/explanation while the highlighted meaning phrase glows.
   - The learner can replay the explanation via **`🔊 Meaning`** (or tapping the highlighted phrase) and replay the isolated target word + stress dots via **`🔊 Tap`** on the winning square.
5. **Gate:** Immediately after the Beat 2 reveal finishes, Beat 3 unlocks in place on the front of the card.

### Beat 3 — Mandatory Oral Practice: Listen 3× → 5-Second Record & Compare *(Card Front · Before Spelling)*
1. **3-Listen Gate (3-Pip Tracker):** `.task-line` updates to guide listening and speaking. The learner must tap the winning square **3 times** to hear Sulafat's isolated model, tracked by a **3-pip listen tracker** (visual slots that fill — never numeric counters like `1 / 3` per `PEDAGOGY.md` A6 & A8).
2. **5-Second In-Place Recording Bar:** After the 3rd listen, the Record control unlocks. Tapping Record swaps the voice container (`#mpfVoiceZone`) **in place** with a full-width **5-second countdown bar** (`⏹ Recording… 5s`, tap early to finish). **Never** re-render or reload the screen mid-recording, and never squeeze recording status text into compact icon buttons (`ARCHITECTURE.md` §4.17).
3. **Teacher vs. You Comparison:** When recording stops, display **`🔊 Teacher`** beside **`🎙️ You`** (with a **`↻`** re-record button) so the learner hears their own pronunciation right next to Sulafat's British RP model.
4. **On-Device Speech Engine & LMS Fallback (`ARCHITECTURE.md` §4.15):**
   - Pronunciation capture uses `speech-engine-router.js` strictly **on-device** (progressive enhancement: local browser `SpeechRecognition` → optional consent-gated local Whisper `Xenova/whisper-tiny.en` → listen/self-assess fallback). Recordings stay in memory and are **never** stored or sent to a server.
   - If microphone permission is denied or unavailable inside an LMS iframe, automatically present **`🗣️ I said it aloud!`** so the learner can always progress and SCORM completion never breaks.
5. **Gate:** Completing Compare (or tapping `🗣️ I said it aloud!`) unlocks the **Flip** button to reveal Beat 4.

### Beat 4 — Written Form + Syllable Sweep + Highlighted-Word CCQ *(Card Back)*
1. **3D Flip & Stressed-Syllable Display:** Tapping **Flip** rotates the card to the back, revealing the **written word** (or lexical chunk) for the first time with the **primary stressed syllable visually highlighted**.
2. **Auto-Play + Syllable-by-Syllable Sweep:** Sulafat automatically pronounces the target word while a **syllable-by-syllable highlight sweep** animates across the written syllables. Learners can replay anytime by tapping the word bar or **`🔊 Replay`**.
3. **Mode Calibration on Card Back:**
   - *Reading / Listening Pre-Teach (Blocking Words):* Keep the back clean and lightweight — written form + syllable sweep + 1-tap CCQ only.
   - *Pure Vocabulary Lesson (Active Target Set):* Also show concise word grammar (part of speech, collocation/preposition partner like *rely on*, or spelling/inflection cue like *hit → hitting*).
4. **1-Tap Binary CCQ (Warm-Amber Target Highlight):** Close the card with one crisp Yes/No or binary Concept Checking Question (`standard-ccq-and-timeline-design.md`; never *"Do you understand?"*). Highlight the target word in **warm amber** inside the question text.
   - *Right answer:* Brief confirmation + Noro varied praise gesture (never the same gesture twice in a row — `PEDAGOGY.md` A6).
   - *Wrong answer:* Targeted diagnostic hint from Noro prompting self-correction (never revealing the answer on the first miss — `PEDAGOGY.md` A5).
5. **Gate:** Answering the CCQ unlocks **Continue →** to move to the next key word (or to Stage 3 First Read / First Listen).

---

## 4. Audio Mastering & Recycling Guardrails

- **Locked Teacher Voice:** All English prompts, explanations, isolated words, and CCQs use **Sulafat (`en-GB`, warm British RP)** in 24 kHz mono 48 kbps MP3 format (`.agents/rules/audio-tts-workflow.md`). Never use browser `speechSynthesis`.
- **Short-Clip Peak Normalization (`< 1.5 s` Rule):** Normalise prompts and sentences to **`-16 LUFS`**, but **never** apply single-pass `ffmpeg loudnorm` to isolated single-word clips under 1.5 seconds (it attenuates short clips by 15–34 dB). Always normalise isolated word clips by exact measured peak gain to **`-1.5 dBFS`** so every word sounds as loud as the teacher's prompts (`ARCHITECTURE.md` §4.17).
- **Word Timings:** After adding or updating any audio clip, run `python scripts/audio_timings.py subjects/<subject>/lessons/<lesson>/res` so `AUDIO_ENV` and `AUDIO_WORDS` stay within ±0.25 s (`ARCHITECTURE.md` §4.6).
- **Post-Reading / Post-Listening Recycling:** In Reading and Listening lessons, recycle the pre-taught target words in **Stage 5 (Post-Reading / Post-Listening)** using Hadfield's 3-stage progression (*Memorising → Personalising → Communicating*) at a calm pace without speed-stress timers.

---

## 5. Pure Vocabulary Lesson Pattern (Slide-by-Slide Arc)

Use this full 5-stage arc when vocabulary is the **primary lesson aim** (uniting Harmer's ESA, Riddell's MPF, the Ajyal 4-Beat Flip-Card, and Hadfield's 3-stage retention model):

1. **Stage 1 — Hook / Schema Lead-In (Engage):** Noro opens a visual scene, riddle, or category spark that activates the topic without displaying the word list.
2. **Stage 2 — 4-Beat Gated MPF Flip-Card Presentation (Study):** One flip-card per slide introducing the target lexical set or chunks via Beat 1 (Meaning + Flying Noro) → Beat 2 (3 Color-Coded Sound Squares) → Beat 3 (Listen 3× + 5s Record & Compare) → Beat 4 (Written Form + Syllable Sweep + Word Grammar + 1-Tap CCQ).
3. **Stage 3 — Memorising (Controlled / Linguistic Game):** Calm-paced recognition and form-fixing mechanic from `subjects/english/knowledge/mechanics/` (e.g., *Pelmanism Memory Flip*, *Category Sort*, or *Minimal-Pair Sound Match*) — no aggressive speed timers.
4. **Stage 4 — Personalising (Guided):** Learners connect the target words to their own lives, preferences, or opinions using locked-until-built frames (e.g., *Personalise My Card* or personal ranking).
5. **Stage 5 — Communicating & Spaced Recall (Activate / Communicative Game):** Learners deploy the words to complete a real non-linguistic goal with Noro (e.g., *Map Route Navigator*, *Barter & Set Collector*, *Twenty Questions Deduction*), finishing with a contextualized recall check so every active item is recycled **at least 3 times**.

---

## 6. Linguistic & Lexical-Chunk Guardrails

- **More Than Single Words:** Teach and display multi-word chunks and collocations together (*make a mistake, heavy rain, take after, by the way* — Lewis & Hill, Ch. 9.1 & 9.8; Harmer, Ch. 2). Do not over-dissect fixed functional chunks (*"Would you mind…?"*, Lewis & Hill, Ch. 9.2).
- **Group Strategically:** Organize sets by theme, superordinate/hyponym (*furniture → chair, table*), or grammatical partners, while avoiding easily confused near-synonyms in the same A1–A2 presentation (Harmer, Ch. 2; Lewis & Hill, Ch. 9.5 & 9.7).
- **Polysemy, Connotation & Register:** Anchor polysemous words (*patient, odd, cut*) in one clear context per card; flag positive/negative connotation and formal vs. informal register (Harmer, Ch. 2; Riddell, Unit 7).
- **Active vs. Passive Triage:** Reserve the full 4-Beat pre-teach and Pure Vocabulary arc for **active/target** vocabulary; treat non-blocking words in texts as inline `tier: 'blocker'` glosses or post-comprehension context deduction (Riddell, Unit 7; Lewis & Hill, Ch. 9.3).

---

## 7. Author Self-Audit Checklist (Before `lesson_check.py --browser`)

- [ ] Vocabulary pre-teach appears in **Stage 2** (*after* Stage 1 Context Lead-In), capped at **3–5 blocking/target words**.
- [ ] Exactly **1 flip-card per slide** with neutral `Key Word 1`–`5` badges and **zero target spelling** visible in Beats 1–3.
- [ ] Single dynamic `.task-line` under the title updates per beat (no duplicated instructions inside the card; no bundled future-beat verbs).
- [ ] Beat 1 has Sulafat concept prompt (no target word) + borderless Flying Noro pointing + 1-tap meaning lock (+ cline for gradable words).
- [ ] Beat 2 has 3 zero-letter sound squares (`●` Blue, `▲` Teal, `◆` Coral) + `🔊 Hear all 3 again` + immediate reveal with animated stress dots, `🔊 Meaning`, and `🔊 Tap`.
- [ ] Beat 3 enforces 3 listens (3-pip tracker, no numbers) → in-place 5-second countdown bar → `🔊 Teacher` vs. `🎙️ You` compare + `🗣️ I said it aloud!` LMS fallback.
- [ ] Beat 4 reveals stressed syllable + auto-playing syllable-by-syllable sweep + warm-amber highlighted-word 1-tap binary CCQ.
- [ ] Isolated `< 1.5 s` word clips peak-normalised to `-1.5 dBFS`; `audio_timings.py` rebuilt; all images culturally screened; `0` scroll/overflow at `1366×768` and `1024×768`.
