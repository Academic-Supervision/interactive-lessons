# Arabic — subject sheet

| | |
|---|---|
| **Language and direction** | Arabic, right to left — follow `.agents/rules/arabic-rtl-direction.md` (`dir="rtl"`, Arabic typography) |
| **Teacher voice** | to be decided before the first lesson (one voice for every clip, as in English) |
| **Course** | to be decided |
| **Strand rules** | root `PEDAGOGY.md` Part A + [`PEDAGOGY.md`](./PEDAGOGY.md) here (Arabic writing feedback; more strands when the first lesson is planned) |
| **Speech engine** | global `speech-engine-router.js` with an Arabic `lang` (to be tested on the school devices) |

## Lessons (`lessons/`)

None yet. The first Arabic lesson goes in `subjects/arabic/lessons/<id>/`, with an id that starts with its course code.

## Components (`components/`) — Arabic only

| Component | Status |
|---|---|
| Arabic writing checker (`ArabicWritingLadder`: Ayaspell spelling + the Ajyal rules for إملاء · همزة · ترقيم · نحو, on the hint-first ladder) | v1.0, offline. Source [`components/arabic-writing/`](./components/arabic-writing/README.md) (pilot: `demo/index.html`; tests: `tests/run-tests.mjs`, `tests/run-ladder-test.mjs`). `scripts/sync_shared.py` copies it only into Arabic lessons. Technical notes: `ARCHITECTURE.md` §4.18. |

## Sources (`knowledge/`)

None yet. Arabic teaching sources (rules, error banks, mechanics) go in a `knowledge/` folder in this subject when the first one is written.
