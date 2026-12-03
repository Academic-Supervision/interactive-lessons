# Guide Spark v1.1 — lesson guide character (any subject)

One folded aqua sheet with simple eyes. It lives in the screen header as the **Hear the guide again** button,
comes alive while the guide's voice speaks, then sends a paper dart to what the learner taps next.
Design: Figma **"Ajyal Guide Spark"** v1. Rules: `PEDAGOGY.md` A7 · spec: `ARCHITECTURE.md` §4.12.

## This folder is the single source
| File | Copied into a lesson as | Use |
|---|---|---|
| `guide-spark.js` | `res/js/guide-spark.js` | `window.GuideSpark`: forms, home button, voice flex, dart, pointer handover, idle reminder, form rules |
| `guide-spark.css` | `res/css/guide-spark.css` | palettes (CSS variables), home button, pointer sizes, ripple, reduced motion |
| `forms/*.svg` | — | stand-alone pictures for documents, slides, Canva (lessons use the module) |

Never edit the copies inside a lesson. Edit here, then from the repository root:
```
python scripts/sync_shared.py          # update every lesson that loads these files
python scripts/sync_shared.py --check  # before delivery: must say "no drift"
```

## Wire it into a new lesson (once)
1. `index.html`: `<link rel="stylesheet" href="css/guide-spark.css" />` **after** the lesson stylesheet, and
   `<script src="js/guide-spark.js"></script>` after `audio-timings.js`, before the player. Add both files to `imsmanifest.xml`.
   Then run `python scripts/sync_shared.py` — it copies the files in.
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
   `LESSON_DATA.guideForms = { clipId: 'insight' }`. Forms: `speaking`, `question`, `insight`, `encourage`, `praise`,
   `mastery` (finale after mastery only — elsewhere it becomes `praise`).
6. **Demos:** `GuideSpark.demoPointer()` → `{ el, tip }`; move `el` so `tip` lands on the target.
7. **Check:** `python scripts/spark_audit.py lessons/<lesson>/res` → `problems: 0`.

The reference wiring is `lessons/ew5-u3-grammar/res/js/lesson-player.js` (search `GuideSpark`).

## Surfaces
Deep aqua by default (light cards, photos). Inside `[data-surface="dark"]`, `.sz-board` or `.top-bar` the light aqua
palette is used. Mark any new dark panel with `data-surface="dark"`.
