# Workflow — the six stages of one lesson

Part of the [`lesson-authoring`](../SKILL.md) skill. It replaces the old `agent_start.md`.
A request such as «أنتج درساً تفاعلياً للملف المرفق» or *Produce an interactive lesson for the attached
file* starts at stage 1.

Rules are cited by their `PEDAGOGY.md` id. This file does not repeat them: when a rule changes, it
changes in one place only.

---

## Stage 1 — Request (`briefs/<lesson-id>.md`)

The request names everything the plan needs, so the plan asks no setup question that the book or this
file already answers. It lives in `subjects/<subject>/knowledge/curriculum/briefs/<lesson-id>.md`
(example: `briefs/eg10-u1-l1-reading.md`; how requests are sent to Gemini: `briefs/README.md`).

It holds: subject, course and grade, CEFR level (or the subject's level), unit and lesson, Student Book
pages, Workbook pages (never copied, `A2.2`), the course sheet and standards cards to read, the target
`lesson-id` (kebab-case, starting with the course code, unique across subjects), and the portal
(Bayan by default).

**Gate:** every field filled. A missing page or level is asked once, before the plan.

---

## Stage 2 — Plan (`lessons/<lesson-id>/PLAN.md`)

Start the folder with the new-lesson tool (it writes `PLAN.md` and `REVIEW.md` from
[`templates/`](../templates/) and builds nothing else the plan has not decided):

```
python scripts/new_lesson.py <subject> <lesson-id> --code <LESSON.CODE> --title "<title>" --unit "<unit>" --branch <branch> --course "<course and grade>"
```

Read every page of the source. Fill `PLAN.md` (the six sections below), send it, and **stop**. Nothing else is built before the supervisor replies «نفّذ» or *Approve* (`A1.2`).

1. **Intake and scope.** The request's facts, confirmed against the book. If the lesson needs more than
   about 20 screens, split it into missions and say which one is built first (`A3.2`).
2. **Objectives.** Can-do statements `O1..On`, plus `A1` (the values objective, `A6.5`). Every graded
   item will map to one id (`A1.3`).
3. **Vocabulary triage.** Tier 1: 3–5 blocking words taught with the four beats (`B2.2`, `B2.3`).
   Tier 2: quiet glosses in the reader, never taught or tested (`G.9`).
4. **Discovery ladders** (grammar and meaning, `G.12`, `B1.2`). One table per ladder:

   | Target sentence or word | Rung and ordered CCQ | Wrong option and its misconception | Exact written and spoken hint |
   |---|---|---|---|

   Grammar rungs go `anchor → contrast → bridge → lock`; vocabulary rungs go `meaning_anchor → boundary`.
   Before you send the table, test it three ways:
   - **Swap test:** swapping any two rungs breaks the logic. If it doesn't, reorder or rewrite.
   - **Inevitability test:** answering the rungs in order makes the rule inevitable before it is stated.
   - **Zero-contradiction test:** every hint targets its own misconception and never contradicts the target.
5. **Screen plan.** A numbered table: `# | Stage (A3) | Tool or screen type | Objective | What the learner
   does`. The screens, their number and order are this lesson's own (`A3.1`). Name the tool for each
   screen from the toolbox list, `.agents/skills/lab-module-skill/TOOLS.md`; a screen type of the lesson's own needs one line of reason here; after
   approval it is declared in `ownTypes` in the data (with the reason and the approval date) and registered in
   `lesson-player.js` (`SKILL.md` §3).
6. **Media and screening.** Every image, clip and 3D scene, with its source and its cultural screening
   (`G.8`), and the Workbook isolation (`A2.2`).

End the message with one line asking for «نفّذ» / *Approve*, or for changes.

---

## Stage 3 — Build (`res/js/lesson-data.js` and the lesson's own screens)

1. **Folder.** Already made by `new_lesson.py` in stage 2: `res/index.html` loads the shared engine and its
   look (`css/lesson-engine.css`), the Lesson Frame, the subject colour, Noro, `LessonKit` and the SCORM
   bridge; `res/js/lesson-data.js` holds only the required ending (one final-check item, the mastery gate,
   the remedial step, the second check, the finale) with «…» placeholders. Everything before the final check
   is yours to build from the plan. Never copy another lesson's screens and swap the words (`G.1`).
2. **Shared files.** After adding a tool to `index.html`, run `python scripts/sync_shared.py`. It copies every
   shared file the lesson asks for. Never edit a copy inside the lesson. The lesson's own screens go in
   `res/js/lesson-player.js` and their styles in `res/css/lesson.css`, built from the frame tokens.
3. **Portal.** `res/intro/intro-config.js` holds the lesson's words, video and timings. Bayan is the
   default (`videoSrc: "bayan_portal.mp4"`, `emergeStart: 8.15`, `emergeFull: 9.40`, `finishAt: 9.55`,
   `tunnelEnd: { x: 0.5, y: 0.50 }`); the Ajyal portal only when the supervisor asks for it.
4. **Data.** All screens live in `LESSON_DATA.screens` (`res/js/lesson-data.js`) and must pass the
   contract (`lab-module-skill/contract/`). Keep the engine's `?test=1` hook (`window.__T`): the browser
   audits need it.
5. **Words.** Task lines, guide lines, titles, buttons, stems, options, hints and feedback follow `A8`
   and `A9`. Every wrong option names its misconception code from the ladder table (contract C10); in
   practice it also has its own hint (C11, `A9.6`); in the final check and the second check it has none
   (C12, `A9.7`). Every objective has a final-check item (C13, `A5.3`). Replace every «…» placeholder.
6. **Sources.** Copy the book's reading texts, letter by letter, into `source/book.md` beside `res/` (headings
   and paragraphs as in the book; it is not packaged). If the unit has Workbook items, copy them into
   `source/workbook.md`. `fidelity_check.py` then proves every reading line is the book's, word for word
   (F1, F2, `A2.1`), and that no Workbook sentence is in the lesson (F3, `A2.2`).
