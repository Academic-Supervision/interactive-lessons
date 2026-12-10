# Ajyal Arabic writing checker v1.0 — offline, hint-first

The Arabic counterpart of the Writing Workshop's checker (`subjects/english/components/writing-workshop/`). It runs in the page, with no
server and no network: a lesson opened from a folder (`file://`) or from the LMS works the same.

| Layer | What it checks | How |
|---|---|---|
| 1. Spelling | any word the dictionary does not know | **Hunspell** (WebAssembly) + the **Ayaspell** Arabic dictionary |
| 2. Ajyal rules | punctuation · hamza · ة/ه/ت · ى/ي · ا الفارقة · tanween · اللام الشمسية · joined و and ال · fixed words · a few grammar patterns | `arabic-writing-rules.js` (rules, some confirmed by the dictionary) |
| 3. Deeper grammar | agreement, إعراب, number–noun in general | **not built** — an online layer plugs in through `registerOnlineLayer()` (see below) |

## Files

| File | Role |
|---|---|
| `arabic-writing-rules.js` | `ArabicWritingRules.check(text, { dict, allowWords, requireEndMark })` → issues. Pure JS; without a dictionary the text rules still run. |
| `arabic-spell.js` | `ArabicSpell.load()` → `{ spell, suggest, add }`. Loads the two vendor bundles on demand with `<script>` tags. |
| `arabic-writing-ladder.js` + `.css` | `ArabicWritingLadder.mount(el, cfg, { onSupport, onChange, onReady })`: the RTL writing box with the ladder. |
| `vendor/hunspell-wasm.js` (0.65 MB) | Hunspell 1.7 compiled to WebAssembly (npm `hunspell-wasm` 0.3.0); the glue made a classic script, the `.wasm` inlined as gzip + base64. |
| `vendor/ayaspell-ar.js` (2.05 MB) | `ar.aff` + `ar.dic` (465,928 stems) as gzip + base64. Unpacked with `DecompressionStream` in ~0.5 s. |
| `vendor/LICENSES.md` | Licences of the two bundles. |
| `tools/build-vendor.mjs` | Rebuilds both bundles from their sources (commands in the file header). |
| `demo/index.html` | Pilot page: a short paragraph about a school trip, a sample with errors, and the teacher log of `onSupport`. Open it from disk. |
| `tests/run-tests.mjs` | Rule tests in Chromium with the real dictionary (`tests/corpus.js`: child errors that must be flagged, correct school writing that must not be). |
| `tests/run-ladder-test.mjs` | The ladder end to end on `demo/index.html` at 1366×768 and 1024×768. |

In an **Arabic** lesson (`subjects/arabic/lessons/<id>/`; English lessons never receive it), `scripts/sync_shared.py` copies the three source files to `res/js/` and `res/css/`, and the two bundles to
`res/js/vendor/arabic-writing/` when the lesson loads `js/arabic-spell.js` (the loader finds them there by default).

## The ladder (same as the English workshop)
1. **Code only** on the highlight: `إملاء` · `همزة` · `ترقيم` · `نحو`.
2. **Tap → clue**: what to look at, never the answer (`clueLeaks()` replaces any clue that contains the answer or a suggestion).
3. **After two tries** on the same highlight (still flagged, its words changed): **«أرني الإجابة»** shows the rule name, a one-line rule and the fix buttons.
4. Spelling flags with no rule behind them also offer **«كلمتي صحيحة»** (names, words the dictionary lacks).

`onSupport` receives `{ level, code, rule, word, source, at }` with `level` = `hint_opened` · `answer_revealed` · `answer_applied` · `word_kept`.
`box.getSupport()` returns the counts for the save point / teacher payload, as `revisionSupport` does in the English workshop.

## Rules (v1.0)
Every rule is either a text pattern that is always wrong, or a variant of a word the dictionary **rejected** that the
dictionary **accepts** — if it cannot be confirmed, it stays silent. Children's writing is the input, so a doubtful flag is a wrong flag.

