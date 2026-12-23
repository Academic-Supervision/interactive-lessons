# Word Card — the four-beat vocabulary card (English)

One target word per screen, taught in the order `PEDAGOGY.md` B2.3 sets: **meaning → sound → say it → written word**.
Full method: `subjects/english/knowledge/standards/vocabulary-mpf-methodology.md`.

The first version of this card was written inside `ew5-u3-reading` (`vocab_mpf_card`). This component is the shared one,
rewritten on the Lesson Frame tokens; that lesson still draws its own card until it moves here.

## Use it in a lesson

1. In `res/index.html`: `css/word-card.css` after `css/lesson-engine.css`; `js/word-card.js` between
   `js/lesson-engine.js` and `js/lesson-player.js`. Then run `python scripts/sync_shared.py`.
2. In `res/js/lesson-player.js`: `E.registerScreen('word_card', WordCard.screen(E));`
3. In `res/js/lesson-data.js`: declare `word_card` in `ownTypes`, and one screen per word.

## Data

```js
{ "id": "scr_word_island", "type": "word_card", "stage_id": "stage_2_vocab", "pathType": "core", "objective_id": "…",
  "badge": "Key Word 1", "title": "Key word 1", "cue": "Look at the picture and choose the answer.",
  "noGuide": "The card speaks its own steps.",
  "card": {
    "word": "island", "audio": "w_island", "image": "assets/island.jpg", "imageAlt": "…without the word…",
    "cues": [ { "t": 700, "x": 50, "y": 60, "size": 160 } ],          // where Noro points, in % of the picture; t in ms
    "meaning": { "question": "…", "audio": "…", "phrase": "…", "options": [ … ] },
    "sound": { "askAudio": "…", "revealAudio": "…", "others": [ { "word": "table", "audio": "w_table" }, … ] },
    "syllables": [ { "text": "is", "strong": true }, { "text": "land" } ],
    "form": { "chunk": "on an island", "note": "The s is silent." },
    "ccq": { "question": "Can you walk from an island to a city …?", "options": [ … ] } } }
```

- The target word never appears in the badge, the title, the picture's `imageAlt`, the meaning question or its options.
- Options follow the contract: `isCorrect`, and on a wrong one `misconception`, `hint` and `hintAudio`.
- A clip that is not recorded yet stays silent and the card still works, so a draft can be walked before the voice step.
- The recording stays in the page's memory; nothing is stored or sent (B5.4).
