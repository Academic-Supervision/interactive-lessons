# Voice Script — EW5 Unit 3 Grammar (v1.5 additions)

> Record with the project's usual voice: Google AI Studio → **Sulafat**, British (RP), warm teacher tone (`.agents/rules/audio-tts-workflow.md`).
> Until a clip is recorded, its screen stays silent and the on-screen text carries the instruction.

## New lines (15)

| # | Clip id | Line |
|---|---|---|
| 1 | `guide_scr_mission_break` | Mission one complete! You discovered how passive sentences are built. Take a short break, or continue to mission two. |
| 2 | `guide_scr_retrieval` | Welcome to mission two! Let us remember what you learned. Tap the right answer. |
| 3 | `guide_scr_q_morph` | Watch how a passive sentence turns into a question. Tap Next step to see each move. |
| 4 | `qm_bread_q` | Where is bread baked? |
| 5 | `qm_stones_q` | Who are large stones cut by? |
| 6 | `guide_scr_factory` | Welcome to the Passive Sentence Factory! Choose a thing, is or are, a verb and an ending. Build three different sentences that make sense. |
| 7 | `guide_scr_fluency` | Speed round! Answer as fast as you can. Do not worry about mistakes, just keep going. |
| 8 | `guide_scr_mast_v3` | Mastery check three! Type the third form of grow: Vegetables are... on farms. |
| 9 | `guide_scr_mast_build` | Mastery check four! Build the passive sentence. Be careful, there are extra tiles! |
| 10 | `guide_recheck_intro` | One more check! Use the steps you just reviewed. |
| 11 | `finale_keep_practising` | You worked hard today. Your teacher will practise this with you, and you will get there! |
| 12 | `guide_scr_stage_1` | Here is an active sentence. Tap Next step to see how it becomes passive, one move at a time. |
| 13 | `guide_scr_stage_2` | Now an irregular verb. Tap Next step and watch build become built. |
| 14 | `guide_scr_stage_3` | Watch out for uncountable nouns like bread. Tap Next step to see whether it takes is or are. |
| 15 | `guide_scr_speak` | Now it is your turn to speak! Listen to the teacher, record yourself, then compare the two. |

## Existing clips to listen to (re-record only if they mention *score* or *streak*)

| Clip id | New line |
|---|---|
| `challenge_unlock_praise` | Great work! You unlocked a Gold Challenge Mission! |
| `mast_gate_prompt` | Final checkpoint! Press Check My Mastery to see your next step. |

`guide_scr_finale` is no longer used (the end screen now plays `mast_pass_praise` or `finale_keep_practising`).

## After recording

1. Save the WAVs as `lab_001.wav` … `lab_015.wav` (numbers as above) and run:
   `python .agents/skills/lab-module-skill/scripts/process_voice.py <wav_dir> lessons/ew5-u3-grammar/voice_lines.json <out_dir>`
2. Rename each `NNN.mp3` to its clip id and copy it into `res/audio/`.
3. In `res/js/lesson-player.js`, move the id from `PENDING_STUDIO_AUDIO` into `STUDIO_AUDIO_IDS`.
4. Add `<file href="res/audio/<id>.mp3"/>` to `imsmanifest.xml`.

> v2 note: the old `guide_scr_machine_1…3` clips say "Launch Simulation"; the redesigned screens now use `guide_scr_stage_1…3` (lines 12–14) and stay silent until those are recorded.
