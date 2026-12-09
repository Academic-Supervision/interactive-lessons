# Ajyal Writing Workshop v1.1 — Global Reusable Writing & Revision Component

Shared zero-CDN, offline SCORM 1.2 writing workbench for all Ajyal Al-Mawaheb writing lessons (`.agents/skills/lab-module-skill/assets/writing-workshop/`).

## Architecture
- **`writing-workshop-engine.js`** (`~558 KB`, pure JS, zero WASM): Bundles `nspell` with the full British English (`en-GB`) Hunspell dictionary + Ajyal's **Arabic-L1 & Grammar Rule Pack** (capitalization, proper nouns, end punctuation, Arabic *wa* `and`-chains, Present Simple Passive agreement, `a/an`, repeated words) + **Selective Feedback Filter** (`sp`, `p`, `t`, `wo`, `reg`) + optional `WritingWorkshopEngine.registerExternalEngine(fn)` plug-in hook for platform-hosted Harper WASM or AI review endpoints.
- **`writing-workshop.js` + `writing-workshop.css`**: 4-step interactive workflow aligned with `knowledge/standards/writing-methodology.md` (v3.1):
  1. **Plan:** Interactive fact sorting (separates *what to say* from *how to write it*).
  2. **Draft:** Personalized audience/headline + scaffolded sentence starters + editable draft boxes (model strictly locked).
  3. **Revise & Edit:** Automatic inline selective highlighter on the student's own draft (`p`, `sp`, `t`), self-repair hint cards, and 3-point self-check checklist.
  4. **Compare & Publish:** Content-first praise, side-by-side Reformulated Model, printable/copyable Fact Card, native SCORM 1.2 `cmi.interactions` storage, and optional `submitEndpoint` webhook for teacher dashboard / AI review.

## Harper WASM Integration (`vendor/harper/`)
- **`vendor/harper/harper-adapter.js` + `harper_wasm_bg.wasm`:** Runs Harper (`Dialect.British`) locally in WebAssembly and merges its grammar & spelling lints into `WritingWorkshop`'s selective feedback filter (`sp`, `p`, `t`, `wo`, `reg`) alongside our Arabic-L1 rule pack.
- **Shared Platform URL Ready:** Pass `harperWasmUrl: 'https://your-lms/shared/harper/harper_wasm_bg.wasm'` in the lesson config to host the WASM binary once centrally; otherwise it loads from `js/vendor/harper/harper_wasm_bg.wasm` and automatically falls back to `nspell` (`en-GB`) + Ajyal rules if opened via `file://` or without WASM.
