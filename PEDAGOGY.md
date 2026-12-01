# Pedagogical Blueprint — Ajyal Almawaheb Interactive Lessons

> **Single Source of Truth (SSOT) for Instructional Design, Screen Components, Order, Flow, Adaptation, Teacher Voice, and Mastery Assessment.**  
> Every AI model (`Claude`, `Gemini / Antigravity`, `Codex`, `Cursor`) and lesson author MUST read and follow this document before planning, designing, or modifying any interactive lesson.  
> Technical tool workflows live separately in `ARCHITECTURE.md` and `.agents/rules/`; never duplicate or override these pedagogical rules elsewhere.

---

## 1. Pre-Build Alignment & Working Discipline

1. **Teacher & Curriculum Context Intake:** Confirm grade level, subject, student textbook pages, teacher guide, worksheet/workbook pages, official school objectives list (`O1..On`, `A1`), language (`"en"` or Arabic `"ar"`), and delivery target (LMS SCORM 1.2 / standalone single HTML / preview link).
2. **Plan Before Editing:** Propose the lesson flow, objective mapping, stations, and question plan for teacher approval before editing deliverables unless explicitly instructed to execute directly (`«نفّذ»`). Deliver preview builds separately from live student modules.
3. **Strict Curriculum Fidelity:** Teach strictly within the textbook's terms, named examples, structures, and cognitive ceiling. Never import out-of-level grammar or vocabulary.
4. **Workbook & Worksheet Isolation Rule:**
   - Never copy homework/worksheet questions verbatim into interactive screens.
   - Never pre-teach exact worksheet item answers inside hints, models, or examples.
   - End the lesson with a clear invitation to apply the discovered skills in the Workbook/worksheet.
5. **Objective-to-Activity Fidelity:** Map every graded activity and check to an official objective ID. Flag any objective not genuinely taught by the module to the teacher rather than testing it blindly.
6. **Zero-Error Supervisor Standard:** Verify every prompt, grammatical form, Arabic/English phrasing, distractor logic, image detail, and objective tag with academic-supervisor rigor before delivery.

---

## 2. End-to-End Learning Flow & Stage Sequence

Every interactive lesson follows a **7-Stage Constructivist & Adaptive Progression** (plus Portal Intro). Stages must appear in this pedagogical order unless an explicit lesson brief justifies an exception:

```text
Portal Intro (Sound Unlock + Tunnel Emerge)
   │
   ▼
Stage 1: Contextual Story Hook & Meaning Before Form
   │  • Full-slide visual story scene (dialogue audio + minimal floating bar)
   │  • Interactive scene anchor -> smooth gradual push-in -> eye-level close-up discovery
   │  • Meaning-first Warm-Up CCQ (understand "why / focus" before syntax)
   ▼
Stage 2: Dynamic Discovery Simulations + Interleaved CCQs
   │  • 2–3 contrasting discovery cases (e.g., plural vs. singular vs. uncountable / irregular)
   │  • Visual physical word/concept movement & transformation simulation
   │  • Immediate Concept Checking Question (CCQ) after EACH discovery case
   ▼
Stage 3: Interactive Rule Consolidation + On-Topic Real-World Media
   │  • Learner-ordered formula builder FIRST -> live auto-arrange simulation if wrong
   │  • Interactive concept/verb reference grid (unlocked upon rule completion)
   │  • Strictly on-topic real video / interactive documentary with timed pause checkpoints
   ▼
Stage 4: Scaffolded Guided Practice + Application Sequence (Adaptive Branching Point)
   │  • Progressive practice (concept selection -> sequencing/matching -> word assembly -> Q&A)
   │  ├── [On Struggle] ──▶ Adaptive Remedial Booster (Amber) + scaffolded HOTS cue
   │  └── [High Accuracy] ─▶ Unlocked Challenge Stretch Mission (Purple/Gold)
   ▼
Stage 5: Genuine Higher-Order Thinking Skills (HOTS)
   │  • Multi-error analysis & repair -> stylistic/communicative evaluation -> multi-step synthesis & justification
   ▼
Stage 6: Values & Affective Reflection (A1)
   │  • Real-world ethical/teamwork dilemma linked to lesson theme + learner choice logging
   ▼
Stage 7: Independent Mastery Check → Action Gate → Conditional Remedial Loop → Report
      • Hint-free independent mastery items (maxAttempts: 1)
      • Explicit Learner Action Gate ("Check My Mastery Score")
      ├── [Score = Mastery] ──▶ Positive Mastery Praise + Badge ──────────────────┐
      └── [Below Mastery] ────▶ Remedial Guide (Video + 4-Step Guide) ────────────┤
                                   │                                              │
                                   ▼                                              ▼
                          Second Mastery Check ──[Pass/Miss Recorded]──▶ Final Performance Report
```

