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
| Missions | 18 screens after review round 1 (a build practice added): one mission, no split (`A3.2`) | `screens` |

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
| 5b | `scr_passive_build` (new, review round 1) | — | engine `check`, *build* mode, practice with hints and a trap tile | the build form is practised before the final check uses it (`A5.3`) |
| 6 | `scr_punct_lab` | own `clause_combiner` | **own type, kept** | none |
| 7 | `scr_red_pen` | own `red_pen_clinic` | **own type, kept** | none |
| 8 | `scr_writing_workshop` | own `writing_workshop` | **own type, kept** (draws the shared Writing Workshop tool) | none |
| 9 | `scr_value` | own code | engine `value` | engine look |
| 10 | `scr_mast_1` | own code | engine `mcq` (final check: one silent try) | none |
| 11 | `scr_mast_2` | own `mast_order` | engine `check`, *build* mode: mixed tiles, the verb in two tiles and a trap tile | the learner builds the passive, not a ready-made chip |
| 12 | `scr_mast_3` | own code | engine `mcq` | none |
| 13 | `scr_mast_4` | own `mast_type` (rewrite a rough note as one sentence) | **own type, kept**: the engine's `check` types one missing word, not a whole sentence | the note is a plan note (*3 tunnels / under the sea*) turned into a sentence: the drafting step of O4, practised in the workshop's draft |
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

## 6. Media and screening

| Asset | Screen | Source | Screening (`G.8`) |
|---|---|---|---|
| `norway_laerdal_tunnel.jpg` | 3 | photo | done when built (no people) |
| `blocker_*.jpg` (4) | 3 | generated | done when built; `blocker_total.jpg` checked at full size in round 1: the signs read 3 km, 2 km and 4 km, the total 9 km |
| Seikan Tunnel facts | 4 | Japan Atlas (web-japan.org) and Wikipedia, *Seikan Tunnel*: 53.85 km, 23.3 km under the seabed, track 240 m below sea level, two former stations kept as emergency exits | `assets/seikan_cutaway.png`: a schematic cutaway drawn for this lesson from these facts (side view; depth not to scale). G.8 screen: no people, no brands; the only words are the two island names, "the sea" and the three numbers. The two emergency stations are marked with the green emergency-exit sign (a door and an arrow), not a cross: a safety sign every learner knows, with no religious or organisational emblem (G.8, review round 3). |
| `video/channel_tunnel_hook.mp4` with its `.vtt` | 1 | the lesson's own film | no people |

## 7. What the build needs from the supervisor

1. **Pupil's Book p. 46** (a photo or the text): the source check copies the model text into `source/book.md` letter
   by letter. Without it the reader text cannot be proved to be the book's, and `A2.1` stays deferred for this lesson.
2. **14 guide clips and `gate_pass`** are not recorded yet (`G5`). The plan builds with `meta.status: draft`, so
   they show as warnings; the clips are generated in the locked teacher voice (`A7.1`) from `voice_lines.json` (its missing lines added first),
   then the lesson is set to `ready`.

---

Approve with «نفّذ» / *Approve*, or reply with the changes you want.

## 8. Review round 1 (2026-12-21): what changed

The independent review (`REVIEW.md`, round 1) scored nine items under 3. The supervisor chose to fix all of it
before the merge request. What changed, by rubric item:

- **R1:** the mastery gate cannot be skipped and the finale celebrates only mastery (LessonEngine 1.7.1, every
  lesson). `scr_mast_2` mixes its tiles, splits *are carried* and adds the trap *carry*; the new practice screen
  `scr_passive_build` teaches the build form first. `scr_mast_4` turns a plan note into a sentence.
