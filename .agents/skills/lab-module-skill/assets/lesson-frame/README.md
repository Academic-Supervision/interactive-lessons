# Lesson Frame v1.0.0 — one calm look for every lesson screen

Shared module (global). Lessons get copies through `python scripts/sync_shared.py`; never edit a copy inside a lesson.
Technical notes: `ARCHITECTURE.md` §4.19. Open **`showcase/index.html`** (double-click, works from disk) to see every template in English and in Arabic.

| File | What it is |
|---|---|
| `lesson-frame.css` | tokens (colour, type, space, radius, shadow, motion), the 16:9 stage, header / progress / footer, the parts (tag, title, task line, option, chip, feedback, buttons) and the template layouts |
| `lesson-frame.js` | `LessonFrame`: scales the stage to the window, holds the template registry, applies a template to a slide |
| `showcase/` | the page that shows every registered template (`samples.js` holds one sample slide per template and language) |
| `subjects/<subject>/theme/lesson-theme.css` | the subject's colour (five values). English: calm blue. Arabic: warm terracotta. Copied only into that subject's lessons |

## The rules it keeps

1. **One canvas.** Every lesson is drawn on a fixed 1366 × 768 canvas (16:9, the school laptop size the lessons are checked at). The canvas never reflows: on a bigger or smaller window it grows or shrinks as a whole (CSS `zoom`, a `transform` in browsers without it), with a quiet backdrop around it when the window is not 16:9. So no two screens differ in size, and the header, the progress line and the footer are always in the same place.
2. **Calm colour.** The page is neutrals. Each subject has **one** colour (`--lf-primary`), used for the progress line, tags, the in-task action button and selections. **One** accent pair answers the learner: green `--lf-ok` (right), amber `--lf-retry` (try again). The school navy is the Continue button and the four-colour ribbon appears only on cover and summary slides. Sentence-role colours inside a lesson (for example thing / is-are / V3 in English grammar) are teaching colours and stay the lesson's own.
3. **Fixed type scale** (canvas pixels): display 44 · title 30 · focus sentence 36 · learner language 24 (Arabic 26, line height 1.7) · labels and feedback 18 · meta 14. Lexend for English; for Arabic the system Arabic face (Segoe UI on Windows) until an Arabic font is bundled.
4. **8 px spacing** (`--lf-s1` 4 … `--lf-s8` 64), three radii, two soft shadows.
5. **Rhythm, not noise.** Each template has its own arrangement and one quiet motif (a soft glow on the cover, a band behind the focus sentence, a rail beside a question, a dotted workspace, a warm wash for reflection, a green wash for a check), so consecutive slides feel related but not identical. One entrance (fade and 8 px rise, 260 ms) and a short stagger; nothing moves under `prefers-reduced-motion`.
6. **RTL for free.** Layouts use logical properties and grid, so `<html lang="ar" dir="rtl">` mirrors every template; Arabic switches the type stack and sizes on its own.

## The templates (registry in `lesson-frame.js`)

| # | Template | Arabic | Use it for | Screen types mapped in the grammar lesson |
|---|---|---|---|---|
| 1 | `cover` | غلاف | the lesson or a mission opens | `hero`, `mission_break` |
| 2 | `scene` | مشهد | a picture, video or game leads; words beside it | `situation_trip`, `situation_sign`, `interactive_video`, `game_embed` |
| 3 | `concept` | مفهوم | explain one idea: words on one side, example on the other | `concept`, `rule_anchor` (and any unmapped type) |
| 4 | `focus` | تركيز | one key sentence or rule in the centre | `machine`, `speak` |
| 5 | `choice` | اختيار | a question and its options, feedback under them | `mcq`, `quick_round`, `adaptive_challenge` |
| 6 | `build` | بناء | hands-on workspace: bank of pieces and where they go | `tile_builder`, `adaptive_sorter`, `adaptive_v3_match`, `tunnel_match`, `factory`, `question_morph`, `create_sentence`, `qa_workshop` |
| 7 | `reflect` | تأمّل | a value, a feeling, a helping step | `value`, `mastery_remedial` |
| 8 | `check` | تحقّق | a mastery or review question | `check`, `mastery_gate`, `mastery_recheck` |
| 9 | `summary` | خلاصة | what was learned and what comes next | `finale` |

A screen can choose its own template in the lesson data: `{ id: 'scr_x', type: 'mcq', template: 'check', … }`.

## Markup of a slide (new lessons)

