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

## v2.2 additions & concept-hint fixes (11 clips, recorded via ElevenLabs Alice British RP fallback)

> AI Studio (`generate-speech`) returned account-verification `403` during this update, so these 11 clips were generated via `elevenlabs` (`Alice - Clear, Engaging Educator`, `-16 LUFS`, `24 kHz`, mono, `48 kbps`) per `.agents/rules/audio-tts-workflow.md` and registered in `STUDIO_AUDIO_IDS` + `imsmanifest.xml` + `audio-timings.js`. Replace with `Sulafat` anytime if preferred.

| Clip id | Line |
|---|---|
| `hint_warmup_no_workers` | Look at the beginning of the sentence, are there any workers mentioned? |
| `hint_ccq2_workers` | Who does the work? Look at the end of the sentence: by workers. |
| `hint_hots_eval_focus` | On a bridge poster, visitors want to read about the bridge first, not some unknown workers. |
| `praise_formula` | Great job! You built the exact passive recipe! |
| `guide_scr_v3_lab` | Look at the six verbs. Tap the two verbs whose third form is different from the past form. |
| `guide_scr_v3_lab_finder` | Now let us hunt for all six third forms! |
| `v3_lab_hook_ready` | Spot on! Flew becomes flown, and grew becomes grown. Now let us hunt for all six third forms! |
| `hint_v3_hook_same` | Listen closely! Here, the second and third forms are the same. Find the two verbs that change. |
| `hint_v3_trap_v2` | Close! That is the past form, V2. Look for the third form ending in n. |
| `hint_v3_trap_fake_ed` | Not a real form! This verb is irregular and does not take E D. |
| `hint_v3_trap_v1` | That is the base verb, V1. Find its changed third form. |
| `praise_v3_lab_done` | Brilliant! All six third forms are ready to use! |