| Code | Rule id | Example → answer |
|---|---|---|
| ترقيم | `latin_punct` · `space_before` · `space_after` · `double_mark` · `question_mark` · `end_mark` | `,` → `،` · `الحديقة ،` · `الحديقة،ثم` · `،،` · `لماذا تأخرت.` → `؟` · paragraph without an end mark |
| إملاء | `ta_marbuta` · `ha_for_ta` · `ta_open` | `المدرسه` → `المدرسة` (ال + …ه, or rejected) · `لة` → `له` · `مدرست` → `مدرسة` |
| إملاء | `alef_maqsura` · `ya_maqsura` | `حتي` → `حتى` · `فى` → `في` |
| إملاء | `alef_fariqa` · `extra_alef` | `ذهبو` → `ذهبوا` · `معلموا` → `معلمو` |
| إملاء | `tanween_alef` · `tanween_extra_alef` · `tanween_nun` · `tanween_with_al` | `كتابً` → `كتاباً` · `شجرةاً` → `شجرةً` · `كتابن` → `كتابٌ` (rare: Ayaspell accepts most -ن forms as verbs) · `الكتابٌ` |
| إملاء | `lam_shamsiya` · `lam_doubled` | `اسيارة` → `السيارة` · `الششمس` → `الشمس` |
| إملاء | `waw_joined` · `al_joined` · `repeated_word` · `alef_dropped` · `relative_lam` · `in_shaa_allah` · `spelling` | `و ذهبنا` · `ال كتاب` · `إلى إلى` · `هاذا`/`لاكن`/`ذالك` · `اللذي` · `إنشاء الله` · any other rejected word |
| همزة | `hamza_wasl` · `hamza_qat` · `hamza_seat` | `إستمتعنا` → `استمتعنا` · `اصدقائي` → `أصدقائي` · `راءعاً` → `رائعاً`, `شئ` → `شيء`, `الشاطيء` → `الشاطئ` |
| نحو | `plural_after_jar` · `plural_after_kana` · `tens_after_jar` | `على المعلمون` → `المعلمين` · `كان المسافرين` → `المسافرون` · `في عشرون` → `عشرين` |
| نحو | `demonstrative_fem` · `relative_fem` · `number_gender` | `هذا المدرسة` → `هذه` · `المعلمة الذي` → `التي` · `ثلاثة سيارات` → `ثلاث` |

**Kept narrow on purpose** (each would flag correct writing): ه → ة on an indefinite word (`مدرسه` can be *his teacher*),
plurals ending in -ون that are not sound plurals (`الزيتون`, `العيون`: exclusion list + a participle-shape check),
`الذي` after the second noun of an إضافة (`كتاب المعلمة الذي` is correct), `ثلاث` + a masculine plural (needs morphology).

## Online layer (interface only)
A later layer — planned as a Supabase Edge Function that holds the school's Gemini key — adds deeper grammar:

```js
ArabicWritingRules.registerOnlineLayer(async (text, { offline }) => {
  const r = await fetch(EDGE_URL, { method: 'POST', body: JSON.stringify({ text, offline }) });
  return (await r.json()).issues;   // [{ start, end, code, rule, title, clue, explain, answer, suggestions }]
});
const issues = await ArabicWritingRules.checkAll(text, { dict });
```

`normalizeExternal()` checks what comes back: spans inside the text, `code` one of the four, a clue that does not
contain the answer (else the code's own clue), `allowKeep: false`, `source: 'online'`. Offline issues win where spans overlap.
The ladder treats online issues exactly like offline ones. Not wired into the ladder yet: `mount()` calls `check()`.

## Checks
```
node tests/run-tests.mjs           # 49 flag cases, 52 clean sentences, clue leaks, timing
node tests/run-ladder-test.mjs     # ladder end to end, 1366 + 1024, 0 console errors
```