```html
<div class="lf-viewport"><div class="lf-stage" id="lfStage">
  <header class="lf-header">…logo, lesson title, tools…</header>
  <div class="lf-progress" style="--lf-progress: 40%"><i></i></div>
  <div class="lf-body">
    <section class="lf-slide" data-lf-template="choice">
      <header class="lf-head">
        <span class="lf-tag">Guided practice</span>
        <h2 class="lf-title">Choose the right verb form</h2>
        <p class="lf-task">Tap one answer.</p>
      </header>
      <div class="lf-main">
        <p class="lf-prompt">This bridge ___ of metal.</p>
        <div class="lf-options">
          <button class="lf-option">is made</button> …
        </div>
        <div class="lf-feedback is-ok">✓ <span>One bridge, so <b>is</b> + made.</span></div>
      </div>
    </section>
  </div>
  <footer class="lf-footer">…Back · slide number · Continue…</footer>
</div></div>
<script src="js/lesson-frame.js"></script>
<script>LessonFrame.mount({ stage: '#lfStage' });</script>
```

Regions: `.lf-head` (tag, title, task line — same place on every slide), `.lf-main` (the work), `.lf-aside` (second column in `scene` and `concept`). Parts: `.lf-panel`, `.lf-media`, `.lf-chip`, `.lf-options` / `.lf-option` (`is-selected`, `is-correct`, `is-wrong`), `.lf-feedback` (`is-ok`, `is-retry`), `.lf-btn` (`-primary`, `-next`, `-ghost`), `.lf-stagger` (children enter one after another). Lessons built before the frame (like `ew5-u3-grammar`) keep their own inner layouts and add a small `css/frame-bridge.css` that moves their shared parts onto the tokens.

## Adding a template

Add one when a new kind of screen does not fit any of the nine, not for a one-off look.

1. **Name and register it** in `lesson-frame.js`, next to the others:
   ```js
   registerTemplate('timeline', {
     label: 'Timeline', labelAr: 'خطّ زمني',
     purpose: 'Events in order on one line, the learner places or reads them.',
     regions: ['head', 'main'],
     screenTypes: ['timeline_sort']   // screen types that use it by default (optional)
   });
   ```
   A lesson can also register one at run time with `LessonFrame.registerTemplate(...)` before it renders, when the template belongs to that lesson only.
2. **Lay it out** in `lesson-frame.css`, section 5, with `[data-lf-template="timeline"]` selectors only: arrange `.lf-head` / `.lf-main` / `.lf-aside`, and give it at most one quiet motif (`::before` / `::after` with `z-index: -1`, or `--lf-slide-bg`). Use tokens only — no new colours, sizes or shadows. Use logical properties (`inset-inline-start`, `margin-inline-end`, grid) so it mirrors in Arabic.
3. **Add a sample** to `showcase/samples.js` in English and Arabic and look at it in `showcase/index.html` (both subjects, and “All templates”). A template without a sample still appears, with a note.
4. **Check it:** the sample must not overflow the slide (the showcase check in the CHANGELOG entry), text stays on the type scale, contrast at least 4.5:1.
5. Bump the version at the top of both files, run `python scripts/sync_shared.py`, add the template to the table above and to `ARCHITECTURE.md` §4.19, and log it in `CHANGELOG.md` and `STATE.json` (`lesson_frame.templates`).

## Adding a subject colour

Create `subjects/<subject>/theme/lesson-theme.css` with the five `--lf-primary*` values (copy English's), check `--lf-primary` is at least 4.5:1 on white and `--lf-primary-ink` at least 7:1, and add the file to `SHARED` in `scripts/sync_shared.py` (dest `css/lesson-theme.css`). Nothing else changes per subject.

## Wiring a lesson

1. `index.html`: link `css/lesson-frame.css`, then `css/lesson-theme.css`, then the lesson's own CSS; load `js/lesson-frame.js` before the player. Wrap the lesson in `.lf-viewport > .lf-stage#lfStage`.
2. The player calls `LessonFrame.mount({ stage: '#lfStage' })` once, and on every render `LessonFrame.apply(card, LessonFrame.templateFor(scr.type, scr.template))` and `LessonFrame.autoFit(body)` (content that grows past the slide, such as feedback appearing under the options, shrinks a little, never below 88 %, instead of scrolling).
3. Write sizes in canvas pixels. Old CSS in `vw`/`vh` should use `var(--lf-vw)` / `var(--lf-vh)` (1 % of the canvas), and window-width media queries are not needed any more: the canvas is always the same size.
4. Run `python scripts/sync_shared.py` and the usual `lesson_check.py --browser`.

## Known limits (v1.0.0)

- On a 1024 × 768 tablet the canvas shows at 75 %, so 24 px learner text appears at 18 px. If teachers find that small, raise `--lf-fs-body` for that lesson rather than changing the canvas.
- Drag-and-drop helpers that clone a tile onto `<body>` show the clone at full size, outside the scaled canvas (a cosmetic difference while dragging on small windows).
- No Arabic web font is bundled yet; the frame uses the device's Arabic face.
- Auto-fit can show a slide's content at down to 88 % when it is too tall; the type audit reads CSS sizes, so it does not see that. Content that needs auto-fit is a sign the screen holds too much.
