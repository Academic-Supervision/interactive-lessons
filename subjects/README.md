# Subjects — what is global, what belongs to one subject

The lessons now cover more than one subject. Every file in this repository is one of two kinds:

| Kind | Where it lives | Test |
|---|---|---|
| **Global** | the repository root docs, `.agents/` (skills, rules, presets, the shared modules in `lab-module-skill/assets/`), `scripts/`, `design/`, `archive/` | Every subject can use it unchanged, or with a setting (for example the speech engine's `lang`). |
| **Subject** | `subjects/<subject>/` | It only works in one language, or it teaches one subject's content. |

## Inside a subject folder

```text
subjects/<subject>/
├── README.md        # the subject sheet: language and direction, teacher voice, lessons, components, sources, open decisions
├── PEDAGOGY.md      # (optional) this subject's strand rules; PEDAGOGY.md Part A at the root still applies
├── lessons/<id>/    # one lesson: imsmanifest.xml, VOICE_SCRIPT.md, voice_lines.json, res/ (the SCO), optional video-src/
├── theme/           # lesson-theme.css: the subject's one colour for the Lesson Frame (ARCHITECTURE §4.19)
├── components/<c>/  # modules only this subject uses (a language checker, its dictionary and rules)
└── knowledge/       # this subject's teaching sources (cards, error banks, mechanics)
```

Only `README.md` and `lessons/` are required; add the other folders when the subject needs them.

## Rules

1. **A lesson lives only in `subjects/<subject>/lessons/<id>/`.** The lesson id stays unique across all subjects (`make_scorm.py` builds the SCORM identifier from it), so start it with the subject's course code (`ew5-…` for English World 5).
2. **Global modules are copied into lessons by `scripts/sync_shared.py`.** A source under `subjects/<subject>/components/` is copied only into that subject's lessons. Never edit a copy inside a lesson: edit the source and run `python scripts/sync_shared.py` (`--check` must be clean before delivery).
3. **All scripts work on any subject:** pass the lesson folder, for example `python scripts/lesson_check.py subjects/english/lessons/ew5-u3-grammar --browser`.
4. **Promote, don't copy.** When a subject component turns out useful for every subject, move it to `.agents/skills/lab-module-skill/assets/` and make its language a setting. Never keep two versions of one module in two subjects.
5. **Global docs stay global.** A rule that holds for one subject goes in that subject's sheet or `PEDAGOGY.md`, not in the root `PEDAGOGY.md` Part A.

## Adding a subject

1. Create `subjects/<subject>/README.md` (copy the headings of `english/README.md`) and `subjects/<subject>/lessons/`.
2. Write down the subject's language, direction (`.agents/rules/arabic-rtl-direction.md` for Arabic) and teacher voice before the first lesson.
3. Create `theme/lesson-theme.css` with the subject's colour (copy English's five values; Lesson Frame README, *Adding a subject colour*) and add it to `SHARED` in `scripts/sync_shared.py`.
4. Add any subject component to the `SHARED` list in `scripts/sync_shared.py` with its `subjects/<subject>/components/…` source path.
5. Log it in `CHANGELOG.md` and `STATE.json` (`subjects`).

## Subjects today

| Subject | Folder | Lessons | Own components | Own sources |
|---|---|---|---|---|
| English | [`english/`](./english/README.md) | `ew5-u3-grammar` (reference), `ew5-u3-reading`, `ew5-u3-writing`, `eg10-u1-l1-reading` (open items in the sheet), `tg1-u5-l1-vocabulary` (draft, voice to record) | Writing Workshop (Harper, `en-GB`), Word Card | ELT knowledge library (91 cards) |
| Arabic | [`arabic/`](./arabic/README.md) | none yet | Arabic writing checker (Hunspell WASM + Ayaspell + Ajyal rules) | `PEDAGOGY.md` (writing feedback) |
| Qudurat (verbal) | [`qudurat/`](./qudurat/README.md) | `qd-v-527-bridge` (first draft) | none | none |