---

## 3. Component & Interaction Rules by Stage

### Phase 0: Portal Intro (`intro.html`)
- Start with an intentional sound-unlock gate + visible `Skip Intro` control.
- Play the school tunnel video (`ajyal_portal.mp4`); reveal the **Phase 1 Story Opener image** smoothly out of the dark tunnel center (`scale` + circular portal emerge around `t = 7.15s–9.05s`) rather than using jarring white or blinding light flashes.

### Stage 1: Story Hook & Close-Up Anchor
- **Full-Slide Immersion First:** Present the opening narrative image full-width inside the stage without cluttered side-panel chat stacks. Deliver character dialogue sequentially using studio audio synced to a sleek floating caption strip at the bottom of the frame.
- **Natural Spatial Continuity:** Clicking the interactive scene landmark/sign must glide into a **gradual, unhurried camera push-in zoom** (~`1.0s–1.25s`, `cubic-bezier(0.22, 1, 0.36, 1)`) and land on a **straight-on, eye-level close-up view** of that exact world anchor.
- **No Meta/Debug Framing Copy:** Never label slides with camera/zoom jargon such as `"Zoomed In:"` or `"Zoomed View"`. Title every slide in natural, experienced teacher voice.
- **Meaning Before Form:** Follow discovery immediately with a concept focus CCQ before introducing formal grammar rules.

### Stage 2: Transformation / Concept Simulations + Interleaved CCQs
- **Show Movement & Transformation Literally:** Simulations must animate elements physically moving, reordering, flipping capitalization, attaching helpers, or morphing forms cleanly (GPU-composited timeline animation), never merely toggling static boxes.
- **Predict / Observe Before Explain:** Never reveal the completed target structure before the learner runs or interacts with the simulation, and follow each discovery case with an immediate CCQ checking comprehension of *why* the form changed.

### Stage 3: Rule Consolidation & On-Topic Video
- **Active Discovery Over Passive Display:** Require learners to actively **order or assemble the formula blocks first**. If arranged incorrectly, immediately run a gentle **synchronized auto-arrange simulation** demonstrating the blocks snapping into order while applying live onto a model sentence simultaneously—before unlocking the reference table (`V3` verb explorer / key concepts).
- **Topic-Authentic Media:** Video and documentary stages must visually and auditorily match the screen title and objective 100% (e.g., *Real Bridges* must show real bridges, never tunnel or unrelated footage). Animations must use smooth easing—no harsh mechanical jitter.

### Stage 4–5: Practice Progression & Genuine HOTS
- **One Clear Focus per Screen:** Keep prompts concise, visuals before abstract rules, and zero unnecessary scrolling on standard landscape viewports (`1366x768` and tablet `1024x768`).
- **Scaffolding Mistake Handling:** Wrong answers during guided practice yield a constructive **guiding hint** explaining *why*—never revealing the raw answer immediately. After multiple misses on practice items, subtly highlight the correct path.
- **True HOTS Only:** Challenge/HOTS synthesis tasks must assess genuine multi-step reasoning (choosing receiver, helper/agreeing form, true form/V3 over V1/V2 distractors, and evaluating communicative necessity such as keeping vs. omitting `"by..."`), never trivial binary (`is/are`-only) drills.