7. **Look.** A screen of the lesson's own is styled in `res/css/lesson.css` with the frame's tokens only
   (`var(--lf-…)` for colour, size and face; a new colour named once as the lesson's own `--property`).
   `token_check.py` lists every raw value (K1–K4, `G.1`, ARCHITECTURE §4.19).

**Gate:** `python scripts/lesson_check.py subjects/<subject>/lessons/<lesson-id>` (no browser) shows
0 errors, apart from missing voice clips while `meta.status` is `draft`.

---

## Stage 4 — Voice and media

- Voice: the subject's one teacher voice (English: `Sulafat`, `en-GB`; `A7.1`), generated and processed
  as `.agents/rules/audio-tts-workflow.md` says (loudness, short-clip peaks, format). Every hint has its
  own clip spoken from its exact text. The lines live in `voice_lines.json` and `VOICE_SCRIPT.md`.
- After any audio change: `python scripts/audio_timings.py subjects/<subject>/lessons/<lesson-id>/res`.
- Images and clips: `.agents/rules/media-generation-workflow.md`; real photographs for real places and
  records (`A4.7`); every asset screened (`G.8`).

**Gate:** `python scripts/media_check.py subjects/<subject>/lessons/<lesson-id>` shows 0 errors.

---

## Stage 5 — Review (`REVIEW.md`)

1. Run `python scripts/sync_shared.py --check` and
   `python scripts/lesson_check.py subjects/<subject>/lessons/<lesson-id> --browser` (0 errors).
2. Look at screenshots of the key screens yourself: portal, lead-in, a vocabulary card, a discovery
   ladder, the core skill, the mastery check and the finale.
3. Fill `REVIEW.md` (the tool wrote it from [`templates/REVIEW.md`](../templates/REVIEW.md)): the check results, then each rubric item with a score and quoted evidence (screen
   id and the words on it), scored with [`rubric.md`](./rubric.md) by the steps in
   [`review-method.md`](./review-method.md). The review is done by a different model, or by a fresh session
   that did not build the lesson. Read [`failure-log.md`](./failure-log.md) first.

**Gate:** every rubric item at its floor; otherwise back to stage 3 (at most three rounds, `SKILL.md` §6).

---

## Stage 6 — Delivery

1. Commit on a branch (`[<Model>] <scope>: <summary>`) and open a pull request. GitHub runs
   *Lesson checks* on every lesson the change touches (`.github/workflows/lesson-checks.yml`).
2. Never merge, and never ask for a merge, while a check is red or still running.
3. Package: `python .agents/skills/lab-module-skill/scripts/make_scorm.py subjects/<subject>/lessons/<lesson-id>`.
4. Hand over: the pull request with its green checks, the SCORM package, `REVIEW.md`, and any genuine
   blocker. Nothing else.
