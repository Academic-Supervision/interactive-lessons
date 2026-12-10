# Voice script — EW5 Unit 3 Grammar (v2.4)

> Generate with the project's voice: Google AI Studio → **Sulafat**, British (RP), warm teacher tone (`.agents/rules/audio-tts-workflow.md`). Staff do not record (PEDAGOGY A7).
> The words below are final: they follow PEDAGOGY A8 and pass `scripts/instruction_lint.py`. Until a clip exists, its screen stays silent and the task line carries the instruction.

## A. Missing clips (16)

| # | Clip id | Line |
|---|---|---|
| 1 | `guide_scr_stage_1` | Here is an active sentence. Tap Next step to see how it becomes passive, one move at a time. |
| 2 | `guide_scr_stage_2` | Now an irregular verb. Tap Next step and watch build become built. |
| 3 | `guide_scr_stage_3` | Watch out for uncountable nouns like bread. Tap Next step to see whether it takes is or are. |
| 4 | `guide_scr_mission_break` | Mission one complete! You discovered how passive sentences are built. Take a short break, or continue to mission two. |
| 5 | `guide_scr_retrieval` | Welcome to mission two! Let's remember what you learned. Tap the right answer. |
| 6 | `guide_scr_q_morph` | Watch how a passive sentence turns into a question. Tap Next step to see each move. |
| 7 | `guide_scr_factory` | Welcome to the Passive Sentence Factory! Choose a thing, is or are, a verb and an ending. Build three different sentences that make sense. |
| 8 | `guide_scr_fluency` | Speed round! Answer as fast as you can. Don't worry about mistakes, just keep going. |
| 9 | `guide_scr_speak` | Now it's your turn to speak! Listen to the teacher, record yourself, then compare the two. |
| 10 | `guide_scr_mast_v3` | Type the third form of grow: Vegetables are… on farms. |
| 11 | `guide_scr_mast_build` | Build the passive sentence. Be careful: some tiles are extra. |
| 12 | `guide_recheck_intro` | One more check! Use the steps you just reviewed. |
| 13 | `guide_scr_mastery_remedial` | Watch closely! Receiver first, then is or are, then V3, and by the doer. Look how it builds our sentence! |
| 14 | `qm_bread_q` | Where is bread baked? |
| 15 | `qm_stones_q` | Who are large stones cut by? |
| 16 | `finale_keep_practising` | You worked hard today. Your teacher will practise this with you, and you will get there! |

## B. Re-generate — the wording changed (4)

| # | Clip id | New line | Why |
|---|---|---|---|
| 17 | `guide_scr_warmup_ccq` | Let's think. In the sentence This bridge is made of stone, what matters most? Choose a card. | "Let us" → "Let's"; names the action (choose a card) |
| 18 | `guide_scr_tunnel_seq` | Let's build the tunnel! Tap a numbered beginning on the left, then tap the ending that matches it. | "Let us" → "Let's"; names the action (match) |
| 19 | `guide_scr_tile_builder` | Put the word tiles in order to build the passive sentence, then tap Check sentence. | "click" → "tap"; button is now *Check sentence* |
| 20 | `mast_gate_prompt` | Final checkpoint! Tap Check my mastery to see your next step. | "Press" → "Tap"; plays as the gate's guide line now |

## C. Listen only

- `challenge_unlock_praise` now plays as the challenge screen's guide line (*Great work! You unlocked a Gold Challenge Mission!*). Re-generate only if it mentions a score or a streak.

## D. Optional (lint warning G3)

Sixteen recorded guide lines do not use their task line's verb (for example the task says *Choose* and the guide says *pick* or asks a question). They are correct and can stay; re-generate them only when convenient. `python scripts/instruction_lint.py subjects/english/lessons/ew5-u3-grammar --rule G3` lists them.

## E. New in v2.6 — marker-sentence speaking step (2)

| # | Clip id | Line | Where |
|---|---|---|---|
| 21 | `guide_scr_say_marker` | Listen to the teacher three times. Notice how are and by are short and light. Then tap Record me and say it. | `scr_say_marker` guide line |
| 22 | `hint_say_again` | Nearly! Listen to the teacher once more, then say the whole sentence again. | spoken after a pronunciation match that did not pass (both speaking screens) |

Until they are recorded the screen stays silent and the task line carries the instruction (G5 lists them).

## After generating

1. Save the WAVs as `lab_001.wav` … `lab_020.wav` (numbers as above) and run:
   `python .agents/skills/lab-module-skill/scripts/process_voice.py <wav_dir> subjects/english/lessons/ew5-u3-grammar/voice_lines.json <out_dir>`
2. Rename each `NNN.mp3` to its clip id and copy it into `res/audio/` (replacing the old file for part B).
3. In `res/js/lesson-player.js`, move each new id from `PENDING_STUDIO_AUDIO` into `STUDIO_AUDIO_IDS`.
4. Run `python scripts/audio_timings.py subjects/english/lessons/ew5-u3-grammar/res`, then `python scripts/lesson_check.py subjects/english/lessons/ew5-u3-grammar --browser` (lint G5 must be clean).
   `make_scorm.py` builds the package manifest from the files, so no manual `imsmanifest.xml` entry is needed for the package; add one only if you also zip the folder by hand.