- **R2 / R8:** `scr_punct_lab` shows no marks; every word can be tapped, and a needless change is as wrong as a
  missed one. `scr_para_architect` names the two paragraphs only, so step 2 is a real choice; within a paragraph,
  the order is checked only where the words force it (*It* after the tunnel's name). The workshop's draft gives one
  frame with gaps per paragraph; the learner must fill the gaps, write two sentences a paragraph, and not copy the
  model (Writing Workshop 1.4.0).
- **R3 / R4:** hints ask a question and do not name the answer (passive, red pen, film, reader, paragraph
  builder, plan); each wrong code has its own hint. Film checks, audience, linker, second-check options are
  near misses with one error each and the same end punctuation.
- **R5:** the Seikan sentences now carry sourced facts (§6). The reader's photo is 220 × 146 px. Still waiting:
  Pupil's Book p. 46 (§7).
- **R6:** one name per paragraph on every screen and in the workshop (*Paragraph 1: About the tunnel*, *Paragraph 2:
  How the tunnel works*); *train tunnels* throughout; no developer words (Blueprint, V3, Harper, Selective, SCORM,
  Reformulated); *tap*, not *click*.
- **R7:** every state of the paragraph builder and the workshop fits 1366 × 768; the workshop shows slots that fill,
  not counts or percentages.
- **R9:** option text at line height 1.4 or more; `voice_lines.json` matches every screen's guide line. The guide
  clips and the 42 reader word clips still need recording (§7).
- **R10:** the unused `tunnel_construction.jpg` is removed.

## 9. Review round 2 (2026-12-21): what changed

The second review (`REVIEW.md`, round 2) scored R1–R9 at 2 and R10 at 3, with 31 fixes. The supervisor's choice
still holds: fix everything, then a last review. What changed, by fix number in `REVIEW.md` §2a:

- **R1 (1–4):** `scr_mast_4` scores five parts (capital, the number of tunnels, the place, an agreeing verb, full
  stop) and accepts any agreeing verb (*are, were built, run, lie, has*); it rejects *are go*, a verb at the end and
  the note copied with a slash. Tested on 15 sentences, the reviewer's six among them; the parts go to the teacher
  report (`checks`) and the rule is in the data (`scoring`). `scr_mast_2` shows its stem (in `item.prompt`, and the
  engine now reads the screen's prompt too). The Eurostar option is coded as a Paragraph 1 fact. The Seikan job is
  *How deep the trains go*, so *travel* means one paragraph only.
- **R2 (5):** the reteach no longer answers the second check: key 1 gives the rule without the check's words, key 4
  works on another note (*2½ hours / London to Paris*).
- **R3 (6–12):** one hint per workshop fact; a double-letter spelling clue; the *because* hint asks without naming
  the rule; the red pen marks tried options and lights the right one after two misses; the audience screen states
  the task first; the draft step shows the three checks; the not-mastered path has its own warm clips
  (`recheck_not_yet`, `finale_keep_going`) and the second check its `recheck_pass` (to record, `VOICE_SCRIPT.md` §2).
- **R4 (13–15):** near misses: *place and caves / length and safety*; `scr_mast_3` keeps the source's words and
  changes only the errors; the passive option keeps *by*, so it tests one problem.
- **R5 (16):** a cutaway of the Seikan Tunnel drawn from the sourced facts (§6) beside the sentence jobs. **Not
  done (17):** the workshop model stays a plain card, not the reader; it is one tap away at body size, and the
  reader's word tools are on screen 3. **Waiting (18):** Pupil's Book p. 46.
- **R6 (19–23):** the value screen at A2; the passive prompt asks the plain question; *tap* in the gate; *mistake*
  everywhere on the red pen; one name per paragraph in Revise. **Not done (19):** the film's captions are the
  narration's words (the film has its own sound), so they cannot change without a new film.
- **R7 (24–27):** Revise shows each paragraph once; the film checkpoint, the reader passage, every workshop step and
  both paragraph-builder steps fit 1366 × 768 (measured 549 / 549); the task line follows the repair-lab round and
  the workshop step.
- **R8 (28):** step 4 compares in five ways, in words.
- **R9 (30):** learner text in Revise and Compare at body size. **Waiting (29, 31):** the recorded clips and a
  WebKit run, on the supervisor's machine.

## 10. Review round 3 (2026-12-21): the last round, and what changed after it

Round 3 of 3 (`REVIEW.md`) scored R1, R2, R3 and R5 at 3; R4, R6, R7, R8 and R10 at 2; R9 at 1, with 15 fixes.
The method allows no fourth round, so the verdict goes to the supervisor. The builder then made every fix within
reach, by fix number:

- **1–2 (R4):** the O3 second check asks for the repair (*"The train goes to paris every day."*), with one error per
  wrong option; the film checks' options are the same length and detail.
- **3, 10 (R6, R8):** the film's subtitle file is removed (its lines were the narration, above A2, across the picture).
  The film keeps its own sound; an A2 narration needs a new soundtrack in the locked voice (the supervisor's).
- **4–5 (R6):** the finale's can-do lines, the passive feedback and cue, the value guide line (new clip `value_guide`),
  the `scr_mast_1` title and cue, and the workshop's nonsense line are at A2, with no percentage.
- **6–8 (R7):** the three film checks fit after two misses (measured at 1366: 549 / 549); the film shows its whole 16:9
  frame; the workshop's checklist state fits.
- **9 (R7):** the Seikan picture opens full width with *🔍 Bigger* (Close or Escape returns).
- **11 (R9):** the paragraph builder works by keyboard: Enter or Space places a sentence or picks a job, the job rows
  are buttons, and focus moves to the next thing to do.
- **12 (R9):** every target sentence has a model clip line (`VOICE_SCRIPT.md` §2b) and plays after the answer once
  recorded. **Waiting:** the recordings.
- **13 (R9):** the workshop's type floor (Writing Workshop 1.5.1).
- **15 (R10):** the emergency stations carry the green exit sign, not a cross (§6).
- **Waiting on the supervisor:** the recordings (14 guide clips, 4 mastery clips, `value_guide`, 9 model sentences,
  42 reader words), a WebKit run (14), and an A2 film narration if the film should have subtitles.

## 11. Pupil's Book p. 46 received (2026-12-21): checked against the page

The supervisor sent the page. Its text, word for word: *Class composition. What facts can you find about the
Channel Tunnel? How does it work?* **1** Look at the photographs and the diagram. Read the labels and captions.
*London to Paris travel time by train: 2½ hours.* · *The Channel Tunnel joins England and France. Total length:
50.450 km; under the sea: 38 km.* · *west to England* · *east to France* · *Some trains carry lorries only.* ·
*service tunnel* · *Cars and buses are carried under the sea in 35 minutes.* · *There are passages every 375m.
Engineers can get into the train tunnels.* · *There are also trains which carry passengers only.* · *There are
three tunnels under the English Channel.* **2** Write two paragraphs about the Channel Tunnel. Paragraph 1: Write
information about the tunnel. Paragraph 2: Explain how the tunnel works.

The six workshop facts, both model paragraphs and the plan split match the page. Four sentences said more than the
page, and now say what it says:
- `scr_mast_3`: *35 minutes are needed for lorries* → *buses are carried in 35 minutes* (the page gives 35 minutes
  for cars and buses). The errors stay the same kinds: verb, plural after a number, capital and spelling.
- `scr_punct_lab` round 2: the shuttle carries *cars and buses*, not lorries, in 35 minutes.
- `scr_punct_lab` round 3: engineers *get into the train tunnels* through the passages (the page), not *reach
  passengers quickly*.
- `scr_mast_1`: the near miss is *A train from London to Paris takes 2½ hours through the tunnel.*, without *Eurostar* or *central
  Paris*, which the page does not say.
The three model-sentence lines that changed are marked in `voice_lines.json` and `VOICE_SCRIPT.md` §2b.