### Stage 6–7: Values, Mastery Action Gate, Remedial Loop & Performance Report
- **Values Connection:** Include one scenario connecting unit mastery to personal integrity, teamwork, safety, or real-life responsibility (`A1`).
- **Hint-Free Independent Checks + Action Gate:** Final mastery items run with `maxAttempts: 1` and no mid-item hints, followed by a mandatory interactive Action Gate (`Check My Mastery Score`) that evaluates performance before ending the lesson:
  - **Mastered (`3/3` / threshold met):** Deliver clear positive reinforcement + unlock mastery badge → Final Performance Report.
  - **Not Yet Mastered:** Automatically route into **Remedial Coaching** (focused mini-video + crystal-clear step-by-step guide) → **Second Mastery Check**.
  - **Explicit Report Accountability:** Persist initial mastery, remedial completion, rematch pass/miss, and final status (`mastered_first_try`, `mastered_after_remedial`, or flagged `not_mastered — Needs Teacher Support`) inside telemetry, SCORM state, and the Final Performance Report banner (`scr_finale`).

---

## 4. Adaptive Routing & Color-Coding System

Adapt UI appearance, scaffolding aids, and path selection dynamically from learner answers, using consistent semantic colors across cards, badges, and progress elements:

| Path / Role | Theme Class | Color Family | When Applied |
| :--- | :--- | :--- | :--- |
| **Core Learning Path** | `theme-core` / `badge-core` | **Cobalt Blue** (`#1d5bd6`) | Default discovery, formula building, video, guided practice, and values stages |
| **Guided Remedial Support** | `theme-remedial` / `badge-remedial` | **Warm Amber / Gold** (`#e68a1e`) | Dynamically injected `boost_*` scaffolds, HOTS support cues, and conditional `scr_mastery_remedial` / `scr_mastery_recheck` loop |
| **Challenge & HOTS** | `theme-challenge` / `badge-challenge` | **Royal Purple / Gold** (`#6b21a8`) | Dynamically unlocked `challenge_*` stretch missions (for high accuracy) and Stage 5 HOTS screens |
| **Mastery & Report** | `theme-mastery` / `badge-mastery` | **Emerald Green** (`#138a5b`) | Stage 7 Mastery Checks, Mastery Action Gate, and Final Performance Report (with **Crimson `#c81e3d`** alert banner when flagged `not_mastered`) |

---

## 5. Teacher Voice, Visual Pointers & Copy Standards

1. **Teacher Voice Leads Learning:** Pre-recorded studio teacher & character audio drives instructions, dialogues, CCQs, contextual hints, and praise (`audio/<clip>.mp3`, generated via `.agents/rules/audio-tts-workflow.md`). **Never** rely on synthetic browser `speechSynthesis` or jarring oscillator/buzzer effects (`SND.*`).
2. **Audio Hygiene:** Never embed a student's dynamic LMS name inside recorded clips. Respect first-gesture audio unlock (`pointerdown` / intro gate) and clean audio cancellation on navigation.
3. **Contextual Pointers & Semantics:**
   - Use the clean extracted pointing hand sprite (`pointing_hand.png`) oriented contextually (`right`, `down`, `left` mirrored, `up`) beside interactive triggers and the Next/Continue cue without obstructing click targets.
   - Option cards should use clean, meaning-matched inline SVG icons rather than arbitrary emojis.
4. **Natural Teacher Tone:** All headings, badges, instructions, and feedback must read as warm, clear, encouraging communication from an experienced subject teacher.
5. **Learner Identity & Privacy:** Never show a redundant manual name-entry screen when LMS SCORM (`cmi.core.student_name`) is active; format `"Last, First"` cleanly on the Finale Report and fall back gracefully (`Junior Engineer` / `عالِم المستقبل`) when standalone.

---

## 6. Interactive Motivation & Honest Assessment Contract

- **Dual Layer Clarity:** Display encouraging live motivation counters (`⭐ Stars`, `👍 Likes`, `🔥 Streak`) to keep primary learners engaged without harsh punitive UI, while maintaining accurate per-objective mastery percentages and misconception codes in `AjyalTelemetry`.
- **Verification Standard:** Before delivering any module, verify complete audio clip coverage, zero broken assets or console/HTTP errors, SCORM `incomplete → completed` lifecycle (`window.API` mock), reduced-motion parity, zero horizontal overflow, and both **Mastered** and **Remedial → Recheck / Report** adaptive paths via automated Playwright runs.
