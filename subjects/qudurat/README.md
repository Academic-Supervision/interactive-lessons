# Qudurat (General Aptitude, verbal section) — subject sheet

| | |
|---|---|
| **Language and direction** | Arabic, right to left — follow `.agents/rules/arabic-rtl-direction.md` (`dir="rtl"`, Arabic typography) |
| **Teacher voice** | `Charon` (Gemini TTS), simplified Modern Standard Arabic, calm, for older students — chosen by Gemini for `qd-v-527-bridge`, **awaiting the owner's confirmation** before other lessons are recorded |
| **Course** | General Aptitude (Qudurat), verbal section — Bayan course 43, lessons 521–540 |
| **Strand rules** | root `PEDAGOGY.md` Part A; verbal strands (analogy, reading, context completion, sentence completion) to be written here when the second lesson is planned |
| **Speech engine** | not used yet |

## Lessons (`lessons/`)

| Lesson | Bayan lesson | Status |
|---|---|---|
| `qd-v-527-bridge` — جملة الربط (verbal analogy) | 527 | Draft v4, built by Gemini (Neon): visual redesign of the text-heavy screens, Lesson Frame v1.0.0, Guide Spark v3.3.0-noro with an adult layer (`noro-adult.css/js`, see the lesson's `NORO_ADULT.md`), SVG diagrams and mind map, a bridge-building simulation, 25 studio clips (`Charon`), GSAP motion. Awaiting the owner's review; browser audits not run. |

## Components (`components/`)

None yet.

## Sources (`knowledge/`)

None yet. The lesson text and quiz come from the Bayan course 43 authoring files.

## Open decisions

- Subject colour: `theme/lesson-theme.css` holds English's five values as a placeholder until a colour is chosen.
- Teacher voice: confirm `Charon` (used in `qd-v-527-bridge`).
- Whether the adult Noro layer becomes a shared option (proposal in the lesson's `NORO_ADULT.md`).
