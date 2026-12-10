# Guide Spark v3.3 — Noro, the lesson guide character (any subject)

Noro ("The Luminous Sprite") is the `<luminous-sprite>` Web Component from `@bayan-edu/compa`. It lives in the screen
header as the **Hear Noro again** button — borderless, no medallion or frame — comes alive while the guide's voice
speaks, then sends a dual-leaf dart to what the learner taps next. After a right answer it shows one of five praise
gestures (star, like, thumbs up, applause, high five), never the same one twice in a row.
Rules: `PEDAGOGY.md` A6–A7 · spec: `ARCHITECTURE.md` §4.12.

## This folder is the single source
| File | Copied into a lesson as | Use |
|---|---|---|
| `guide-spark.js` | `res/js/guide-spark.js` | `window.GuideSpark` (v3.3.0-noro): bridge from the player to the sprite — forms → sprite states, praise rotation, home button, voice, dart, pointer handover, idle reminder |
| `guide-spark.css` | `res/css/guide-spark.css` | home button, perch, pointer sizes, ripple, reduced motion; the borderless override at the end |
| `vendor/compa.scorm.js` | `res/js/vendor/compa.scorm.js` | the Noro engine (`@bayan-edu/compa` v1.7.0) that defines `<luminous-sprite>` |
| `forms/*.svg` | — | archive of the v1 folded-sheet pictures; not used by lessons |

Never edit the copies inside a lesson. Edit here, then from the repository root:
```
python scripts/sync_shared.py          # update every lesson that loads these files
python scripts/sync_shared.py --check  # before delivery: must say "no drift"
```

## Wire it into a new lesson (once)
1. `index.html`: `<link rel="stylesheet" href="css/guide-spark.css" />` **after** the lesson stylesheet;
   `<script src="js/vendor/compa.scorm.js"></script>` and then `<script src="js/guide-spark.js"></script>` after
   `audio-timings.js`, before the player. Add the files to `imsmanifest.xml`. Then run `python scripts/sync_shared.py`.
2. **Home:** where the screen header is built, create `<button id="guideReplayBtn">` (only when the screen has a recorded
   guide line), set its click to replay the guide line, append it beside the stage badge, then `GuideSpark.attachHome(btn)`.
3. **Pointers:** `GuideSpark.pointerSvg('ptr-img ptr-spark', 'transform:' + dirTransform)` inside the `.guide-hand` /
   `.hand-cue` span (`right` none · `left` scaleX(-1) · `down` rotate(90deg) · `up` rotate(-90deg)).
4. **Voice:** for each **guide** clip (role `narrator` — not story characters, not model sentences):
   - `GuideSpark.hold()` in the same frame the screen renders (pointers do not flash),
   - `GuideSpark.say({ form, audio, clipId })` on the audio element's `playing` event,
   - `GuideSpark.done()` on `ended`; `GuideSpark.cancel()` on error, navigation or another clip;
     `GuideSpark.interrupt()` when the next guide line follows at once.
   - `form = GuideSpark.formFor(clipId, text, { screenType, override })`.
5. **Forms from data:** put `guideForm: 'question'` on a screen (its guide line) or
   `LESSON_DATA.guideForms = { clipId: 'insight' }`. Forms: `speaking`, `question`, `insight`, `encourage`, `praise`
   (a varied gesture each time), `directing`, `mastery` (finale after mastery only — elsewhere it becomes `praise`).
6. **Demos:** `GuideSpark.demoPointer()` → `{ el, tip }`; move `el` so `tip` lands on the target.
7. **Check:** `python scripts/spark_audit.py subjects/<subject>/lessons/<lesson>/res` → `problems: 0`.

The reference wiring is `subjects/english/lessons/ew5-u3-grammar/res/js/lesson-player.js` (search `GuideSpark`).

## Surfaces
The sprite uses its dark theme inside `[data-surface="dark"]`, `.sz-board` or `.top-bar`, and its light theme elsewhere.
Mark any new dark panel with `data-surface="dark"`.
