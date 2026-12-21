# Lesson data contract

What a lesson's `res/js/lesson-data.js` may contain. Spec: `ARCHITECTURE.md` §4.20.

| File | Holds |
|---|---|
| `lesson.schema.json` | The contract (JSON Schema 2020-12): lesson `meta`, `objectives`, the screen envelope, the 12 core screen types and the fields each needs (`x-core-types` lists them with one line each). |
| `exceptions.json` | Screen types of the lessons built before contract 1.3, each with the lessons it covers and why; per-lesson rule waivers and deferrals with a reason. |

Check one lesson, or all of them:

```
python scripts/contract_check.py subjects/english/lessons/ew5-u3-grammar
python scripts/contract_check.py --all
python scripts/contract_check_test.py      # proves the contract rejects 39 kinds of broken data
```

`lesson_check.py` runs the contract as its first layer, and GitHub runs `lesson_check.py --browser` on every lesson a pull request touches (`.github/workflows/lesson-checks.yml`).

## What every option and objective carries (contract 1.2, 2026-12-20)

| Rule | Asks | PEDAGOGY |
|---|---|---|
| C10 | every wrong option names its misconception (`"misconception": "ERR_…"`, from the plan's ladder table) | A1.3, A9.4, G.12 |
| C11 | every wrong option in practice (core, challenge, remedial) has a hint of its own | A5.1, A9.6 |
| C12 | no option in the final check or the second check (`pathType: "mastery"`, `mastery_recheck`, `recheckBank`) has a hint | A5.3, A9.7 |
| C13 | every objective that is not affective has at least one final-check screen (`pathType: "mastery"` with its `objective_id`) | A5.3 |

## The production item: `check` (contract 1.4, 2026-12-20)

The engine renders `check` (LessonEngine 1.3.0): the learner builds a sentence from tiles, or types the missing word. Practice gives up to `maxAttempts` tries (default 3), a hint aimed at each known mistake, a scaffold after the second miss (the next right tile glows; the first letter of the answer) and the model sentence after the last try. In the final check: one try, no hint, the answer is only saved.

```js
{ "id": "scr_build_1", "type": "check", "pathType": "core", "objective_id": "…O3", "cue": "Build the sentence.", …,
  "item": { "kind": "build", "full": "The tunnel is dug by big machines.",
            "tiles": ["by big machines.", "The tunnel", "dug", "are", "is", "dig"],
            "target": ["The tunnel", "is", "dug", "by big machines."],
            "traps": { "are": "ERR_PLURAL_ARE", "dig": "ERR_V1" },
            "hints": { "ERR_PLURAL_ARE": "The tunnel is one thing.", "ERR_V1": "Passive needs the third form.",
                       "ERR_WORD_ORDER": "Who or what comes first in a passive sentence?" } } }
{ "id": "scr_type_1", "type": "check", …,
  "item": { "kind": "type", "full": "Planes are flown by pilots.", "before": "Planes are", "after": "by pilots.",
            "base": "fly", "answer": "flown", "accept": [],
            "wrong": [ { "text": "flew", "misconception": "ERR_V2", "hint": "flew is the past form; passive needs the third form." } ] } }
```

A typed answer is compared without case, end punctuation, extra spaces or (in Arabic) diacritics. C10–C12 read these items too: each trap and each listed wrong answer names its misconception, has a hint in practice, and has none in the final check. C17: every target word and every trap is a tile. `ERR_INCOMPLETE` and `ERR_WORD_ORDER` may have their own hint in `hints`; otherwise the engine's words are used.

## Speaking: `speak` (LessonEngine 1.5.0)

The engine renders `speak`: the learner hears the teacher `listenTimes` times, records, plays the recording back beside the teacher's sound shape, and checks. Every lesson gets the self-check (*Did yours sound like the teacher's?*; with no microphone, *I said it aloud*). An English lesson that loads `js/speech-engine-router.js` before `js/lesson-engine.js` also gets the on-device match (ARCHITECTURE §4.15): word chips, `keyWords` must be clear to pass, and after two tries the learner may go on. Nothing is stored or sent.

