# Ajyal Writing Workshop v1.1 — English Writing & Revision Component

Shared zero-CDN, offline SCORM 1.2 writing workbench for all Ajyal Al-Mawaheb **English** writing lessons (`subjects/english/components/writing-workshop/`). It is English-only (Harper and `nspell` `en-GB`), so `scripts/sync_shared.py` copies it only into `subjects/english/` lessons; Arabic writing has its own checker under `subjects/arabic/components/`.

## Architecture
- **`writing-workshop-engine.js`** (`~558 KB`, pure JS, zero WASM): Bundles `nspell` with the full British English (`en-GB`) Hunspell dictionary + Ajyal's **Arabic-L1 & Grammar Rule Pack** (capitalization, proper nouns, end punctuation, Arabic *wa* `and`-chains, Present Simple Passive agreement, `a/an`, repeated words) + **Selective Feedback Filter** (`sp`, `p`, `t`, `wo`, `reg`) + optional `WritingWorkshopEngine.registerExternalEngine(fn)` plug-in hook for platform-hosted Harper WASM or AI review endpoints.
- **`writing-workshop.js` + `writing-workshop.css`**: 4-step interactive workflow aligned with `subjects/english/knowledge/standards/writing-methodology.md` (v3.1):
  1. **Plan:** Interactive fact sorting (separates *what to say* from *how to write it*).
  2. **Draft:** Personalized audience/headline + scaffolded sentence starters + editable draft boxes (model strictly locked).
  3. **Revise & Edit:** Automatic inline selective highlighter on the student's own draft (`p`, `sp`, `t`), self-repair hint cards, and 3-point self-check checklist.
  4. **Compare & Publish:** Content-first praise, side-by-side Reformulated Model, printable/copyable Fact Card, native SCORM 1.2 `cmi.interactions` storage, and optional `submitEndpoint` webhook for teacher dashboard / AI review.

## Harper WASM Integration (`res/js/vendor/harper/` in each writing lesson)
- **Harper is the main checker.** `harper-adapter.js` (v1.2.0) runs Harper (`Dialect.British`) in WebAssembly and merges its lints into the selective filter (`sp`, `p`, `t`, `wo`, `reg`) alongside the Arabic-L1 rule pack. `nspell` (`en-GB`) + Ajyal rules check the draft while Harper loads, and stay if it cannot load.
- **Two copies of the binary, one per way of opening the lesson:**
  - `harper.wasm` (~20 MB) is fetched when the lesson is served over `http(s)` (LMS, local server).
  - `harper-wasm-gz.js` (~11 MB, gzip + base64) is loaded with a `<script>` tag only when the lesson is opened from disk (`file://`), where `fetch()` is blocked; it is unpacked with `DecompressionStream` and passed to Harper as a `blob:` URL. Never add it to `index.html`: `writing-workshop.js` loads it on demand.
  - The binary is named `harper.wasm`, not `harper_wasm_bg.wasm`: with the old name harper.js first probes a `harper_wasm_slim_bg.wasm` that we do not ship, which logs a 404.
- **Label:** the Revise & Edit legend shows `⚡ Harper (en-GB) + Ajyal Rules`, `⏳ Loading Harper… (nspell meanwhile)`, or `⚡ nspell (en-GB) + Ajyal Rules` (fallback).
- **Central hosting:** pass `harperWasmUrl: 'https://your-lms/shared/harper/harper.wasm'` (or `harperBase` for the folder) in the lesson config to load one shared copy.

## Hint-first revision ladder (2026-12-10)
1. **Code only:** the highlight shows `P`, `SP` or `G`; the learner tries first.
2. **Clue on tap:** `clueFor()` gives a short clue that names what to check, never the fix. Rule clues come from `CLUE_RULES` (matched on the issue title); the checker's own hint is used only if none of its suggestions appears in it; Harper hints are never shown (they often name the fix). The card title is the code name, not the rule.
3. **Answer after two tries:** a try = the same highlight is still there but its words changed. After `LADDER_TRIES` (2), *Show me the answer* reveals the rule and the suggestions as buttons. Each reveal is pushed to `state.support.answersRevealed`, sent to `opts.onSupport({ level: 'answer_revealed', para, code, title, word, source })`, and summarised in the publish payload as `revisionSupport` (`hintsOpened`, `answersRevealed`, `revealed[]`); the SCORM save point carries `rv` (count) and `rvc` (codes). The final LMS report is unchanged (score and objectives only).
