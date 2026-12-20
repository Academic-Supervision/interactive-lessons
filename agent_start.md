# AGENT_START.md — Single-Prompt Entrypoint for Interactive Lesson Production

> **Drop-in Location:** Repository root (`interactive live copy/AGENT_START.md`, alongside `AGENTS.md`, `PEDAGOGY.md`, `ARCHITECTURE.md`, `GEMINI.md`, `CLAUDE.md`).
> **Trigger Prompt:** Any user prompt such as:
> `أنتج درساً تفاعلياً للملف المرفق باتباع AGENT_START.md`
> or
> `Produce an interactive lesson for the attached file following AGENT_START.md`
> **Baseline Sync:** Repo `STATE.json` v2.12.0 + Directed CCQ Discovery Ladder & Bayan Portal Standard (`2026-12-15`).

---

## 0. Absolute Execution Contract (Read First)

When triggered with a textbook PDF, image, or lesson brief, you MUST execute this workflow in **two strict gates**.
- **NEVER write HTML, JS, CSS, audio, or ZIP files before Gate 1 is explicitly approved.**
- **NEVER ask unnecessary setup questions** that can be read directly from the attached textbook page or inferred from this file.
- **STOP after Gate 1** and wait for the user to reply **`نفّذ`** or **`Approve`** (or request edits).
- After approval, execute **Gate 2** end-to-end (Build → Automated QA → Visual Verification → SCORM 1.2 Package) without stopping midway unless a genuine blocker occurs.

---

## 1. Repository Layout & Authority Order

The workspace is organized into **two halves**: global framework at the root and subject-scoped lessons under `subjects/<subject>/`.

```text
interactive live copy/
├── AGENT_START.md                  # THIS FILE — single-prompt operating manual
├── AGENTS.md / GEMINI.md / CLAUDE.md
├── PEDAGOGY.md                     # Master instructional & UX law
├── ARCHITECTURE.md                 # Shell, SCORM, and sync architecture
├── STATE.json                      # Live component & standard versions (v2.12.0)
├── CHANGELOG.md / ROADMAP.md
├── .agents/
│   ├── skills/lab-module-skill/    # Packaging, SCORM 1.2, audio & verification scripts
│   ├── rules/                      # 6 global agent rules
│   └── presets/video-explainer/ajyal-lesson.json
├── scripts/
│   ├── sync_shared.py              # Copies global + subject shared files into lessons
│   ├── audio_timings.py            # Generates res/js/audio-timings.js (ENV + WORDS)
│   └── lesson_check.py             # 4-layer QA gate (--browser runs Playwright audits)
└── subjects/
    ├── english/
    │   ├── README.md               # Voice (Sulafat en-GB), LTR, English rules
    │   ├── theme/lesson-theme.css  # Blue theme
    │   ├── components/writing-workshop/  # Harper WASM (en-GB) + nspell
    │   ├── knowledge/              # 91 ELT cards (query via build_index.py)
    │   └── lessons/
    │       ├── ew5-u3-grammar/     # Canonical reference shell (38 screens)
    │       ├── ew5-u3-reading/
    │       ├── ew5-u3-writing/
    │       └── eg10-u1-l1-reading/
    └── arabic/
        ├── README.md               # Arabic voice, RTL rules
        ├── theme/lesson-theme.css  # Terracotta theme
        ├── components/arabic-writing/    # Hunspell WASM + Ayaspell
        └── lessons/
```

### Mandatory Read Order (When Running Inside the Repo)
1. `STATE.json` (verify current component versions).
2. `PEDAGOGY.md` + `ARCHITECTURE.md`.
3. `subjects/<subject>/README.md` (language, direction, narrator voice, theme).
4. For English lessons, query the ELT knowledge base before planning:
   ```bash
   python3 subjects/english/knowledge/build_index.py --query "<lesson grammar/skill topic>"
   ```
5. `.agents/skills/lab-module-skill/SKILL.md` (SCORM & packaging scripts).