```js
{ "id": "scr_speak_1", "type": "speak", "pathType": "core", "objective_id": "…O4", "cue": "Listen three times, then record the sentence.",
  "listenTimes": 3, "items": [
    { "text": "Large bridges are designed by engineers.", "audio": "speak_bridges", "keyWords": ["are", "designed"],
      "stressWords": [ { "text": "Large BRIDges", "strong": true }, { "text": "are" }, { "text": "deSIGNED", "strong": true } ],
      "stressTip": "Say \"are\" and \"by\" short and light." } ] }
```

## A film and a game: `interactive_video`, `game_embed` (LessonEngine 1.6.0)

```js
{ "id": "scr_film", "type": "interactive_video", "objective_id": "…O3", "cue": "Watch the film and answer when it stops.", …,
  "scenes": [
    { "id": "vs_1", "image": "assets/stone_bridge.jpg", "alt": "A stone bridge over a river", "audio": "film_1",
      "caption": "Strong stone arches are built across the river.",
      "checkpoint": { "id": "vcp_1", "question": "What are built across the river?", "options": [
        { "text": "Stone arches", "isCorrect": true, "feedback": "Yes: arches are built." },
        { "text": "Wooden boats", "isCorrect": false, "hint": "Look at the picture again.", "misconception": "ERR_DETAIL" } ] } },
    { "id": "vs_2", "videoSrc": "assets/video/bridge_build.mp4", "image": "assets/stone_bridge.jpg", "audio": "film_2",
      "caption": "Giant steel beams are lifted high above the water." } ] }
{ "id": "scr_game", "type": "game_embed", "cue": "Play the game, then tap Continue.", …, "gameId": "verb-gate-runner", "gameSrc": "games/verb-gate-runner.html" }
```

A scene lasts as long as its narration clip (`durationSec` only when there is none yet).

**A film with its own sound (contract 1.5, LessonEngine 1.7.0, 2026-12-21):** a scene may instead be a stretch of one clip: `{ "id": "vs_1", "videoSrc": "video/film.mp4", "start": 0, "end": 19.4, "captions": "video/film.vtt" }`. It plays with the clip's own sound, so it has no `audio` and no `caption`. Every scene needs either `audio` and `caption`, or `videoSrc` and `end`. A game page tells the lesson it ended with `window.parent.postMessage({ bayanGame: 'complete', gameId: '<gameId>' }, '*')`; Continue is never locked by a game.

Lessons built before 1.2 list these rules under `defer` in `exceptions.json`: their findings are warnings, still shown, until the lesson moves to the toolbox (system plan stage 5). A new lesson never defers.

`meta.status`: `ready` (default) or `draft`. A draft may be merged while its voice clips are still being recorded: those findings become warnings, and so does the Guide Spark's replay and nudge check while the lesson has no clip at all. Nothing else is relaxed.

## Rules for agents

- Build every screen from a core type, or from a type of the lesson's own. A lesson's own type is proposed in `PLAN.md` with one line of reason; once the supervisor approves the plan, declare it in the data and register it in `res/js/lesson-player.js`:

  ```js
  ownTypes: { "story_map": { "reason": "The learner fills a map as the story moves.", "approved": "2026-12-20" } }
  ```

  C14: its name is not a core type's · C15: the player registers it (`E.registerScreen('story_map', …)`) · C16 (warning): a screen uses it. Do not add new entries to `exceptions.json`; it holds the lessons built before 1.3.
- Do not edit the schema to make a lesson pass. A contract change is its own pull request, with the reason in `CHANGELOG.md` and a new `version`.
- The contract checks shape only. Words on screen (task lines, hints, options) are checked by `instruction_lint.py` (PEDAGOGY A8–A9).
