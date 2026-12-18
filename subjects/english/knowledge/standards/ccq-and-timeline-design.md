---
id: standard-ccq-and-timeline-design
title: CCQ & Visual Timeline Design Standard
category: standards
topics: [ccq, timelines, concept-checking, visual-design, pedagogy]
cefr: [A1, A2, B1, B2]
age_bands: ["Young (6-11)", "Teen (12-18)"]
skills: [grammar, reading]
sources:
  - "Concept Questions and Time Lines, Graham Workman (pp. 1-14)"
summary: "Actionable rules for writing effective Concept Checking Questions and drawing consistent SVG timelines in Ajyal Al-Mawaheb interactive lessons."
---

# CCQ & Visual Timeline Design Standard

## 1. Purpose & Placement (Workman p. 1)
- Timelines and CCQs **check** understanding—they do not replace context. Always establish meaning first with a clear scene, dialogue, or example, then reveal the timeline and CCQ gate before locking in the rule box.

## 2. Standard SVG Timeline Notation (Workman pp. 2–3)
Keep timeline iconography 100% consistent across all grades so students learn the visual language once:
- **Horizontal axis:** Time flowing left → right (`PAST` → `NOW` → `FUTURE`).
- **Vertical bar:** `NOW` (the present moment).
- **Solid Cross (`X`):** A single, completed action at a known point.
- **Wavy Line (`~~~~`):** A continuous / ongoing action in progress.
- **Straight Bracket (`|────|`):** Duration of a state or action (e.g., *for 3 years*).
- **Curved Dotted Arc with `? ? ?`:** Indefinite past action (exact time unspecified, result relevant now).

## 3. The 10 Rules for Writing CCQs (Workman p. 7)
1. Break the target meaning into 1–5 short, simple statements of fact.
2. Turn each statement into a concise question (usually Yes/No or A/B choice).
3. **Never use the target grammar form inside the CCQ** (e.g., never ask *"Did he use to...?"* to check `used to`).
4. Keep the CCQ language **simpler** than the target structure.
5. Limit to **1–5 questions** per concept (ideally 2–3 on a single slide).
6. Require short, unambiguous answers (`Yes`, `No`, `Past`, `Now`, `Before`).
7. Sequence questions logically (time → completion → present relevance).
8. Always pair a wrong answer with immediate, 1-sentence clarification from Noro.
9. Never use fake comprehension checks (*"Do you understand?"*, *"Easy, right?"*).
10. Reuse the same core CCQs for a tense across units—essential concepts never change.
## 4. The 4-Rung Directed CCQ Discovery Ladder (2026-12-15)
CCQs must form a **directed logical staircase** that inevitably leads the learner to the target concept — never isolated or random questions. Store every grammar/concept discovery sequence in `lesson-data.js` as an ordered `ccqChain` with explicit `role` tags:

| Rung | `role` | Pedagogical Job | Rules |
|---|---|---|---|
| **1** | `anchor` | Establish the real-world fact/event in plain language | Concrete Yes/No or A/B; simpler than the target sentence |
| **2** | `contrast` | Expose the gap or break the L1 / active-voice misconception | Separates target meaning from what learners already know |
| **3** | `bridge` | Direct attention to the word order or form carrying that meaning | Highlights the exact slot/marker on screen without jargon |
| **4** | `lock` | Close the concept before the rule box unlocks | Synthesises Rungs 1–3 into one short learner conclusion |

- **Vocabulary Mini-Ladder (2 Rungs Max):** `meaning_anchor` (confirm core meaning from visual/context) → `boundary` (rule out the closest confusable or non-example).
- **Ban Abstract / Philosophical Stems (Young & A2):** Never ask *"What matters most here?"*, *"What is the main focus?"*, or *"Why did the writer choose this?"* as a primary grammar CCQ. Keep every stem concrete and verifiable directly from the sentence on screen.
- **Visual-Concept Alignment:** Ensure the accompanying illustration does not contradict the CCQ (e.g., if checking that builders are *not* mentioned in *"This bridge is made of stone"*, do not crowd the scene with active construction workers and cranes).
- **Discovery Breadcrumb UI:** Keep a compact cumulative fact bar beneath the target sentence showing each confirmed rung (`✓ Someone built it` → `✓ Builders not named` → `✓ Starts with "This bridge"`) so learners visually see their answers assembling the rule.

