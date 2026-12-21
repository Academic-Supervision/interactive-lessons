# Plan — The Channel Tunnel Feature (`ew5-u3-writing`) · migration to the toolbox

> Stage 5 of the system plan: this lesson was built before the toolbox. This plan moves it onto the shared
> engine, the Lesson Frame and the checks **without changing what it teaches** (system plan: "no change in
> content except what the gates reveal"). Nothing is built until the supervisor replies «نفّذ» (`A1.2`).

| | |
|---|---|
| Lesson code | `EW5.U3.WRITING.P46` |
| Brief | none (built before briefs); this plan stands in for it |
| Status | approved 2026-12-21 («نفّذ»); built the same day, with one change to screen 1 (see the note under §5) |

## 1. Intake and scope

| Field | Value | Checked against |
|---|---|---|
| Course and grade | English, Grade 5 (EW5) | `meta` in `lesson-data.js` |
| Level | A2 (young learners) | the existing lesson |
| Unit and lesson | Unit 3: Tunnels and Bridges · Writing, a factual explanation | `meta` |
| Student Book pages | Pupil's Book p. 46: the model text *The Lærdal Tunnel* | `meta.subtitle`; **the page itself is needed** (see §7) |
| Workbook pages (isolation only) | not in the repository; none used | — |
| Missions | 17 screens: one mission, no split (`A3.2`) | `screens` |

## 2. Objectives (unchanged)

| Code | Type | Can-do statement | Final-check item(s) |
|---|---|---|---|
| O1 | cognitive | Identify the two-paragraph structure and features of a factual explanation | `scr_mast_1` |
| O2 | skill | Combine clauses with capitals, full stops, linkers and the passive | `scr_mast_2` |
| O3 | cognitive | Spot and repair punctuation (P), spelling (SP) and grammar (G) errors | `scr_mast_3` |
| O4 | skill | Plan, draft, revise and publish a two-paragraph Channel Tunnel feature | `scr_mast_4` |
| A1 | affective | Care, accuracy and craftsmanship in writing | — |

## 3. Vocabulary triage (unchanged)

The lesson teaches no tier 1 words (a writing lesson). Tier 2 quiet glosses in the reader: *total, instead,
caves, emergency*, each with its own picture (`G.9`).

## 4. Discovery ladders

None in this lesson: it follows the writing sequence model → notice → guided → independent (`B6.1`), not a
grammar discovery. The passive is recycled from the grammar lesson, not taught here.

## 5. Screen plan: what each screen becomes

The order and the content stay. What changes is **who draws each screen**.

| # | Screen | Now | After the move | Change the learner sees |
|---|---|---|---|---|
| 1 | `scr_hook_channel` | own `hook_tunnel` (a 118-second film of the Channel Tunnel with three checks) | engine `interactive_video`, the film cut into six parts with its own sound and subtitles | the engine's film screen: the same film and the same three questions, with a hint after a miss and *Watch this part again* |
| 2 | `scr_audience_check` | own code | engine `mcq` | engine look, hint after a miss |
| 3 | `scr_model_read` | own code | engine `ajyal_reader` | none |
| 4 | `scr_para_architect` | own `para_architect` | **own type, kept** | task line names *drag* in the guide line (`G3`) |
| 5 | `scr_passive_micro` | own code | engine `mcq` | engine look |
| 6 | `scr_punct_lab` | own `clause_combiner` | **own type, kept** | none |
| 7 | `scr_red_pen` | own `red_pen_clinic` | **own type, kept** | none |
| 8 | `scr_writing_workshop` | own `writing_workshop` | **own type, kept** (draws the shared Writing Workshop tool) | none |
| 9 | `scr_value` | own code | engine `value` | engine look |
| 10 | `scr_mast_1` | own code | engine `mcq` (final check: one silent try) | none |
| 11 | `scr_mast_2` | own `mast_order` | engine `check`, *build* mode (tiles in order) | the same tiles, the engine's build screen |
| 12 | `scr_mast_3` | own code | engine `mcq` | none |
| 13 | `scr_mast_4` | own `mast_type` (rewrite a rough note as one sentence) | **own type, kept**: the engine's `check` types one missing word, not a whole sentence | none |
| 14–17 | gate, reteach, second check, finale | own code | engine `mastery_gate`, `mastery_remedial`, `mastery_recheck`, `finale` | engine look and words |

**Screen types of the lesson's own** (declared in `ownTypes`, each with its reason; approving this plan approves them):
- `para_architect`: two-step drag of sentences into paragraphs, then job labels onto sentences; the heart of `B6.1` *notice*.
- `clause_combiner`: tap to repair and join clauses in rounds; no core type edits a sentence in place.
- `red_pen_clinic`: find each highlighted error and choose its fix with its P / SP / G code (`G.6`).
- `writing_workshop`: mounts the shared Writing Workshop (`G.6`); a later step may make it a core type for every lesson.
- `mast_type`: the final-check rewrite of a rough note; a later step may add a *rewrite* mode to the engine's `check`.

**A change made while building (2026-12-21).** This plan called screen 1 a 3D cutaway to keep as the lesson's own
type. That was wrong: the screen plays the lesson's film of the Channel Tunnel (117.6 s, with subtitles) and stops
three times for a question. The engine's `interactive_video` could only show pictures under narration, so it gained a
film mode (LessonEngine 1.7.0): a scene can be a stretch of one film with its own sound. Screen 1 now uses it, so the
lesson keeps **five** own types, not six, and the unused 3D files (`sim-board-3d`) are removed. The film, its words
and its three questions are unchanged.

**The shell.** The lesson takes the starter's `index.html` (engine, frame, engine stylesheets, Noro's home button,
the test hook). Its own `lesson.css` keeps only the five own screens, rewritten on the frame tokens
(`token_check` 0). Its `lesson-player.js` keeps only the five renderers and registers them with the engine.

**The checks it must pass, with no deferral left:**
- Contract: every wrong option gets a misconception code (`C10`, 26 options) from the Arab-learner error bank
  (`subjects/english/knowledge/l1-arabic/`); codes only, the words on screen do not change.
- Access (`A4.15`), source (`A2.1`, see §7), frame tokens (`K`): all at 0, so `ew5-u3-writing` leaves the
  `defer` lists in `exceptions.json`, and its bespoke types leave `exceptions.types` (five of them for `ownTypes`).
- `lesson_check --browser`: 0 errors. Voice clips: see §7.

**Done when:** the four lines above hold, `REVIEW.md` is written by a fresh reviewer with every rubric item at 3 or
more, and the supervisor merges.

## 6. Media and screening (unchanged)

| Asset | Screen | Source | Screening (`G.8`) |
|---|---|---|---|
| `norway_laerdal_tunnel.jpg` | 3 | photo | done when built (no people) |
| `blocker_*.jpg` (4) | 3 | generated | done when built |
| `tunnel_construction.jpg` | remedial | photo | done when built |
| `video/channel_tunnel_hook.mp4` with its `.vtt` | 1 | the lesson's own film | no people |

## 7. What the build needs from the supervisor

1. **Pupil's Book p. 46** (a photo or the text): the source check copies the model text into `source/book.md` letter
   by letter. Without it the reader text cannot be proved to be the book's, and `A2.1` stays deferred for this lesson.
2. **14 guide clips and `gate_pass`** are not recorded yet (`G5`). The plan builds with `meta.status: draft`, so
   they show as warnings; the clips are generated in the locked teacher voice (`A7.1`) from `voice_lines.json` (its missing lines added first),
   then the lesson is set to `ready`.

---

Approve with «نفّذ» / *Approve*, or reply with the changes you want.
