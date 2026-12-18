# Ajyal Al-Mawaheb — ELT Pedagogy Knowledge Library (v3.1)

A structured, Git-friendly, agent-queryable knowledge base distilled from **16 classic ELT reference books** (Waves 1, 2 & All-Skills Methodology) for the `Academic-Supervision/interactive-lessons` engineering hub.

## Directory Layout

- `index.json` — Auto-generated searchable manifest of all **90 cards** (rebuilt via `python3 subjects/english/knowledge/build_index.py`).
- `sources.json` — Static catalog of all 29 Google Drive reference books (verified Drive URLs, extraction status, and card mappings; zero live API coupling).
- `build_index.py` — Zero-dependency Python 3 indexer and CLI lookup tool.
- `l1-arabic/` — Master Arabic-L1 interference bank mapped to Noro diagnostic hints and distractors (1 master card).
- `grammar/` — 30 target-structure cards covering the full K–12 grammar syllabus (tenses, passives, modals, conditionals, questions, tags, relative clauses, reported speech, conjunctions, articles, quantifiers, comparatives, word order, prepositions, `there is/are`, pronouns, `wish`, `causative`, `by/until`, `in case`, etc.).
- `mechanics/` — **42 distinct, digital-ready interactive activity, game & writing blueprints** adapted for self-paced SCORM 1.2 / single-HTML lessons.
- `prompts/` — 4 compact scenario & content banks (Functions, Vocabulary & Spelling Wordplay, Grammar Contexts, and Slide 1–2 Hooks/Riddles) ready to pair with any UI mechanic.
- `curriculum/` — course sheets for the courses taught (first: `eg10-term1.md`, Egyptian first secondary) and, in `curriculum/briefs/`, build requests for single lessons (not indexed).
- `standards/` — **14 actionable pedagogical standards** covering all four skills (Reading, Listening, Writing Process+Genre, Speaking), Vocabulary (Single-Slide MPF Flip-Card + Pure Vocabulary arc + 3-stage progression), Lesson Staging (ESA, Test–Teach–Test, CASSIAL), CCQs/Timelines, Grammar principles, Pronunciation/Sulafat audio, and Arabic-L1 calibration—ready to link into `PEDAGOGY.md`.

## Sources Processed

### Wave 1 — Core Grammar, CCQs & Arabic-L1 Diagnostics
1. **Learner English (2nd ed.)** — Michael Swan & Bernard Smith (Arabic Speakers chapter by Bernard Smith, pp. 195–213)
2. **Concept Questions and Time Lines** — Graham Workman (2005/2006, OHT1–OHT53 + design rules)
3. **How to Teach Grammar** — Scott Thornbury (1999, Chapters 1–10)
4. **Teaching Tenses** — Rosemary Aitken (1992, CASSIAL + Present, Past, Future, Conditional, Modal, Passive, Appendices)
5. **700 Classroom Activities** — David Seymour & Maria Popova (2003, Grammar section & Index)

### Wave 2 — Digital Game Mechanics, Vocabulary & Pronunciation
6. **Elementary Vocabulary Games** — Jill Hadfield (3-stage vocabulary progression + game taxonomy)
7. **Elementary Communication Games** — Jill Hadfield (Communicative game mechanics)
8. **Intermediate Communication Games** — Jill Hadfield (Dominoes, Snap, Alibi, Speculation games)
9. **Reward Intermediate Resource Pack** — Susan Kay (Board games, Dominoes, Info-gap structures)
10. **Keep Talking** — Friederike Klippel (Jigsaw tasks, Guessing games, Ranking & Problem-solving)
11. **Teaching English Pronunciation** — Joanne Kenworthy (Intelligibility, Word/Sentence Stress, Sound-Spelling rules, and Part Two: Arabic)

### Wave 3 — All-Skills Methodology & Lesson Staging
12. **Teach English as a Foreign Language** — David Riddell (Units 6, 7, 11–16: Test–Teach–Test, Vocabulary MPF, Reading, Listening, Speaking, Writing, Mistakes & Correction)
13. **Practical Techniques for Language Teaching** — Michael Lewis & Jimmie Hill (Chapters 5, 6, 8–11: Listening, Speechwork, Correction, Vocabulary, Texts, Conversation)
14. **How to Teach English** — Jeremy Harmer (Chapters 4, 6, 7: ESA Straight Arrows / Boomerang / Patchwork, Language Study, Reading)
15. **The Practice of English Language Teaching (3rd ed.)** — Jeremy Harmer (Chapters 2–3: Vocabulary semantics/chunks & Young vs. Teen learner calibration)
16. **Teaching Practice Handbook** — Roger Gower, Steve Walters & Diane Phillips (Chapter 2: Controlled → Guided → Free staging, instructions & audio pacing)

> **On-Demand Reference Archive (`sources.json`):** Massive reference dictionaries (*Practical English Usage*, *English Grammar in Use*, *Grammar for English Language Teachers*, *An A to Z of English Grammar*) and un-OCR'd scanned volumes (*Learning Teaching* — whose established writing scaffolding framework is integrated into `standards/writing-methodology.md` — and *Grammar Practice Activities*) remain in Google Drive as static archive links without bloating the repo index.

## Quick Usage (CLI & Agent Integration)

```bash
# Rebuild index.json after adding or editing any Markdown card
python3 subjects/english/knowledge/build_index.py

# Search cards by topic, CEFR level, or category
python3 subjects/english/knowledge/build_index.py --query writing
python3 subjects/english/knowledge/build_index.py --query flip-card
python3 subjects/english/knowledge/build_index.py --query esa
python3 subjects/english/knowledge/build_index.py --category standards
python3 subjects/english/knowledge/build_index.py --category mechanics --cefr A2
```

### Recommended `AGENTS.md` Pre-Build Hook
Add this rule to `AGENTS.md` or `lab-module-skill` before storyboarding any new unit:
> Before drafting slides for a new lesson, run `python3 subjects/english/knowledge/build_index.py --query <target_topic>` and consult:
> 1. `standards/lesson-staging-esa-and-ttt.md` plus the matching skill standard (`reading`, `listening`, `writing`, `speaking`, or `vocabulary-mpf`) for slide flow, MPF flip-card pre-teaching, and age calibration.
> 2. The matching `grammar/` card for Workman CCQs, SVG timeline spec, and phonetic traps.
> 3. `l1-arabic/arabic-l1-error-bank.md` and `standards/arabic-pronunciation-and-spelling-profile.md` for realistic distractors, Sulafat audio cues, and Noro's diagnostic hints.
> 4. At least 2–3 distinct blueprints from `mechanics/` (rotating across units so lessons stay fresh).
