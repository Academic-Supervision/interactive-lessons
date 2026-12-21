# Ajyal Writing Workshop v1.4 — English Writing & Revision Component

Shared zero-CDN, offline SCORM 1.2 writing workbench for all Ajyal Al-Mawaheb **English** writing lessons (`subjects/english/components/writing-workshop/`). It is English-only (Harper and `nspell` `en-GB`), so `scripts/sync_shared.py` copies it only into `subjects/english/` lessons; Arabic writing has its own checker under `subjects/arabic/components/`.

## Architecture
- **`writing-workshop-engine.js`** (`~558 KB`, pure JS, zero WASM): Bundles `nspell` with the full British English (`en-GB`) Hunspell dictionary + Ajyal's **Arabic-L1 & Grammar Rule Pack** (capitalization, proper nouns, end punctuation, Arabic *wa* `and`-chains, Present Simple Passive agreement, `a/an`, repeated words) + **Selective Feedback Filter** (`sp`, `p`, `t`, `wo`, `reg`) + optional `WritingWorkshopEngine.registerExternalEngine(fn)` plug-in hook for platform-hosted Harper WASM or AI review endpoints.
- **`writing-workshop.js` + `writing-workshop.css`**: 4-step interactive workflow aligned with `subjects/english/knowledge/standards/writing-methodology.md` (v3.1):
  1. **Plan:** Interactive fact sorting (separates *what to say* from *how to write it*).
  2. **Draft:** Personalized audience/headline + sentence frames with `___` gaps + editable draft boxes (model strictly locked). The learner moves on only when every gap is filled, each paragraph has two sentences, and fewer than 80 % of the sentences are copied whole from the model or from a starter without a gap (B6.1, independent writing).
  3. **Revise & Edit:** Automatic inline selective highlighter on the student's own draft (`p`, `sp`, `t`), self-repair hint cards, and 3-point self-check checklist.
  4. **Compare & Publish:** Content-first praise, the facts used as ticks (no counts or percentages, A6.1), side-by-side model feature, printable/copyable Fact Card, native SCORM 1.2 `cmi.interactions` storage, and optional `submitEndpoint` webhook for teacher dashboard / AI review.

## Harper WASM Integration (`res/js/vendor/harper/` in each writing lesson)
- **Harper is the main checker.** `harper-adapter.js` (v1.2.0) runs Harper (`Dialect.British`) in WebAssembly and merges its lints into the selective filter (`sp`, `p`, `t`, `wo`, `reg`) alongside the Arabic-L1 rule pack. `nspell` (`en-GB`) + Ajyal rules check the draft while Harper loads, and stay if it cannot load.
- **Two copies of the binary, one per way of opening the lesson:**
  - `harper.wasm` (~20 MB) is fetched when the lesson is served over `http(s)` (LMS, local server).
  - `harper-wasm-gz.js` (~11 MB, gzip + base64) is loaded with a `<script>` tag only when the lesson is opened from disk (`file://`), where `fetch()` is blocked; it is unpacked with `DecompressionStream` and passed to Harper as a `blob:` URL. Never add it to `index.html`: `writing-workshop.js` loads it on demand.
  - The binary is named `harper.wasm`, not `harper_wasm_bg.wasm`: with the old name harper.js first probes a `harper_wasm_slim_bg.wasm` that we do not ship, which logs a 404.
- **Label:** none on the learner's screen since v1.4.0 (developer words, G.10); which checker ran is in the publish payload.
- **Central hosting:** pass `harperWasmUrl: 'https://your-lms/shared/harper/harper.wasm'` (or `harperBase` for the folder) in the lesson config to load one shared copy.

## Hint-first revision ladder (2026-12-10)
1. **Code only:** the highlight shows `P`, `SP` or `G`; the learner tries first.
2. **Clue on tap:** `clueFor()` gives a short clue that names what to check, never the fix. Rule clues come from `CLUE_RULES` (matched on the issue title); the checker's own hint is used only if none of its suggestions appears in it; Harper hints are never shown (they often name the fix). The card title is the code name, not the rule.
3. **Answer after two tries:** a try = the same highlight is still there but its words changed. After `LADDER_TRIES` (2), *Show me the answer* reveals the rule and the suggestions as buttons. Each reveal is pushed to `state.support.answersRevealed`, sent to `opts.onSupport({ level: 'answer_revealed', para, code, title, word, source })`, and summarised in the publish payload as `revisionSupport` (`hintsOpened`, `answersRevealed`, `revealed[]`); the SCORM save point carries `rv` (count) and `rvc` (codes). The final LMS report is unchanged (score and objectives only).

## v1.5.1 (2026-12-21): found by review round 3
- The checklist in Revise uses the short labels, so the clean-draft state fits; the draft boxes are a little shorter so the step fits at 1024 too.
- Type floor (A4.11): praise bar, nonsense gate and feedback at `--lf-fs-label`; legend, code pills, step numbers, kicker and byline at 14 px or more.
- The nonsense gate says *Some words are not real English yet. Write about the Channel Tunnel with your plan.* (no percentage, A6.1).

## v1.5.0 (2026-12-21): found by review round 2
- **Each paragraph once in Revise.** The paragraphs show as text with marks to tap; tapping a mark turns that paragraph into the editor, with the marked words selected. No second copy under the text.
- **The checks before writing.** The draft step shows the checklist as short chips (`checklist[i].short`, else the label), so the learner knows them before drafting (B6.2).
- **Compare in five ways (G.6), in words.** Step 4 opens on a table: length, sentences per paragraph, joining words and passive, facts (naming any missing), real English words; each with the model beside it and a ✓ or ➕, never a score (A6.1). *My feature* and *Model feature* are one tap away, one at a time, so the text stays at body size.
- **Clues.** A spelling fix that only doubles a letter (*shutle*, *pasages*) gets a double-letter clue; no *(V3)*.
- **The host follows the step.** `opts.onStep(step)` is called after each render, so a lesson can show the task line of the active step (G.10).
- **Sizes.** The learner's text in Revise and Compare at `--lf-fs-body`; clues, headings, chips and tabs at `--lf-fs-label`; code tags 14 px (A4.11).

## v1.4.0 (2026-12-21): what the learner decides and sees
Found by the writing lesson's independent review (round 1).
- **Frames, not ready sentences.** A starter with `___` is a frame; config `paragraphs[i].starters`. Inserting it does not finish a sentence: *Go to Step 3* stays disabled with a line saying why (`Fill every ___ gap…`, `Write at least two sentences…`, `Write the sentences in your own words…`).
- **Slots, not counts.** The plan columns show a slot per fact that fills; no `0 / 3`, no highlight counts, no metrics grid on publish.
- **Plain words.** Paragraph names come from `paragraphs[i].title`; `planTask` sets the plan line. No *Harper*, *Selective Codes*, *Reformulated Model* or *SCORM* on the learner's screen.
- **One view per state** on the Lesson Frame (1366 × 768): while a hint card is open the praise bar, legend and nudge hide; a clean draft shows its text and the checklist instead of the edit boxes.

