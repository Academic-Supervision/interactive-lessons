# AjyalReader v1.4 — Global Reusable Reading Component

Shared zero-dependency reading stage for all Ajyal Al-Mawaheb interactive SCORM 1.2 lessons.
- Warm-paper (`#fffdf8`) movable split stage (38%–72% draggable splitter, double-click reset, keyboard arrows).
- `PB pp.` printed-book reference bridge + `Aa` text toggle + `Focus` sentence-tracking toggle.
- Tap-to-recall blocking-word popovers (thumbnail + Sulafat RP audio + brief English gloss).
- Silent-first comprehension (`🔒 Read First`) unlocking post-read Sulafat sentence-synced `🔊 Listen`.
- Live green Evidence Spotlight on MCQ feedback + interactive `tap_evidence` mechanic.

- **Post-Silent-Reading Tap-Any-Word Pronunciation — Mandatory Sulafat Word-Bank Sprite (`AjyalReader` v1.4):** Once silent reading is complete, learners can **tap any individual word** in the passage to hear clean, isolated British RP pronunciation with zero adjacent-word coarticulation bleed. For **all reading texts**, generate a single lesson word-bank audio sprite (`res/audio/read_ar_wordbank.mp3` + `res/js/wordbank.js` exposing `window.AJYAL_WORDBANK = { src, words }`) containing every unique passage word in isolated Sulafat citation form (peak-normalized to `-1.5 dBFS`, separated by `250 ms` of pure digital silence; never use browser `speechSynthesis`). Full-passage `🔊 Listen` continues using the natural Sulafat section recordings synced with Parakeet `AUDIO_WORDS` (`scripts/audio_timings.py`). Strictly locked during silent comprehension so learners focus without distraction.
