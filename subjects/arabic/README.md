# Arabic — subject sheet

| | |
|---|---|
| **Language and direction** | Arabic, right to left — follow `.agents/rules/arabic-rtl-direction.md` (`dir="rtl"`, Arabic typography) |
| **Teacher voice** | to be decided before the first lesson (one voice for every clip, as in English) |
| **Course** | to be decided |
| **Strand rules** | root `PEDAGOGY.md` Part A; Arabic strand rules go in `subjects/arabic/PEDAGOGY.md` when the first lesson is planned |
| **Speech engine** | global `speech-engine-router.js` with an Arabic `lang` (to be tested on the school devices) |

## Lessons (`lessons/`)

None yet. The first Arabic lesson goes in `subjects/arabic/lessons/<id>/`, with an id that starts with its course code.

## Components (`components/`) — Arabic only

| Component | Status |
|---|---|
| Arabic writing checker (`ArabicWritingLadder`: Ayaspell spelling + the Ajyal rules for إملاء · همزة · ترقيم · نحو, on the hint-first ladder) | Open as its own pull request. Its home is `components/arabic-writing/`, listed in `scripts/sync_shared.py` with that source path, so it is copied only into Arabic lessons. |

## Sources (`knowledge/`)

None yet. Arabic teaching sources (rules, error banks, mechanics) go in `subjects/arabic/knowledge/`.