### Worked Canonical Example (Fixing `ew5-u3-grammar` Slide 2 — Present Simple Passive)
Target sentence: **`This bridge is made of stone.`**
1. **`anchor`:** *"Did someone build this bridge?"* → **Yes** *(Breadcrumb: `✓ Someone built it`)*
2. **`contrast`:** *"Does this sentence tell us who built the bridge?"* → **No** *(Breadcrumb: `✓ Builders not named`)*
   - *Wrong option (`Yes`) — Misconception: `agent_assumed_present` — Exact Hint (text + audio):* `"Read the sentence again — are any builders or workers named here?"`
3. **`bridge`:** *"What comes first in the sentence: the bridge or the builders?"* → **The bridge** *(Breadcrumb: `✓ Starts with "This bridge"` + highlight `is made`)*
   - *Wrong option (`The builders`) — Misconception: `subject_is_doer` — Exact Hint (text + audio):* `"Look at the first two words of the sentence — what do they name?"`
4. **`lock`:** *"So this sentence is talking about..."* → **The bridge and what it is made of** *(Unlocks rule formula `is / are + V3`)*

> **Anti-Pattern to Never Repeat:** Never tell a learner on a passive sentence to *"look at the beginning of the sentence and ask who actually does the action."* In Passive Voice, the opening noun (`This bridge`) is the **receiver**, not the doer — that hint actively teaches the wrong rule.

## 5. Chain-Dependency Test (Pre-Build Gate — `PEDAGOGY.md` §A1.2)
Before approving any lesson plan or generating audio, verify every `ccqChain` against two mandatory tests:
1. **Swap Test:** If swapping Rung 2 and Rung 3 does not break the logical flow, the questions are loose/random rather than a directed discovery chain — rewrite them.
2. **Inevitability Test:** Do the answers to Rungs 1–3 make the upcoming rule/concept obvious without a mental leap? If not, add or sharpen the missing `contrast` or `bridge` rung (cap at 2–4 rungs per concept).

## 6. Single-Source-of-Truth Misconception-Locked Feedback (Zero Text–Audio Drift)
To prevent written card hints and spoken Sulafat feedback from contradicting each other or drifting out of context:
1. **One Text Source:** Author each wrong option's diagnostic hint **once** in `lesson-data.js` (`hint`) paired with a specific `misconception` tag (`agent_assumed_present`, `subject_is_doer`, `tense_confusion`, etc.).
2. **1-to-1 Dedicated `hintAudio`:** Generate a dedicated Sulafat clip from that exact `hint` string in `VOICE_SCRIPT.md` (written card display may shorten only by trimming filler, never changing the clue). **Never** reuse a generic fallback hint clip across multiple slides or unrelated questions.
3. **Sentence-Grounded Self-Repair:** Every hint must direct the learner to a concrete clue *inside the current target sentence or visual* without giving away the answer on Miss 1 (`PEDAGOGY.md` §A5).

## 7. Automated QA Gates (`lesson_check.py`)
Enforce these four checks before delivery:
- [ ] Every grammar discovery screen (`B1`) declares an ordered `ccqChain` (`anchor` → `contrast` → `bridge` → `lock`) and never jumps straight to `lock`.
- [ ] Zero CCQ stems contain the target grammar structure, target vocabulary word, or banned metalanguage (`passive`, `subject`, `agent`, `participle`).
- [ ] Every `hintAudio` key is unique per wrong option (zero shared generic hint clips) and matches its `hint` text in `VOICE_SCRIPT.md`.
- [ ] Pre-build question plan includes the 4-column CCQ audit table (`Target Sentence | Rung & CCQ | Wrong Option & Misconception | Exact Written + Spoken Hint`).
