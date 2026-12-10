# Writing Methodology & Writing Workshop v1.3 Addendum (2026-12-08)

All Ajyal Al-Mawaheb writing modules MUST follow the 6-Stage Ajyal Interactive Writing Arc (`subjects/english/knowledge/standards/writing-methodology.md` v3.1) plus these mandatory technical & pedagogical guardrails:

1. **Authentic Real-World Audience (Noro = Assistant Only):** Never ask learners to write to or for Noro. Anchor every writing task in a logical, personalized audience (school science magazine, classmates, parents, travel guide readers).
2. **Parallel Model via `AjyalReader` v1.4:** Always mount the Stage 2 parallel model text inside `AjyalReader` v1.4 (never a plain static box).
3. **Unified Grade-Friendly Correction Codes (`P` / `SP` / `G`):**
   - `P` (Amber): Capitalization, proper nouns, end punctuation, Arabic *wa* run-on `and`-chains.
   - `SP` (Red): British English (`en-GB`) spelling via pure-browser Harper WASM + offline `nspell` fallback.
   - `G` (Purple): Expected Grade-level & Arabic-L1 grammar rules (3rd-person `-s`, number + plural `-s`, Present Simple Passive, `There is/are`, `a/an`, repeated words).
4. **Nonsense / Real-English Gate & Smart Gating:** Block Step 3/4 progression if `< 60%` of words are real English or `>= 2` phonotactically invalid gibberish words appear. Restrict *"Keep my word"* strictly to plausible capitalized proper nouns. Keep **Publish** locked until all `P` and `G` highlights are resolved.
5. **5-Metric Student-vs-Model Analytical Comparison Dashboard:** Display Word Count vs. target band, Sentence Count & P1/P2 balance, Sentence Complexity (linkers, passive voice, avg words/sentence), Topic Relevance / Key-Fact Coverage %, and Real-English Validity % on Step 4 and save them into SCORM 1.2 (`cmi.interactions` + `suspend_data`).