### Shared-Files Rule (Non-Negotiable)
- **Canonical Lesson Path:** `subjects/<subject>/lessons/<lesson-id>/`
- **NEVER hand-edit shared engine/component files inside a lesson folder.** Shared files live in `.agents/skills/lab-module-skill/assets/` and `subjects/<subject>/components/` and are distributed by `scripts/sync_shared.py`.
- **Clone-First / Data-Only:** Clone the canonical lesson shell (`subjects/english/lessons/ew5-u3-grammar/` for English or the subject's reference lesson), then author **only** `res/js/lesson-data.js`, `res/audio/`, and `res/img/` (plus `index.html` title/meta/portal config if needed).
- **Mandatory Player & Test Hook:** Keep all screens inside `LESSON_DATA.screens` (`res/js/lesson-data.js`) and keep `res/js/lesson-player.js` intact—including:
  ```js
  if (/[?&]test=1\b/.test(location.search)) global.__T = { STATE, DATA, renderCurrentScreen };
  ```
  Breaking this contract disables `lesson_check.py` and automated browser audits.

---

## 2. Gate 1 — Mandatory Instructional Plan (STOP & WAIT)

Read every page of the attached textbook file carefully. Output a clean, structured **Gate 1 Plan** containing **all 6 sections below**, then **STOP** and ask the user to reply **`نفّذ`** (or **`Approve`**) or request changes.

### Gate 1 Required Output Sections

1. **Lesson Intake & Scope**
   - Subject (`english` or `arabic`), Grade, CEFR level, Textbook title, Unit/Lesson, Student Book (SB) page numbers, Workbook (WB) page numbers (excluded from copying), target `lesson-id` (kebab-case, e.g. `mg3-u5-l1-listen-discuss`), and confirmation of **Bayan Portal Intro** (`assets/intro/bayan_portal.mp4`).
   - If the lesson exceeds **20 screens**, propose splitting into **2 focused missions** (Mission 1 & Mission 2) and state which mission will be built first.

2. **Measurable *Can-Do* Objectives (`O1..On` + `A1`)**
   - Concrete, observable *Can-Do* objectives mapped to SCORM reporting bands (`O1`, `O2`, `O3`, ...), plus **`A1`** (the final authentic communicative / real-world production task).

3. **Two-Tier Vocabulary Triage**
   - **Tier 1 — Stage 2 Pre-Teach Targets (3–5 blocking words MAX):** Words essential for understanding the lesson's core input/task. Each gets 1 dedicated 4-Beat `M → P → Oral → F` flip-card slide *after* Stage 1 Lead-In.
   - **Tier 2 — Quiet Reading Blockers (if Reading):** Non-target unfamiliar words glossed quietly with dotted underlines (`.ar-kw-blocker`) inside `AjyalReader`, never taught as full pre-teach cards.

4. **4-Column Directed CCQ Discovery Ladder Table (Mandatory for Grammar & Meaning Discovery)**
   Every concept-checking sequence MUST be planned upfront in this exact 4-column table:

   | Target Sentence / Word | Rung & Ordered CCQ | Wrong Option & Misconception | Exact Written + Spoken Hint (1-to-1) |
   |---|---|---|---|
   | e.g., *This bridge is made of stone.* | **1. Anchor:** What is the main focus of this sentence? | *The workers' names* (confuses passive topic focus with agent) | *"Look at the first words: 'This bridge…' The sentence focuses on the bridge, not who built it."* |

   - **Grammar Rung Order:** `anchor` → `contrast` → `bridge` → `lock` (never random or shuffled).
   - **Vocabulary Rung Order:** `meaning_anchor` → `boundary` (warm-amber binary check).
   - **Mandatory Verification Tests before finalizing the table:**
     - **Swap Test:** Swapping any two rungs must break logical scaffolding; if it doesn't, reorder or rewrite.
     - **Inevitability Test:** Answering Rungs 1→N must make the rule/concept *inevitable* before the rule is ever stated.
     - **Zero Contradiction Test:** Every wrong-option hint must target *that exact misconception*—never contradict the target structure (e.g., never tell a student to "find who does the action" on a passive-voice focus CCQ).

5. **Screen-by-Screen Lesson Spine**
   - Numbered table: `Screen # | Stage | Screen Type / Engine | Objective ID | Learner Action & Content Summary`.
   - Must follow the pedagogical arc: **Portal Intro → Stage 1 Lead-In (context/hook) → Stage 2 Pre-Teach Vocab (3–5 words) → Core Input / Discovery (Reading / Listening / Directed CCQ Grammar) → Controlled → Freer / Authentic Task (`A1`) → Mastery Celebration & Workbook Invitation**.

6. **Visual, Media & Cultural Screening Plan**
   - List every planned image/video/3D scene with explicit confirmation of:
     - **Cultural Modesty Screening:** Women appear *only* in hijab and modest loose dress; otherwise use clean, person-free scenes/objects/architecture.
     - **Workbook Isolation:** Zero Workbook exercises, sentences, or answers copied; lesson closes with an invitation to open the physical/digital Workbook.

> **GATE 1 HARD STOP:** End your Gate 1 response with a single concise prompt asking the user to reply **`نفّذ`** / **`Approve`** to start Gate 2, or specify any edits.

---

## 3. Non-Negotiable Pedagogical & Technical Standards (Gate 2)

Every lesson built in Gate 2 MUST comply with **all** rules below without exception.

### 3.1 Bayan Portal Intro (Default — Do Not Use Ajyal Portal Unless Requested)
- Source file: `.agents/skills/lab-module-skill/assets/intro/bayan_portal_master_1080p.mp4`; the trimmed 720p clip the lessons play is `assets/intro/bayan_portal.mp4` (copied by `sync_shared.py` when `res/intro/intro-config.js` names it).
- Trim and encode to **720p**, audio normalized to **`-16 LUFS`**, trimmed at **`9.60s`** (right at the golden flare, *before* the fake AI tablet appears).
- Required portal timing parameters:
  - `emergeStart: 8.15`
  - `emergeFull: 9.40`
  - `finishAt: 9.55`
  - `tunnelEnd: { x: 0.5, y: 0.50 }`
- Use the Ajyal Al-Mawaheb portal **only** if the user explicitly requests it.

### 3.2 Guide Spark v3.3 — Borderless Noro (`<luminous-sprite>`)
- Use ONLY the official shared `<luminous-sprite>` component—never hand-code custom Noro SVGs.
- **Never show two Noros** simultaneously on screen.
- Vary praise gestures across consecutive correct answers (never trigger the same gesture twice in a row).
- Show Noro's **mastery form ONLY on the final screen after mastery** is achieved.
- **Assistant-only role:** Noro guides, encourages, and cues; Noro is **never** a fictional character, pen-pal, or audience for writing or speaking tasks.

### 3.3 Audio, Voice & Timing Sync
- **Studio TTS ONLY:** Never use browser `window.speechSynthesis`. Never use harsh error buzzers.
- **Voices:**
  - English: **`Sulafat` (`en-GB`)**.
  - Arabic: Follow `subjects/arabic/README.md` (official approved Arabic narrator voice).
- **Audio Mastering:**
  - Format: **24 kHz, mono, 48 kbps MP3**.
  - Prompts, hints, dialogues, and reading passages: normalize to **`-16 LUFS`**.
  - **Isolated single-word clips (`< 1.5 s`):** Peak-normalize to **`-1.5 dBFS`** (NEVER run single-pass `loudnorm` on short word clips—it clips/pumps audio).
- **Zero Text–Audio Drift (Single Source of Truth):**
  - Every `hint` string MUST have its own unique 1-to-1 `hintAudio` file spoken verbatim from that exact `hint` text.
  - **Never** reuse a generic shared fallback hint or mismatched audio clip across different distractors.
- **Rebuild Timings:** After generating/updating audio, always run:
  ```bash
  python scripts/audio_timings.py subjects/<subject>/lessons/<lesson-id>
  ```
  to rebuild `res/js/audio-timings.js` (`AUDIO_ENV` 20 ms hop + `AUDIO_WORDS` Parakeet/word timings).

### 3.4 Vocabulary Pre-Teach (`M → P → Oral → F` — `PEDAGOGY.md` §B2)
- Always placed in **Stage 2** (strictly *after* Stage 1 Lead-In).
- **3–5 blocking words maximum**, **1 flip-card per slide**, neutral badges (`Key Word 1` … `Key Word 5`), dynamic `.task-line` updating per beat.
- Enforce the full **4-Beat Gated Progression**:
  1. **Beat 1 (Meaning):** Context visual/meaning + Flying Noro + 1-tap meaning lock.
  2. **Beat 2 (Pronunciation — Zero-Letter First):** 3 zero-letter color/shape sound squares (`●` / `▲` / `◆`) → immediate reveal + stress dots (no spelling shown before sound).
  3. **Beat 3 (Oral Production):** 3-pip listen gate → 5-second in-place countdown recorder & *Teacher vs. You* playback comparison + **`🗣️ I said it aloud!`** LMS fallback button (for devices without mic permissions).
  4. **Beat 4 (Written Form + Check):** Reveal written word + syllable sweep + warm-amber binary CCQ.

### 3.5 Directed CCQ Discovery Ladder (`ccqChain`)
- Implement grammar/meaning discovery as an ordered `ccqChain` (`anchor → contrast → bridge → lock`) rather than isolated or shuffled questions.
- Display a **cumulative Discovery Breadcrumb** bar showing each locked insight as the learner climbs the ladder.
- Every wrong option displays its dedicated misconception-specific `hint` and plays its exact 1-to-1 `hintAudio`.

### 3.6 Reading (`AjyalReader` v1.5)
- **Silent-First Gate:** Start in `🔒 Read First` mode; unlock `🔊 Listen` only after silent reading interaction/completion.
- **Tap-Any-Word Audio:** Wire an isolated `Sulafat` word-bank audio sprite so learners can tap any word in the passage to hear it cleanly.
- **Two-Tier Highlighting:** `.ar-kw` (amber) for Stage 2 target words vs. `.ar-kw-blocker` (quiet dotted underline) for Tier-2 glossed blockers.
- **Evidence Spotlight:** Highlight the exact supporting sentence in green when checking comprehension answers.

### 3.7 Writing (`WritingWorkshop` v1.3)
- **Authentic Real-World Audience:** Frame every writing prompt for a genuine audience/purpose (e.g., school magazine, travel blog, community notice)—never "write to Noro".
- **Hint-First Error Codes:** Guide revision with `P` (Punctuation), `SP` (Spelling), `G` (Grammar) hints before revealing fixes.
- **Grammar & Spell Engine:**
  - English: Lazy-loaded **Harper WASM** (`harper_wasm_slim_bg.wasm`) + `nspell` fallback.
  - Arabic: **Hunspell WASM + Ayaspell** (`subjects/arabic/components/arabic-writing/`).
- **Nonsense / Real-English Gate:** Reject gibberish or off-language submissions before scoring/comparison.
- **5-Measure Student-vs-Model Comparison:** Compare student draft against the annotated model across 5 explicit rubric dimensions.

### 3.8 3D Simulations (`SimBoard 3D` v2.8+)
- When a lesson includes a 3D simulation, use a **grounded 360° horizon** (never a floating slab in empty void), realistic lighting/physics/textures, and an **active learner decision task** tied to a lesson objective.

### 3.9 Cultural Visual Screening & Workbook Isolation
- **Visually inspect every generated or fetched image** before packaging.
- **Modesty Rule:** Women appear *only* in hijab and modest loose clothing. When human figures are unnecessary, default to person-free scenes, objects, or architecture.
- **Workbook Isolation:** Never copy Workbook questions, sentences, or answer keys into the interactive lesson. Close the lesson with a clear invitation to complete the matching Workbook pages.

### 3.10 Motivation, Layout & SCORM 1.2 (v2.0.1)
- **Zero In-Lesson Scores/Counters:** Never show numeric scores, percentages, star counts, or streak counters *during* the lesson.
- **End-Only Celebration:** Show celebration stars on the final screen *only* when mastery is achieved.
- **Zero Scroll Floor:** Every screen must fit with **zero vertical or horizontal overflow** at both desktop (`1366×768`) and tablet (`1024×768`).
- **SCORM 1.2 v2.0.1 Compliance:**
  - Exactly **4 LMS contact points** routed exclusively through `js/scorm.js`.
  - Colour-banded objective teacher report: **Green (`85+`)**, **Amber (`45–84`)**, **Red (`<45`)**, **Grey (skipped)**.

---

## 4. Gate 2 — Build, Automated QA & Packaging Checklist

Execute these steps in order after the user replies **`نفّذ`** / **`Approve`**:

1. **Scaffold & Sync**
   - Clone canonical reference lesson into `subjects/<subject>/lessons/<lesson-id>/`.
   - Sync shared assets:
     ```bash
     python scripts/sync_shared.py subjects/<subject>/lessons/<lesson-id>
     ```
2. **Author Content & Media**
   - Populate `res/js/lesson-data.js` (`LESSON_DATA.screens`) with all approved Gate 1 objectives, vocabulary 4-beat slides, `ccqChain` rungs, 1-to-1 `hint`/`hintAudio` pairs, reading/writing/speaking screens, and final report mapping.
   - Generate/prepare Bayan portal intro (`9.60s` trimmed 720p `-16 LUFS`), visually screened images, and studio TTS audio (`-16 LUFS` prompts/passages, `-1.5 dBFS` peak for `<1.5s` isolated words).
   - Build audio timings:
     ```bash
     python scripts/audio_timings.py subjects/<subject>/lessons/<lesson-id>
     ```
3. **Run Full Automated QA Gate (Zero Tolerance)**
   ```bash
   python scripts/sync_shared.py --check
   python scripts/lesson_check.py subjects/<subject>/lessons/<lesson-id> --browser
   ```
   Verify **all 5 layers pass cleanly** (contract, functional, instructional, editorial, accessibility):
   - `0` console errors, `0` uncaught page errors, `0` HTTP 404s.
   - `0` overflow on `1366×768` (desktop) and `1024×768` (tablet).
   - All shared checks pass (`scorm_bridge_test.js`, `make_scorm.py --check`, `report_map.py --check`, `instruction_lint.py`, `type_audit.py --a11y`, `spark_audit.py`, `gate_audit.py`, `media_check.py`).
   - Visually inspect rendered screenshots of key screens (Portal, Lead-In, Vocab 4-Beat, CCQ Ladder, Core Skill, Final Celebration/Report) to confirm layout, typography, Noro placement, and cultural screening.
4. **Open a Pull Request and Wait for Green**
   - Commit on a branch and open a pull request; GitHub runs *Lesson checks* on it (`.github/workflows/lesson-checks.yml`).
   - **Never merge, never ask the user to merge, and never bypass protection while a check is red or still running** (`AGENTS.md` §4.5). Fix and push again until both jobs are green.
5. **Package SCORM 1.2 Deliverable**
   ```bash
   python .agents/skills/lab-module-skill/scripts/make_scorm.py subjects/<subject>/lessons/<lesson-id>
   ```
6. **Final Handoff Report**
   - Present the verified SCORM 1.2 `.zip` package upfront.
   - Summarize only: lesson ID, screen count, the pull request link with its green checks, QA pass confirmation (`0` errors / `0` 404s / `0` overflow), Bayan portal confirmation, and any genuine blocker or manual note.
